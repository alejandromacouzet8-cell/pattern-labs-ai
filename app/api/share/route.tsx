// POST /api/share — arma la tarjeta 9:16 para historias.
// Recibe solo textos cortos, números e iniciales que el navegador ya calculó. Nunca nombres ni mensajes.
import { clientKey, rateLimit } from "@/lib/server/rate-limit";
import { BodyError, fail, readJson } from "@/lib/server/http";
import { renderShareCard, type Field, type ShareCard, type StripData } from "@/lib/server/og";

export const runtime = "nodejs";

const FIELDS: Field[] = ["noche", "marca", "lila", "papel"];

function text(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // sin saltos, sin caracteres de control y sin nada que parezca un enlace
  const clean = v
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "")
    .replace(/\b[\w-]+\.(?:com|net|org|io|ly|me|mx|co|app|xyz|link)\b\S*/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return [...clean].slice(0, max).join("");
}

function initialOf(v: unknown): string {
  const m = typeof v === "string" ? v.match(/[\p{L}\p{N}•]/u) : null;
  return m ? m[0].toUpperCase() : "•";
}

function strip(v: unknown): StripData | null {
  if (!v || typeof v !== "object") return null;
  const h = (v as { h?: unknown }).h;
  const lead = (v as { lead?: unknown }).lead;
  if (!Array.isArray(h) || !Array.isArray(lead) || h.length === 0 || h.length > 60 || lead.length !== h.length) return null;
  return {
    h: h.map((x) => (typeof x === "number" && Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0)),
    lead: lead.map((x) => (x === 0 || x === 1 ? x : -1)),
  };
}

export async function POST(req: Request) {
  try {
    const limited = rateLimit(`share:${clientKey(req)}`, 40, 10 * 60_000);
    if (!limited.ok) return fail(429, "Demasiadas tarjetas seguidas. Espera un momento.", { code: "rate_limited" });

    const body = await readJson(req, 20_000);
    const field = FIELDS.includes(body.field as Field) ? (body.field as Field) : "noche";
    const big = text(body.big, 30);
    if (!big) return fail(400, "Faltan datos para la tarjeta.", { code: "bad_request" });
    const lines = Array.isArray(body.lines) ? body.lines.map((l) => text(l, 70)).filter(Boolean).slice(0, 3) : [];
    const rawScore = typeof body.score === "number" && Number.isFinite(body.score) ? Math.round(body.score) : null;
    const initials = Array.isArray(body.initials) && body.initials.length === 2 ? ([initialOf(body.initials[0]), initialOf(body.initials[1])] as [string, string]) : null;

    const card: ShareCard = {
      field,
      label: text(body.label, 24),
      kicker: text(body.kicker, 48),
      big,
      lines,
      score: rawScore !== null && rawScore >= 0 && rawScore <= 100 ? rawScore : null,
      scoreLabel: text(body.scoreLabel, 24) || "Pattern Score",
      initials,
      strip: strip(body.strip),
      cta: text(body.cta, 36),
      // El sitio no se toma del cliente: así la tarjeta no puede anunciar otra dirección.
      site: "patternlabsai.com",
    };

    const image = await renderShareCard(card);
    image.headers.set("Cache-Control", "no-store");
    return image;
  } catch (err) {
    if (err instanceof BodyError) return fail(err.status, err.message, { code: "bad_request" });
    return fail(500, "No se pudo crear la tarjeta.", { code: "share_failed" });
  }
}
