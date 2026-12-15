import { beforeEach, describe, expect, it } from "vitest";
import { fakeStripe } from "../lib/server/dev/fake-stripe";
import { __setStripeForTests } from "../lib/server/stripe";
import {
  chatBelongsToPurchase,
  chatFingerprint,
  MAX_RUNS_PER_CHAT,
  PRODUCT_TAG,
  publicEntitlement,
  questionsLeft,
  releaseAnalysis,
  reserveAnalysis,
  reserveQuestion,
  verifyPurchase,
} from "../lib/server/purchases";

async function newSession(metadata: Record<string, string> = { product: PRODUCT_TAG, plan: "pro" }) {
  const s = await fakeStripe.checkout.sessions.create({
    mode: "payment",
    metadata,
    success_url: "http://localhost:3000/?session_id={CHECKOUT_SESSION_ID}",
  });
  return s.id;
}

async function verified(id: string) {
  const r = await verifyPurchase(id);
  if (r.ok === false) throw new Error("no verificó: " + r.reason);
  return r.purchase;
}

beforeEach(() => {
  fakeStripe.__reset();
  __setStripeForTests(fakeStripe);
});

describe("verifyPurchase: el Pro no se desbloquea sin pagar", () => {
  it("rechaza ids inventados o con formato inválido sin llamar a Stripe", async () => {
    for (const bad of [undefined, null, "", "true", "full", "cs_live_", "pi_123", "cs_test_abc def", { a: 1 }]) {
      const r = await verifyPurchase(bad);
      expect(r).toEqual({ ok: false, reason: "invalid_id" });
    }
  });

  it("rechaza un session_id que no existe", async () => {
    const r = await verifyPurchase("cs_test_noexiste1234567890");
    expect(r).toEqual({ ok: false, reason: "not_found" });
  });

  it("rechaza una sesión abierta (el usuario no terminó de pagar)", async () => {
    const id = await newSession();
    expect(await verifyPurchase(id)).toEqual({ ok: false, reason: "not_completed" });
  });

  it("rechaza una sesión expirada", async () => {
    const id = await newSession();
    fakeStripe.__expire(id);
    expect(await verifyPurchase(id)).toEqual({ ok: false, reason: "expired" });
  });

  it("marca como pendiente un pago diferido (OXXO) aún no acreditado", async () => {
    const id = await newSession();
    fakeStripe.__completeUnpaid(id);
    expect(await verifyPurchase(id)).toEqual({ ok: false, reason: "pending" });
  });

  it("rechaza sesiones de otro producto", async () => {
    const id = await newSession({ something: "else" });
    fakeStripe.__pay(id);
    expect(await verifyPurchase(id)).toEqual({ ok: false, reason: "wrong_product" });
  });

  it("acepta una sesión pagada (v2 y del checkout anterior)", async () => {
    const a = await newSession();
    fakeStripe.__pay(a);
    const b = await newSession({ type: "single_analysis" });
    fakeStripe.__pay(b);
    expect((await verified(a)).plan).toBe("pro");
    expect((await verified(b)).plan).toBe("pro");
  });

  it("acepta una sesión 100% de descuento (código de regalo)", async () => {
    const id = await newSession();
    fakeStripe.__pay(id, { free: true });
    const p = await verified(id);
    expect(p.ledger.kind).toBe("session");
  });

  it("quita el acceso si el pago fue reembolsado", async () => {
    const id = await newSession();
    fakeStripe.__pay(id);
    fakeStripe.__refund(id);
    expect(await verifyPurchase(id)).toEqual({ ok: false, reason: "refunded" });
  });
});

describe("uso por compra", () => {
  it("una compra Pro = un chat; el mismo chat se puede reintentar, otro chat no", async () => {
    const id = await newSession();
    fakeStripe.__pay(id);
    const fpA = chatFingerprint("[1/1/26, 10:00:00] Ana: hola\n[1/1/26, 10:01:00] Luis: qué onda");
    const fpB = chatFingerprint("[2/2/26, 11:00:00] Sofi: hey\n[2/2/26, 11:01:00] Dani: hola");
    expect(fpA).not.toBe(fpB);

    let p = await verified(id);
    expect(await reserveAnalysis(p, fpA)).toEqual({ ok: true });

    p = await verified(id); // otra petición: se relee de Stripe
    expect(chatBelongsToPurchase(p, fpA)).toBe(true);
    expect(await reserveAnalysis(p, fpB)).toEqual({ ok: false, reason: "limit_reached" });

    // reintentos del mismo chat hasta el tope
    for (let i = 1; i < MAX_RUNS_PER_CHAT; i++) {
      p = await verified(id);
      expect(await reserveAnalysis(p, fpA)).toEqual({ ok: true });
    }
    p = await verified(id);
    expect(await reserveAnalysis(p, fpA)).toEqual({ ok: false, reason: "retries_exhausted" });
    expect(publicEntitlement(p).analysesUsed).toBe(1);
  });

  it("si la IA falla se devuelve el intento", async () => {
    const id = await newSession();
    fakeStripe.__pay(id);
    const fp = chatFingerprint("chat de prueba uno");
    let p = await verified(id);
    await reserveAnalysis(p, fp);
    await releaseAnalysis(p, fp);
    p = await verified(id);
    expect(p.usage.chats).toEqual([]);
    expect(await reserveAnalysis(p, chatFingerprint("otro chat distinto"))).toEqual({ ok: true });
  });

  it("dos chats distintos compitiendo por la misma compra: solo uno queda registrado", async () => {
    const id = await newSession();
    fakeStripe.__pay(id);
    const p1 = await verified(id);
    const p2 = await verified(id); // ambas leyeron uso = 0
    const r1 = await reserveAnalysis(p1, chatFingerprint("chat uno"));
    const r2 = await reserveAnalysis(p2, chatFingerprint("chat dos"));
    const final = await verified(id);
    expect(final.usage.chats.length).toBe(1);
    expect([r1.ok, r2.ok].filter(Boolean).length).toBeGreaterThanOrEqual(1);
  });

  it("las 3 preguntas se descuentan en el servidor y se acaban", async () => {
    const id = await newSession();
    fakeStripe.__pay(id);
    for (let i = 0; i < 3; i++) {
      const p = await verified(id);
      expect(questionsLeft(p)).toBe(3 - i);
      expect(await reserveQuestion(p)).toBe(true);
    }
    const p = await verified(id);
    expect(questionsLeft(p)).toBe(0);
    expect(await reserveQuestion(p)).toBe(false);
  });

  it("pack3 permite 3 chats, Coach 7 días y 9 preguntas después", async () => {
    const id = await newSession({ product: PRODUCT_TAG, plan: "pack3" });
    fakeStripe.__pay(id);
    for (const name of ["a", "b", "c"]) {
      const p = await verified(id);
      expect(await reserveAnalysis(p, chatFingerprint("chat " + name))).toEqual({ ok: true });
    }
    const p = await verified(id);
    expect(await reserveAnalysis(p, chatFingerprint("chat d"))).toEqual({ ok: false, reason: "limit_reached" });
    // durante los 7 días de Coach el tope es diario; después quedan las 9 incluidas
    expect(questionsLeft(p, new Date((p.createdAt + 8 * 86400) * 1000))).toBe(9);
  });

  it("coach: preguntas por día durante 7 días", async () => {
    const id = await newSession({ product: PRODUCT_TAG, plan: "coach" });
    fakeStripe.__pay(id);
    const p = await verified(id);
    expect(questionsLeft(p)).toBeGreaterThan(3);
    const later = new Date((p.createdAt + 8 * 86400) * 1000);
    expect(questionsLeft(p, later)).toBe(3);
  });
});

describe("peticiones simultáneas con la misma compra", () => {
  it("withPurchaseLock las atiende de una en una", async () => {
    const { withPurchaseLock } = await import("@/lib/server/purchases");
    const order: string[] = [];
    const job = (name: string, ms: number) =>
      withPurchaseLock("cs_test_candado123", async () => {
        order.push(`entra ${name}`);
        await new Promise((r) => setTimeout(r, ms));
        order.push(`sale ${name}`);
      });
    await Promise.all([job("a", 30), job("b", 5), job("c", 1)]);
    expect(order).toEqual(["entra a", "sale a", "entra b", "sale b", "entra c", "sale c"]);
  });
});
