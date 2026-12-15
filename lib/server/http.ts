// lib/server/http.ts — utilidades pequeñas para las rutas de API.
import { NextResponse } from "next/server";
import type { ApiError } from "@/lib/report/types";

export function fail(status: number, error: string, extra: Partial<ApiError> = {}, headers?: Record<string, string>) {
  return NextResponse.json({ error, ...extra } satisfies ApiError, { status, headers });
}

export class BodyError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Lee JSON con tope de tamaño (por si alguien manda cuerpos enormes). */
export async function readJson(req: Request, maxBytes: number): Promise<Record<string, unknown>> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) throw new BodyError("La petición es demasiado grande.", 413);
  const text = await req.text();
  if (text.length > maxBytes) throw new BodyError("La petición es demasiado grande.", 413);
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("no es objeto");
    return data as Record<string, unknown>;
  } catch {
    throw new BodyError("La petición no es JSON válido.", 400);
  }
}

/**
 * Origen del deployment que recibió la petición. El host lo fija la plataforma al enrutar;
 * no se usa Origin/Referer del cliente ni variables que puedan estar mal configuradas.
 */
export function requestOrigin(req: Request): string {
  // En producción la dirección de regreso del pago es siempre la del sitio, venga lo que venga en los encabezados.
  if (process.env.VERCEL_ENV === "production") return "https://patternlabsai.com";
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host;
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+)(:\d+)?$/.test(host);
  return `${isLocal ? "http" : "https"}://${host}`;
}

export function countryOf(req: Request): string | null {
  const c = req.headers.get("x-vercel-ip-country");
  return c && /^[A-Z]{2}$/.test(c) ? c : null;
}
