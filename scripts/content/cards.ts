// scripts/content/cards.ts — fábrica de contenido: tarjetas 9:16 de EJEMPLO para redes.
//
//   npm run content                 → tarjetas de los 20 chats inventados, en español
//   npm run content -- --only 03,16 → solo algunos
//   npm run content -- --lang en    → en inglés (o pt)
//
// Usa el mismo motor y el mismo dibujante de tarjetas que el sitio, sobre chats SINTÉTICOS
// (los inventa scripts/synth/generate.ts). Así los posts muestran el producto real sin usar
// la conversación de nadie. Salida: tmp-content/<chat>/<tarjeta>.png (carpeta ignorada por git).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { analyzeChat, buildStrip, initial, mainPair, type ChatMode, type Locale } from "../../lib/chat";
import { fill, getDict } from "../../lib/i18n";
import { makeDateLabel } from "../../lib/i18n/dates";
import { renderShareCard, type ShareCard } from "../../lib/server/og";
import { EVAL_SET, generateChat, type SynthSpec } from "../synth/generate";

function flag(name: string, fallback: string): string {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

function modeFor(spec: SynthSpec): ChatMode {
  if (spec.pattern === "grupo") return "grupo";
  if (spec.pattern === "amistad") return "amistad";
  if (spec.pattern.startsWith("crush")) return "crush";
  if (spec.pattern === "ghosting") return "ex";
  return "pareja";
}

async function main() {
  const lang = flag("--lang", "es");
  const locale: Locale = lang === "en" || lang === "pt" ? lang : "es";
  const dict = getDict(locale);
  const only = flag("--only", "").split(",").filter(Boolean);
  const specs = EVAL_SET.filter((s) => only.length === 0 || only.some((o) => s.id.startsWith(o)));
  const nf = new Intl.NumberFormat(locale === "en" ? "en-US" : locale === "pt" ? "pt-BR" : "es-MX");
  const hour = (h: number) => (locale === "pt" ? `${h}h` : `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "am" : "pm"}`);
  const out = path.join(process.cwd(), "tmp-content");
  let total = 0;

  for (const spec of specs) {
    // El modo sobrio no tiene tarjetas: los chats de "control" no generan contenido.
    if (spec.pattern === "control") continue;
    const result = analyzeChat(generateChat(spec), { mode: modeFor(spec), self: null });
    const { bundle } = result;
    if (bundle.safety.level >= 2) continue;
    const s = bundle.stats;
    const strip = buildStrip(result.chat, result.win);
    const pair = mainPair(s);
    const group = bundle.mode === "grupo";
    const a = pair?.[0].index ?? 0;
    const sl = dict.app.slides;
    const label = s.scope === "year" && s.year ? fill(dict.app.wrapped, { year: s.year }) : dict.app.wrappedAll;
    const base = {
      label,
      scoreLabel: sl.final.score,
      cta: sl.final.make,
      site: "patternlabsai.com",
      initials: group || !pair ? null : ([initial(bundle.participants[pair[0].index]), initial(bundle.participants[pair[1].index])] as [string, string]),
      score: null,
      strip: null,
    };
    const cardStrip = { h: strip.h.map((x) => Math.round(x * 100) / 100), lead: strip.lead.map((l) => (l === -1 ? -1 : group || l === a ? 0 : 1)) };
    const arch = dict.archetypes[bundle.derived.archetype as keyof typeof dict.archetypes] ?? dict.archetypes.ritmo;
    const cards: Array<[string, ShareCard]> = [
      ["1-mensajes", { ...base, field: "noche", kicker: s.scope === "year" ? sl.intro.kicker : sl.intro.kickerAll, big: nf.format(s.total), lines: [sl.intro.unit], strip: cardStrip }],
      ["2-hora", { ...base, field: "lila", kicker: sl.hours.kicker, big: hour(s.peakHour), lines: [sl.hours.body] }],
    ];
    if (s.longestStreak) cards.push(["3-racha", { ...base, field: "papel", kicker: sl.streak.kicker, big: nf.format(s.longestStreak.days), lines: [sl.streak.body] }]);
    if (pair && !group && pair[0].love + pair[1].love >= 3) {
      cards.push(["4-carino", { ...base, field: "marca", kicker: sl.affection.kicker, big: nf.format(pair[0].love + pair[1].love), lines: [sl.affection.body] }]);
    }
    cards.push(["5-arquetipo", { ...base, field: "marca", kicker: group ? sl.final.kickerGroup : sl.final.kicker, big: arch.name, lines: [arch.tagline], score: bundle.derived.score.value, strip: cardStrip }]);

    const dir = path.join(out, `${spec.id}-${locale}`);
    await mkdir(dir, { recursive: true });
    for (const [name, card] of cards) {
      const image = await renderShareCard(card);
      await writeFile(path.join(dir, `${name}.png`), Buffer.from(await image.arrayBuffer()));
      total++;
    }
    await writeFile(
      path.join(dir, "LEEME.txt"),
      `Tarjetas de EJEMPLO hechas con un chat inventado (${spec.id}).\nNo salen de ninguna conversación real. Generadas el ${makeDateLabel(new Date().toISOString().slice(0, 10), getDict("es"))}.\nAl publicarlas, di que es un ejemplo.\n`,
      "utf8"
    );
    console.log(`${spec.id}: ${cards.length} tarjetas`);
  }
  console.log(`\n${total} tarjetas en ${path.relative(process.cwd(), out)}/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
