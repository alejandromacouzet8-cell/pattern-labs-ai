// POST /api/event — eventos anónimos del embudo (visita → subida → wrapped → pago → compartir).
// Solo se guardan si hay base de datos configurada; nunca llevan contenido del chat ni nombres.
import { after, NextResponse } from "next/server";
import { BodyError, countryOf, readJson } from "@/lib/server/http";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";
import { recordEvent, storeEnabled } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EVENTS = new Set([
  "landing_cta",
  "file_selected",
  "parse_ok",
  "parse_error",
  "wrapped_start",
  "demo_ready",
  "demo_failed",
  "paywall_view",
  "checkout_click",
  "purchase",
  "pro_ready",
  "share",
  "question",
  "story_complete",
]);
const tag = (x: unknown, max = 60) => (typeof x === "string" ? x.replace(/[^\w.\-]/g, "").slice(0, max) || null : null);

export async function POST(req: Request) {
  if (!storeEnabled()) return new NextResponse(null, { status: 204 });
  if (!rateLimit(`event:${clientKey(req)}`, 120, 10 * 60_000).ok) return new NextResponse(null, { status: 204 });
  try {
    const body = await readJson(req, 2_000);
    const event = tag(body.event, 30);
    if (!event || !EVENTS.has(event)) return new NextResponse(null, { status: 204 });
    const row = {
      event,
      mode: tag(body.mode, 12),
      locale: tag(body.locale, 5),
      country: countryOf(req),
      source: tag(body.source),
      campaign: tag(body.campaign),
      content: tag(body.content),
      ref: tag(body.ref, 24),
      visit: tag(body.visit, 32),
    };
    after(() => recordEvent(row));
  } catch (err) {
    if (!(err instanceof BodyError)) console.error("[event] error");
  }
  return new NextResponse(null, { status: 204 });
}
