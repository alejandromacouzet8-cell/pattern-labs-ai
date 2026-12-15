import { NextRequest, NextResponse } from "next/server";
import { assertCanCreateCheckout, getStripe, StripeConfigError } from "../../../../../lib/server/stripe";
import { PRODUCT_TAG } from "../../../../../lib/server/purchases";
import { clientKey, rateLimit } from "../../../../../lib/server/rate-limit";

/**
 * Origen del deployment que recibió la petición (el host lo fija Vercel al enrutar;
 * no usamos Origin/Referer del cliente ni variables que puedan estar mal configuradas).
 */
function appOrigin(req: NextRequest): string {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host;
  const isLocal = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(host);
  return `${isLocal ? "http" : "https"}://${host}`;
}

export async function POST(req: NextRequest) {
  const priceId = process.env.STRIPE_PRICE_SINGLE;
  if (!priceId) {
    console.error("[checkout] falta STRIPE_PRICE_SINGLE");
    return NextResponse.json({ error: "El pago no está configurado todavía." }, { status: 500 });
  }

  const limited = rateLimit(`checkout:${clientKey(req)}`, 12, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Demasiados intentos. Prueba de nuevo en unos minutos." }, { status: 429 });
  }

  try {
    assertCanCreateCheckout();
    const APP_URL = appOrigin(req);

    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${APP_URL}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${APP_URL}/?canceled=1`,
      metadata: {
        // "type" se conserva por compatibilidad con compras anteriores.
        type: "single_analysis",
        product: PRODUCT_TAG,
        plan: "pro",
      },
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error: any) {
    if (error instanceof StripeConfigError) {
      console.error("[checkout] configuración:", error.message);
      return NextResponse.json({ error: "El pago no está disponible en este ambiente." }, { status: 503 });
    }
    console.error("[checkout] error de Stripe:", error?.type ?? "unknown", error?.code ?? "");
    return NextResponse.json({ error: "No se pudo iniciar el pago. Intenta de nuevo." }, { status: 500 });
  }
}
