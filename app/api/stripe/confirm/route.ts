// app/api/stripe/confirm/route.ts
import { NextRequest, NextResponse } from "next/server";
import { publicEntitlement, verifyPurchase } from "../../../../lib/server/purchases";
import { clientKey, rateLimit } from "../../../../lib/server/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Confirma una compra consultando a Stripe. Devuelve cuánto queda por usar.
 * Esto NO da acceso por sí solo: /api/analyze vuelve a verificar en cada uso.
 */
export async function GET(req: NextRequest) {
  const limited = rateLimit(`confirm:${clientKey(req)}`, 40, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ ok: false, reason: "rate_limited" }, { status: 429 });
  }

  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ ok: false, reason: "missing_session_id" }, { status: 400 });
  }

  const result = await verifyPurchase(sessionId);
  if (result.ok === false) {
    const status = result.reason === "stripe_error" ? 502 : 200;
    return NextResponse.json({ ok: false, reason: result.reason }, { status });
  }

  return NextResponse.json({ ok: true, entitlement: publicEntitlement(result.purchase) });
}
