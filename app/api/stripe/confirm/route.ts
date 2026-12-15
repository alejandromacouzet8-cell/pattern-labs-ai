// GET /api/stripe/confirm?session_id=… — confirma una compra consultando a Stripe y devuelve
// cuánto queda por usar. Esto no da acceso por sí solo: cada uso se vuelve a verificar.
import { NextResponse } from "next/server";
import { publicEntitlement, verifyPurchase } from "@/lib/server/purchases";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limited = rateLimit(`confirm:${clientKey(req)}`, 40, 10 * 60_000);
  if (!limited.ok) return NextResponse.json({ ok: false, reason: "rate_limited" }, { status: 429 });

  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!sessionId) return NextResponse.json({ ok: false, reason: "missing_session_id" }, { status: 400 });

  const result = await verifyPurchase(sessionId);
  if (result.ok === false) {
    return NextResponse.json({ ok: false, reason: result.reason }, { status: result.reason === "stripe_error" ? 502 : 200 });
  }
  return NextResponse.json(
    { ok: true, entitlement: publicEntitlement(result.purchase), chats: result.purchase.usage.chats.length },
    { headers: { "cache-control": "no-store" } }
  );
}
