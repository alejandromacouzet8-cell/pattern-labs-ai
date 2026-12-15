// POST /api/stripe/checkout — crea la sesión de pago. El precio SIEMPRE lo decide el servidor.
import { NextResponse } from "next/server";
import { DEFAULT_LOCALE, href, isLocale } from "@/lib/i18n/config";
import { BodyError, countryOf, fail, readJson, requestOrigin } from "@/lib/server/http";
import { getOffer, PLAN_PRODUCT_NAME } from "@/lib/server/pricing";
import { PRODUCT_TAG, type PlanId } from "@/lib/server/purchases";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";
import { assertCanCreateCheckout, getStripe, StripeConfigError } from "@/lib/server/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STRIPE_LOCALE = { es: "es-419", en: "en", pt: "pt-BR" } as const;
const tag = (x: unknown) => (typeof x === "string" ? x.replace(/[^\w.\-]/g, "").slice(0, 60) : "");

export async function POST(req: Request) {
  const limited = rateLimit(`checkout:${clientKey(req)}`, 12, 60 * 60_000);
  if (!limited.ok) return fail(429, "Demasiados intentos. Prueba de nuevo en unos minutos.", { code: "rate_limited" });

  try {
    const body = await readJson(req, 4_000);
    const locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
    const offer = await getOffer(countryOf(req));
    const wanted = typeof body.plan === "string" ? body.plan : "pro";
    const plan = offer.plans.find((p) => p.id === wanted) ?? offer.plans[0];
    const planId: PlanId = plan.id;

    assertCanCreateCheckout();

    const legacyPrice = process.env.STRIPE_PRICE_SINGLE;
    if (!offer.v2 && !legacyPrice) {
      console.error("[checkout] falta STRIPE_PRICE_SINGLE");
      return fail(500, "El pago no está configurado todavía.", { code: "not_configured" });
    }

    const attribution = (body.attribution && typeof body.attribution === "object" ? body.attribution : {}) as Record<string, unknown>;
    const metadata: Record<string, string> = {
      // "type" se conserva por compatibilidad con compras de la versión anterior.
      type: "single_analysis",
      product: PRODUCT_TAG,
      plan: planId,
      region: offer.region,
      locale,
    };
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref"]) {
      const v = tag(attribution[k]);
      if (v) metadata[k] = v;
    }

    const origin = requestOrigin(req);
    const back = `${origin}${href(locale, "analyze")}`;
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      // Sin payment_method_types: Stripe muestra los métodos activos en el Dashboard
      // (tarjeta, Apple Pay, Google Pay y, si se activa, OXXO).
      line_items: offer.v2
        ? [
            {
              quantity: 1,
              price_data: {
                currency: plan.currency,
                unit_amount: plan.amount,
                product_data: { name: PLAN_PRODUCT_NAME[planId] },
              },
            },
          ]
        : [{ price: legacyPrice!, quantity: 1 }],
      success_url: `${back}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${back}?pago=cancelado`,
      allow_promotion_codes: true,
      locale: STRIPE_LOCALE[locale],
      metadata,
      payment_intent_data: { metadata: { product: PRODUCT_TAG, plan: planId } },
    });

    if (!session.url) return fail(502, "No se pudo iniciar el pago.", { code: "stripe_failed" });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    if (err instanceof BodyError) return fail(err.status, err.message, { code: "bad_request" });
    if (err instanceof StripeConfigError) {
      console.error("[checkout] configuración:", err.message);
      return fail(503, "El pago no está disponible en este ambiente.", { code: "not_available" });
    }
    const e = err as { type?: string; code?: string };
    console.error("[checkout] error de Stripe:", e?.type ?? "unknown", e?.code ?? "");
    return fail(502, "No se pudo iniciar el pago. Intenta de nuevo.", { code: "stripe_failed" });
  }
}
