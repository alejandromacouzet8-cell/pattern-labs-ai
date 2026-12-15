// POST /api/stripe/webhook — Stripe avisa aquí de pagos y reembolsos. Sirve para llevar el
// registro de compras (si hay base de datos) y es necesario para métodos diferidos como OXXO.
// El acceso del usuario NO depende de este webhook: /api/stripe/confirm consulta a Stripe directo.
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { PRODUCT_TAG } from "@/lib/server/purchases";
import { recordPurchase, type PurchaseRow } from "@/lib/server/store";
import { getStripe } from "@/lib/server/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rowFromSession(s: Stripe.Checkout.Session, status: PurchaseRow["status"]): PurchaseRow {
  const m = s.metadata ?? {};
  return {
    session_id: s.id,
    status,
    plan: m.plan ?? "pro",
    amount: s.amount_total ?? null,
    currency: s.currency ?? null,
    country: s.customer_details?.address?.country ?? null,
    livemode: s.livemode,
    utm_source: m.utm_source ?? null,
    utm_medium: m.utm_medium ?? null,
    utm_campaign: m.utm_campaign ?? null,
    utm_content: m.utm_content ?? null,
    ref: m.ref ?? null,
  };
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret) return NextResponse.json({ error: "webhook no configurado" }, { status: 503 });
  if (!signature) return NextResponse.json({ error: "falta la firma" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "firma inválida" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
      case "checkout.session.async_payment_failed": {
        const s = event.data.object as Stripe.Checkout.Session;
        const ours = s.metadata?.product === PRODUCT_TAG || s.metadata?.type === "single_analysis";
        if (!ours) break;
        const status: PurchaseRow["status"] =
          event.type === "checkout.session.async_payment_failed" ? "failed" : s.payment_status === "unpaid" ? "pending" : "paid";
        await recordPurchase(rowFromSession(s, status));
        console.log("[webhook]", { type: event.type, status, plan: s.metadata?.plan ?? "pro", livemode: s.livemode });
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        if (!pi || !charge.refunded) break;
        const sessions = await getStripe().checkout.sessions.list({ payment_intent: pi, limit: 1 });
        const s = sessions.data[0];
        if (s && (s.metadata?.product === PRODUCT_TAG || s.metadata?.type === "single_analysis")) {
          await recordPurchase(rowFromSession(s, "refunded"));
        }
        console.log("[webhook]", { type: event.type });
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error("[webhook] error procesando", event.type, (err as Error)?.name ?? "");
    // 500 → Stripe reintenta más tarde
    return NextResponse.json({ error: "error interno" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
