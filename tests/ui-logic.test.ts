// Reglas de la interfaz que protegen dinero y privacidad: qué slides ve cada quien,
// y que las tarjetas para compartir nunca lleven nombres.
import { describe, expect, it } from "vitest";
import { analyzeChat, buildStrip, type ChatMode } from "@/lib/chat";
import { getDict } from "@/lib/i18n";
import { makeFormatter } from "@/lib/client/format";
import { buildReport } from "@/lib/ai/report";
import { fakeReportRaw } from "@/lib/ai/fake";
import { buildPayload } from "@/lib/chat";
import { localizeReport, makePeople, type SlideCtx } from "@/components/app/shared";
import { buildSlides, cardFor } from "@/components/app/slides";
import { EVAL_SET, generateChat } from "@/scripts/synth/generate";

const dict = getDict("es");
const fmt = makeFormatter("es", dict);

function ctxFor(idPrefix: string, opts: { mode?: ChatMode; self?: number | null; pro?: boolean; sample?: boolean; sober?: boolean } = {}): SlideCtx {
  const spec = EVAL_SET.find((s) => s.id.startsWith(idPrefix))!;
  const self = opts.self ?? null;
  const result = analyzeChat(generateChat(spec), { mode: opts.mode ?? "pareja", self, now: Date.UTC(2026, 11, 15) });
  const { sampleInfo: _info, ...payload } = buildPayload(result, result.bundle, { tier: opts.pro ? "full" : "demo", locale: "es", self });
  const raw = buildReport(fakeReportRaw(payload), payload);
  const people = makePeople(result.bundle, self, dict);
  return {
    bundle: result.bundle,
    strip: buildStrip(result.chat, result.win),
    people,
    dict,
    fmt,
    locale: "es",
    report: localizeReport(raw, result.bundle.participants, self, dict.common.you),
    pro: !!opts.pro,
    ai: "ready",
    sample: !!opts.sample,
    sober: !!opts.sober,
    label: "Wrapped 2026",
  };
}

describe("slides según lo que pagó la persona", () => {
  it("gratis: hay adelantos con candado, slide de pago y final", () => {
    const slides = buildSlides(ctxFor("01-"));
    const ids = slides.map((s) => s.id);
    expect(ids[0]).toBe("intro");
    expect(ids).toContain("paywall");
    expect(ids[ids.length - 1]).toBe("final");
    expect(slides.filter((s) => s.locked).length).toBeGreaterThanOrEqual(2);
    // lo que es Pro nunca aparece abierto en la versión gratis
    for (const s of slides) if (["initiative", "response", "ghost", "investment", "evolution"].includes(s.id)) expect(s.locked).toBe(true);
  });

  it("Pro: todo abierto y sin slide de pago", () => {
    const slides = buildSlides(ctxFor("01-", { pro: true }));
    expect(slides.some((s) => s.locked)).toBe(false);
    expect(slides.map((s) => s.id)).not.toContain("paywall");
    expect(slides.map((s) => s.id)).toEqual(expect.arrayContaining(["initiative", "response", "ghost", "investment", "evolution"]));
  });

  it("modo sobrio: sin slide de pago", () => {
    expect(buildSlides(ctxFor("07-", { sober: true })).map((s) => s.id)).not.toContain("paywall");
  });

  it("chat de ejemplo: sin pago y sin slide de patrones de IA", () => {
    const ids = buildSlides(ctxFor("01-", { sample: true })).map((s) => s.id);
    expect(ids).not.toContain("paywall");
    expect(ids).not.toContain("patterns");
  });

  it("grupo: ranking y premios en lugar de las slides de pareja", () => {
    const ids = buildSlides(ctxFor("12-", { mode: "grupo" })).map((s) => s.id);
    expect(ids).toEqual(expect.arrayContaining(["ranking", "awards"]));
    expect(ids).not.toContain("balance");
  });

  it("crush: incluye señales de interés", () => {
    expect(buildSlides(ctxFor("13-", { mode: "crush", self: 0 })).map((s) => s.id)).toContain("interest");
  });
});

describe("tarjetas para compartir", () => {
  it("nunca llevan nombres, solo iniciales y números", () => {
    for (const prefix of ["01-", "03-", "09-", "16-"]) {
      const ctx = ctxFor(prefix, { self: 0 });
      const names = ctx.bundle.participants;
      for (const spec of buildSlides({ ...ctx, pro: true })) {
        const card = cardFor(spec, ctx);
        if (!card) continue;
        const text = JSON.stringify([card.kicker, card.big, card.lines, card.label, card.cta]).toLowerCase();
        for (const name of names) expect(text).not.toContain(name.toLowerCase());
        if (card.initials) for (const ini of card.initials) expect([...ini].length).toBe(1);
      }
    }
  });

  it("no hay tarjetas en modo sobrio, en el chat de ejemplo ni en slides con candado", () => {
    const sober = ctxFor("07-", { sober: true });
    for (const spec of buildSlides(sober)) expect(cardFor(spec, sober)).toBeNull();
    const sample = ctxFor("01-", { sample: true });
    for (const spec of buildSlides(sample)) expect(cardFor(spec, sample)).toBeNull();
    const free = ctxFor("01-");
    for (const spec of buildSlides(free).filter((s) => s.locked)) expect(cardFor(spec, free)).toBeNull();
  });
});

describe("nombres reales en el dispositivo", () => {
  it("cambia los alias por nombres y por “tú”, con mayúscula al inicio de frase", () => {
    const ctx = ctxFor("01-", { self: 0 });
    const base = ctx.report!;
    const out = localizeReport(
      { ...base, headline: "Persona A escribe más. Persona B contesta rápido.", summary: ["Persona A inicia la mayoría.", "Lo dice Persona A casi siempre."] },
      ctx.bundle.participants,
      0,
      "tú"
    );
    expect(out.headline).toBe("Tú escribe más. Diego contesta rápido.");
    expect(out.summary[0].startsWith("Tú ")).toBe(true);
    expect(out.summary[1]).toBe("Lo dice tú casi siempre.");
  });
});
