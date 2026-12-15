// GET /api/pricing — qué planes y precios aplican a quien visita (según país e interruptores).
import { NextResponse } from "next/server";
import { countryOf } from "@/lib/server/http";
import { getOffer } from "@/lib/server/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const offer = await getOffer(countryOf(req));
  return NextResponse.json(
    { ...offer, country: countryOf(req) },
    { headers: { "cache-control": "private, max-age=300" } }
  );
}
