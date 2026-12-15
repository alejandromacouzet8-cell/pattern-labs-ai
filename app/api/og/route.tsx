// GET /api/og — imagen para previsualizar enlaces. Con ?a=<arquetipo> muestra el arquetipo compartido.
import { ARCHETYPE_IDS } from "@/lib/chat";
import { getDict, isLocale } from "@/lib/i18n";
import { renderOg } from "@/lib/server/og";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const l = url.searchParams.get("l") ?? "es";
  const locale = isLocale(l) ? l : "es";
  const dict = getDict(locale);
  const a = url.searchParams.get("a") ?? "";
  const archetype = (ARCHETYPE_IDS as readonly string[]).includes(a) ? dict.archetypes[a as keyof typeof dict.archetypes] : null;
  const s = Number.parseInt(url.searchParams.get("s") ?? "", 10);
  const score = archetype && Number.isFinite(s) && s >= 0 && s <= 100 ? s : null;

  try {
    const image = await renderOg(
      archetype
        ? {
            kicker: dict.app.slides.final.kicker,
            title: archetype.name,
            subtitle: archetype.tagline,
            score,
            scoreLabel: dict.app.slides.final.score,
            cta: dict.app.slides.final.make,
          }
        : {
            kicker: "",
            title: dict.landing.h1,
            subtitle: dict.landing.ogSubtitle,
            score: null,
            scoreLabel: "",
            cta: dict.common.cta,
          }
    );
    image.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400");
    return image;
  } catch {
    return new Response("No se pudo crear la imagen", { status: 500 });
  }
}
