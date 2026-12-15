import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as analyze } from "../app/api/analyze/route";
import { POST as chat } from "../app/api/chat/route";
import { POST as checkout } from "../app/api/stripe/checkout/route";
import { GET as confirm } from "../app/api/stripe/confirm/route";
import { GET as pricing } from "../app/api/pricing/route";
import { buildReport, validatePayload, verifyQuote } from "../lib/ai/report";
import { analyzeChat, buildPayload, type AnalysisPayload } from "../lib/chat";
import { fakeStripe } from "../lib/server/dev/fake-stripe";
import { __resetRateLimitForTests } from "../lib/server/rate-limit";
import { __setStripeForTests } from "../lib/server/stripe";
import { EVAL_SET, generateChat } from "../scripts/synth/generate";

const NOW = Date.UTC(2026, 11, 15);
function payloadFor(idPrefix: string, tier: "demo" | "full", self: number | null = 0): AnalysisPayload {
  const sp = EVAL_SET.find((s) => s.id.startsWith(idPrefix))!;
  const result = analyzeChat(generateChat(sp), { now: NOW });
  const { sampleInfo: _omit, ...payload } = buildPayload(result, result.bundle, { tier, locale: "es", self });
  return payload;
}
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost:3000/api/x", { method: "POST", headers: { "content-type": "application/json", "x-real-ip": "10.0.0.1", ...headers }, body: JSON.stringify(body) });

async function paidSession(plan = "pro") {
  const res = await checkout(post({ plan, locale: "es" }));
  const { url } = await res.json();
  const id = new URL(url).searchParams.get("session_id")!;
  fakeStripe.__pay(id);
  return id;
}

const demoA = payloadFor("03-", "demo");
const fullA = payloadFor("03-", "full");
const fullB = payloadFor("01-", "full");

beforeEach(() => {
  fakeStripe.__reset();
  __setStripeForTests(fakeStripe);
  __resetRateLimitForTests();
  vi.stubEnv("AI_FAKE", "1");
  vi.stubEnv("STRIPE_FAKE", "1");
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("STRIPE_PRICE_SINGLE", "price_test_149");
  vi.stubEnv("PRICING_V2", "");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("/api/analyze", () => {
  it("demo: devuelve el reporte gratis y NO manda el contenido bloqueado", async () => {
    const res = await analyze(post({ tier: "demo", payload: demoA }));
    expect(res.status).toBe(200);
    const { report } = await res.json();
    expect(report.tier).toBe("demo");
    expect(report.patterns).toHaveLength(8);
    expect(report.patterns.slice(0, 3).every((p: any) => p.body && !p.locked)).toBe(true);
    expect(report.patterns.slice(3).every((p: any) => p.body === null && p.evidence === null && p.locked)).toBe(true);
    expect(report.summary).toEqual([]);
    expect(report.advice).toEqual([]);
    expect(report.verdict).toBeNull();
    expect(Object.keys(report.lines)).not.toContain("investment");
  });

  it("pedir tier=full sin pagar no desbloquea nada", async () => {
    for (const session_id of [undefined, "true", "cs_live_inventada1234567890"]) {
      const res = await analyze(post({ tier: "full", payload: fullA, session_id }));
      expect(res.status).toBe(402);
      expect((await res.json()).code).toBe("payment_required");
    }
    // sesión creada pero sin pagar
    const res = await checkout(post({ plan: "pro" }));
    const id = new URL((await res.json()).url).searchParams.get("session_id")!;
    expect((await analyze(post({ tier: "full", payload: fullA, session_id: id }))).status).toBe(402);
  });

  it("con pago: reporte Pro con citas verificadas; otra conversación con la misma compra se rechaza", async () => {
    const id = await paidSession();
    const res = await analyze(post({ tier: "full", payload: fullA, session_id: id }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.report.tier).toBe("full");
    expect(data.report.patterns.every((p: any) => p.body && !p.locked)).toBe(true);
    const quotes = data.report.patterns.map((p: any) => p.evidence).filter(Boolean);
    expect(quotes.length).toBeGreaterThan(3);
    for (const q of quotes) expect(fullA.sample).toContain(q);
    expect(data.entitlement).toMatchObject({ plan: "pro", analysesUsed: 1, questionsLeft: 3 });

    const other = await analyze(post({ tier: "full", payload: fullB, session_id: id }));
    expect(other.status).toBe(402);
    expect((await other.json()).code).toBe("entitlement_used");

    // el mismo chat sí se puede volver a generar (por si se cerró la pestaña)
    expect((await analyze(post({ tier: "full", payload: fullA, session_id: id }))).status).toBe(200);
  });

  it("rechaza payloads mal formados o demasiado grandes", async () => {
    expect((await analyze(post({ tier: "demo", payload: { ...demoA, sample: "x".repeat(40_000) } }))).status).toBe(400);
    expect((await analyze(post({ tier: "demo", payload: { ...demoA, mode: "espiar" } }))).status).toBe(400);
    expect((await analyze(post({ tier: "demo", payload: { ...demoA, self: "Ana" } }))).status).toBe(400);
    expect((await analyze(post({ tier: "demo" }))).status).toBe(400);
  });

  it("el análisis gratis tiene límite por IP", async () => {
    let last = 200;
    for (let i = 0; i < 31; i++) last = (await analyze(post({ tier: "demo", payload: demoA }, { "x-real-ip": "10.9.9.9" }))).status;
    expect(last).toBe(429);
    // otra IP no se ve afectada
    expect((await analyze(post({ tier: "demo", payload: demoA }, { "x-real-ip": "10.9.9.10" }))).status).toBe(200);
  });
});

describe("/api/chat", () => {
  it("las preguntas exigen compra, el chat correcto, y se acaban", async () => {
    const q = { question: "¿Quién busca más a quién?", payload: fullA };
    expect((await chat(post(q))).status).toBe(402);

    const id = await paidSession();
    // todavía no se analizó ningún chat con esta compra
    expect((await chat(post({ ...q, session_id: id }))).status).toBe(403);

    await analyze(post({ tier: "full", payload: fullA, session_id: id }));
    // preguntar sobre OTRO chat con la misma compra no se permite
    expect((await chat(post({ question: "hola?", payload: fullB, session_id: id }))).status).toBe(403);

    for (let left = 2; left >= 0; left--) {
      const res = await chat(post({ ...q, session_id: id }));
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.answer.length).toBeGreaterThan(20);
      expect(data.entitlement.questionsLeft).toBe(left);
    }
    const res = await chat(post({ ...q, session_id: id }));
    expect(res.status).toBe(402);
    expect((await res.json()).code).toBe("no_questions_left");
  });
});

describe("checkout y precios", () => {
  it("hoy: un solo precio (el de Stripe) para todos, sin importar el país", async () => {
    const res = await pricing(new Request("http://localhost/api/pricing", { headers: { "x-vercel-ip-country": "ES" } }));
    const offer = await res.json();
    expect(offer.v2).toBe(false);
    expect(offer.plans).toEqual([{ id: "pro", amount: 14900, currency: "mxn", display: "MX$149", popular: false }]);
  });

  it("con PRICING_V2=1: escalera y moneda según el país; el monto lo pone el servidor", async () => {
    vi.stubEnv("PRICING_V2", "1");
    const offer = await (await pricing(new Request("http://localhost/api/pricing", { headers: { "x-vercel-ip-country": "ES" } }))).json();
    expect(offer.region).toBe("EU");
    expect(offer.plans.map((p: any) => p.display)).toEqual(["€8.99", "€12.99", "€21.99"]);
    expect(offer.plans.find((p: any) => p.popular).id).toBe("coach");

    const res = await checkout(post({ plan: "coach", locale: "es", amount: 1, attribution: { utm_source: "tiktok", utm_content: "v03<script>", ref: "abc 123" } }, { "x-vercel-ip-country": "US" }));
    const id = new URL((await res.json()).url).searchParams.get("session_id")!;
    const session: any = await fakeStripe.checkout.sessions.retrieve(id);
    expect(session.amount_total).toBe(1499);
    expect(session.currency).toBe("usd");
    expect(session.metadata).toMatchObject({ plan: "coach", region: "US", utm_source: "tiktok", utm_content: "v03script", ref: "abc123" });
    expect(session.success_url).toBe("http://localhost:3000/analizar?session_id={CHECKOUT_SESSION_ID}");
  });

  it("un Preview con llave LIVE de Stripe no puede crear cobros", async () => {
    vi.stubEnv("STRIPE_FAKE", "");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_fake_for_test");
    const res = await checkout(post({ plan: "pro" }));
    expect(res.status).toBe(503);
  });

  it("confirm devuelve lo que queda por usar y rechaza ids inventados", async () => {
    const id = await paidSession();
    const ok = await (await confirm(new Request(`http://localhost/api/stripe/confirm?session_id=${id}`))).json();
    expect(ok).toMatchObject({ ok: true, entitlement: { plan: "pro", questionsLeft: 3 } });
    const bad = await (await confirm(new Request("http://localhost/api/stripe/confirm?session_id=hasAccess"))).json();
    expect(bad).toEqual({ ok: false, reason: "invalid_id" });
  });
});

describe("limpieza de la salida de la IA", () => {
  it("una cita que no está textual en la muestra se descarta", () => {
    const norm = "09:00 a: buenos días amor\n09:01 b: ya casi llego, espérame tantito";
    expect(verifyQuote(norm, "ya casi llego, espérame tantito")).toBe("ya casi llego, espérame tantito");
    expect(verifyQuote(norm, '"Ya casi llego, espérame tantito"')).toBe("Ya casi llego, espérame tantito");
    expect(verifyQuote(norm, "09:01 B: ya casi llego")).toBe("ya casi llego");
    expect(verifyQuote(norm, "nunca me avisas nada")).toBeNull();
    expect(verifyQuote(norm, "ok")).toBeNull();
  });

  it("si la IA marca riesgo, el reporte queda en modo sobrio (sin ajuste de score)", () => {
    const p = validatePayload(fullA, "full");
    const report = buildReport({ safety: { level: "risk" }, score_adjust: 6, patterns: [{ title: "x", category: "riesgo", about: "A", body: "y", evidence: "" }] }, p);
    expect(report.safety).toBe(2);
    expect(report.scoreAdjust).toBe(0);
  });

  it("señales automáticas fuertes no bajan a cero aunque la IA no vea nada", () => {
    const control = payloadFor("07-", "full");
    expect(control.digest.safetyHints.level).toBe(2);
    expect(buildReport({ safety: { level: "none" }, patterns: [] }, control).safety).toBe(1);
    expect(buildReport({ safety: { level: "sensitive" }, patterns: [] }, control).safety).toBe(2);
  });

  it("acota textos larguísimos y categorías inválidas", () => {
    const p = validatePayload(demoA, "demo");
    const report = buildReport(
      { headline: "h".repeat(500), score_adjust: 99, patterns: Array.from({ length: 20 }, (_, i) => ({ title: `**Patrón ${i}**`, category: "inventada", about: "Persona B", body: "b".repeat(2000) })) },
      p
    );
    expect(report.headline.length).toBeLessThanOrEqual(110);
    expect(report.scoreAdjust).toBe(6);
    expect(report.patterns).toHaveLength(8);
    expect(report.patterns[0]).toMatchObject({ title: "Patrón 0", category: "dinamica", about: "B", locked: false });
    expect(report.patterns[0].body!.length).toBeLessThanOrEqual(520);
  });
});
