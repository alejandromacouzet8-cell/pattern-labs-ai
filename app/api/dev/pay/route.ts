// Solo para pruebas locales con STRIPE_FAKE=1: marca como pagada una sesión del Stripe de mentiras.
// En Vercel (o sin esa variable) esta ruta responde 404.
import { NextResponse } from "next/server";
import { fakeStripe, isFakeStripeEnabled } from "@/lib/server/dev/fake-stripe";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isFakeStripeEnabled()) return new NextResponse(null, { status: 404 });
  const { session_id, outcome } = (await req.json().catch(() => ({}))) as { session_id?: string; outcome?: string };
  if (typeof session_id !== "string") return NextResponse.json({ error: "falta session_id" }, { status: 400 });
  try {
    const session = await fakeStripe.checkout.sessions.retrieve(session_id);
    if (outcome === "cancel") return NextResponse.json({ url: String(session.cancel_url) });
    if (outcome === "pending") fakeStripe.__completeUnpaid(session_id);
    else if (outcome === "free") fakeStripe.__pay(session_id, { free: true });
    else if (outcome === "refund") fakeStripe.__refund(session_id);
    else fakeStripe.__pay(session_id);
    const success = String(session.success_url).replace("{CHECKOUT_SESSION_ID}", session_id);
    return NextResponse.json({ url: success });
  } catch {
    return NextResponse.json({ error: "sesión no encontrada" }, { status: 404 });
  }
}
