// lib/server/purchases.ts
// Fuente de verdad de "quién pagó": Stripe. Nada de localStorage ni flags del cliente.
//
// - El cliente manda el `session_id` de Stripe Checkout (secreto, imposible de adivinar).
// - El servidor lo consulta en Stripe: pagado, no reembolsado, y es de este producto.
// - El uso (qué chat se analizó, cuántas preguntas se gastaron) se guarda como metadata
//   en el PaymentIntent de esa compra, así no dependemos de una base de datos extra.
import { createHash } from "crypto";
import type Stripe from "stripe";
import { getStripe } from "./stripe";

export type PlanId = "pro" | "coach" | "pack3";

export type PlanLimits = {
  /** Chats distintos que se pueden analizar con esta compra. */
  analyses: number;
  /** Preguntas a la IA incluidas (total). */
  questions: number;
  /** Días de "coach" con preguntas de uso razonable (0 = no aplica). */
  coachDays: number;
};

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  pro: { analyses: 1, questions: 3, coachDays: 0 },
  coach: { analyses: 1, questions: 3, coachDays: 7 },
  pack3: { analyses: 3, questions: 9, coachDays: 7 },
};

/** Reintentos permitidos del MISMO chat por compra (por si falla la IA o se cierra la pestaña). */
export const MAX_RUNS_PER_CHAT = 3;
/** Tope de uso razonable de preguntas por día durante la ventana de coach. */
export const COACH_QUESTIONS_PER_DAY = 40;

export type Usage = {
  chats: Array<{ fp: string; runs: number }>;
  questions: number;
  /** Conteo del día actual para la ventana de coach. */
  day: { key: string; n: number } | null;
};

export type Purchase = {
  sessionId: string;
  livemode: boolean;
  plan: PlanId;
  createdAt: number;
  limits: PlanLimits;
  usage: Usage;
  amountTotal: number | null;
  currency: string | null;
  country: string | null;
  ledger: { kind: "payment_intent" | "session"; id: string };
};

export type VerifyFailure =
  | "invalid_id"
  | "not_found"
  | "wrong_product"
  | "not_completed"
  | "expired"
  | "pending"
  | "refunded"
  | "stripe_error";

export type VerifyResult = { ok: true; purchase: Purchase } | { ok: false; reason: VerifyFailure };

const SESSION_ID_RE = /^cs_(test|live)_[A-Za-z0-9]{8,250}$/;

export function isValidSessionId(id: unknown): id is string {
  return typeof id === "string" && SESSION_ID_RE.test(id);
}

/** Metadata que marca una sesión como nuestra (v2) o del flujo anterior (legacy). */
export const PRODUCT_TAG = "pattern_labs";

function planFromMetadata(meta: Stripe.Metadata | null | undefined): PlanId | null {
  if (!meta) return null;
  if (meta.product === PRODUCT_TAG) {
    const p = meta.plan;
    if (p === "pro" || p === "coach" || p === "pack3") return p;
    return "pro";
  }
  // Sesiones creadas por el checkout anterior ("Análisis Pro" de pago único).
  if (meta.type === "single_analysis") return "pro";
  return null;
}

export function parseUsage(meta: Stripe.Metadata | null | undefined): Usage {
  const usage: Usage = { chats: [], questions: 0, day: null };
  if (!meta) return usage;
  const chats = meta.pl_chats;
  if (typeof chats === "string" && chats.length > 0) {
    for (const part of chats.split(",")) {
      const [fp, runs] = part.split(":");
      const n = Number.parseInt(runs ?? "1", 10);
      if (fp && /^[a-f0-9]{8,32}$/.test(fp)) {
        usage.chats.push({ fp, runs: Number.isFinite(n) && n > 0 ? n : 1 });
      }
    }
  }
  const q = Number.parseInt(meta.pl_q ?? "0", 10);
  usage.questions = Number.isFinite(q) && q > 0 ? q : 0;
  const d = meta.pl_qd;
  if (typeof d === "string" && d.includes(":")) {
    const [key, n] = d.split(":");
    const num = Number.parseInt(n ?? "0", 10);
    if (/^\d{8}$/.test(key) && Number.isFinite(num)) usage.day = { key, n: Math.max(0, num) };
  }
  return usage;
}

export function serializeUsage(usage: Usage): Record<string, string> {
  return {
    pl_chats: usage.chats.map((c) => `${c.fp}:${c.runs}`).join(","),
    pl_q: String(usage.questions),
    pl_qd: usage.day ? `${usage.day.key}:${usage.day.n}` : "",
  };
}

/** Consulta la compra en Stripe y decide si da acceso. */
export async function verifyPurchase(sessionId: unknown): Promise<VerifyResult> {
  if (!isValidSessionId(sessionId)) return { ok: false, reason: "invalid_id" };

  let session: Stripe.Checkout.Session;
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent.latest_charge"],
    });
  } catch (err) {
    const code = (err as { statusCode?: number; code?: string } | null)?.statusCode;
    if (code === 404 || (err as { code?: string } | null)?.code === "resource_missing") {
      return { ok: false, reason: "not_found" };
    }
    console.error("[purchases] error consultando Stripe:", (err as Error)?.name ?? "error");
    return { ok: false, reason: "stripe_error" };
  }

  if (session.mode !== "payment") return { ok: false, reason: "wrong_product" };
  const plan = planFromMetadata(session.metadata);
  if (!plan) return { ok: false, reason: "wrong_product" };

  if (session.status === "expired") return { ok: false, reason: "expired" };
  if (session.status !== "complete") return { ok: false, reason: "not_completed" };
  // Métodos diferidos (OXXO): la sesión se completa pero el pago llega después.
  if (session.payment_status === "unpaid") return { ok: false, reason: "pending" };

  const pi =
    session.payment_intent && typeof session.payment_intent === "object"
      ? (session.payment_intent as Stripe.PaymentIntent)
      : null;
  const charge =
    pi && pi.latest_charge && typeof pi.latest_charge === "object"
      ? (pi.latest_charge as Stripe.Charge)
      : null;
  if (charge && (charge.refunded || charge.disputed)) return { ok: false, reason: "refunded" };

  const ledgerMeta = pi ? pi.metadata : session.metadata;

  return {
    ok: true,
    purchase: {
      sessionId: session.id,
      livemode: session.livemode,
      plan,
      createdAt: session.created,
      limits: PLAN_LIMITS[plan],
      usage: parseUsage(ledgerMeta),
      amountTotal: session.amount_total ?? null,
      currency: session.currency ?? null,
      country: session.customer_details?.address?.country ?? null,
      ledger: pi ? { kind: "payment_intent", id: pi.id } : { kind: "session", id: session.id },
    },
  };
}

async function readLedger(p: Purchase): Promise<Usage | null> {
  try {
    if (p.ledger.kind === "payment_intent") {
      const pi = await getStripe().paymentIntents.retrieve(p.ledger.id);
      return parseUsage(pi.metadata);
    }
    const s = await getStripe().checkout.sessions.retrieve(p.ledger.id);
    return parseUsage(s.metadata);
  } catch {
    return null;
  }
}

async function writeLedger(p: Purchase, usage: Usage): Promise<boolean> {
  const metadata = serializeUsage(usage);
  try {
    if (p.ledger.kind === "payment_intent") {
      await getStripe().paymentIntents.update(p.ledger.id, { metadata });
    } else {
      await getStripe().checkout.sessions.update(p.ledger.id, { metadata });
    }
    return true;
  } catch (err) {
    console.error("[purchases] no se pudo escribir el uso:", (err as Error)?.name ?? "error");
    return false;
  }
}

export type AnalysisDenied = "limit_reached" | "retries_exhausted";

/** No se pudo anotar el uso en Stripe: se le pide a la persona reintentar (no se gasta ni se regala nada). */
export class LedgerBusyError extends Error {
  constructor() {
    super("No se pudo registrar el uso de la compra");
  }
}

// Una petición a la vez por compra dentro de este servidor: cada una vuelve a leer el uso ya escrito,
// así los límites (chats, intentos, preguntas) no se saltan mandando muchas peticiones juntas.
const locks = new Map<string, Promise<void>>();

export async function withPurchaseLock<T>(sessionId: unknown, fn: () => Promise<T>): Promise<T> {
  const key = typeof sessionId === "string" ? sessionId : "";
  if (!key) return fn();
  const prev = locks.get(key) ?? Promise.resolve();
  let release: () => void = () => {};
  const mine = prev.then(() => new Promise<void>((resolve) => (release = resolve)));
  locks.set(key, mine);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(key) === mine) locks.delete(key);
  }
}

/** ¿Esta compra puede analizar este chat? (sin escribir nada) */
export function canAnalyze(p: Purchase, fp: string): { ok: true } | { ok: false; reason: AnalysisDenied } {
  const existing = p.usage.chats.find((c) => c.fp === fp);
  if (existing) {
    return existing.runs >= MAX_RUNS_PER_CHAT ? { ok: false, reason: "retries_exhausted" } : { ok: true };
  }
  return p.usage.chats.length >= p.limits.analyses ? { ok: false, reason: "limit_reached" } : { ok: true };
}

/**
 * Aparta el uso ANTES de llamar a la IA y confirma releyendo de Stripe.
 * Si dos peticiones compiten por el mismo lugar, solo la que quedó escrita continúa.
 */
export async function reserveAnalysis(
  p: Purchase,
  fp: string
): Promise<{ ok: true } | { ok: false; reason: AnalysisDenied }> {
  const check = canAnalyze(p, fp);
  if (check.ok === false) return check;

  const next: Usage = { ...p.usage, chats: p.usage.chats.map((c) => ({ ...c })) };
  const existing = next.chats.find((c) => c.fp === fp);
  if (existing) existing.runs += 1;
  else next.chats.push({ fp, runs: 1 });

  const written = await writeLedger(p, next);
  // Si Stripe no dejó anotar el uso, no se regala ni se gasta nada: se pide reintentar.
  if (!written) throw new LedgerBusyError();
  const stored = await readLedger(p);
  if (stored && !stored.chats.some((c) => c.fp === fp)) {
    return { ok: false, reason: "limit_reached" };
  }
  p.usage = stored ?? next;
  return { ok: true };
}

/** Devuelve el intento si la IA falló (para no gastar la compra en un error nuestro). */
export async function releaseAnalysis(p: Purchase, fp: string): Promise<void> {
  const current = (await readLedger(p)) ?? p.usage;
  const next: Usage = { ...current, chats: current.chats.map((c) => ({ ...c })) };
  const idx = next.chats.findIndex((c) => c.fp === fp);
  if (idx === -1) return;
  if (next.chats[idx].runs <= 1) next.chats.splice(idx, 1);
  else next.chats[idx].runs -= 1;
  await writeLedger(p, next);
  p.usage = next;
}

function dayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10).replace(/-/g, "");
}

export function coachActive(p: Purchase, nowSec = Math.floor(Date.now() / 1000)): boolean {
  return p.limits.coachDays > 0 && nowSec <= p.createdAt + p.limits.coachDays * 86400;
}

export function questionsLeft(p: Purchase, now = new Date()): number {
  if (coachActive(p, Math.floor(now.getTime() / 1000))) {
    const used = p.usage.day && p.usage.day.key === dayKey(now) ? p.usage.day.n : 0;
    return Math.max(0, COACH_QUESTIONS_PER_DAY - used);
  }
  return Math.max(0, p.limits.questions - p.usage.questions);
}

/** Las preguntas solo aplican a un chat que ya se analizó con esta compra. */
export function chatBelongsToPurchase(p: Purchase, fp: string): boolean {
  return p.usage.chats.some((c) => c.fp === fp);
}

export async function reserveQuestion(p: Purchase, now = new Date()): Promise<boolean> {
  if (questionsLeft(p, now) <= 0) return false;
  const next: Usage = { ...p.usage, chats: p.usage.chats.map((c) => ({ ...c })) };
  if (coachActive(p, Math.floor(now.getTime() / 1000))) {
    const key = dayKey(now);
    next.day = next.day && next.day.key === key ? { key, n: next.day.n + 1 } : { key, n: 1 };
  } else {
    next.questions += 1;
  }
  if (!(await writeLedger(p, next))) throw new LedgerBusyError();
  p.usage = next;
  return true;
}

export async function releaseQuestion(p: Purchase, now = new Date()): Promise<void> {
  const current = (await readLedger(p)) ?? p.usage;
  const next: Usage = { ...current, chats: current.chats.map((c) => ({ ...c })) };
  if (coachActive(p, Math.floor(now.getTime() / 1000))) {
    if (next.day && next.day.n > 0) next.day = { key: next.day.key, n: next.day.n - 1 };
  } else if (next.questions > 0) {
    next.questions -= 1;
  }
  await writeLedger(p, next);
  p.usage = next;
}

/** Resumen seguro para mandar al cliente (sin ids internos). */
export function publicEntitlement(p: Purchase) {
  return {
    plan: p.plan,
    analysesAllowed: p.limits.analyses,
    analysesUsed: p.usage.chats.length,
    questionsLeft: questionsLeft(p),
    coachUntil: p.limits.coachDays > 0 ? (p.createdAt + p.limits.coachDays * 86400) * 1000 : null,
  };
}

/**
 * Huella corta del chat para ligar una compra a UN chat (y permitir reintentos del mismo).
 * Se calcula en el servidor a partir del inicio del texto que realmente se va a analizar.
 */
export function chatFingerprint(text: string): string {
  const normalized = text
    .replace(/[‎‏‪-‮⁦-⁩﻿]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1500)
    .toLowerCase();
  return createHash("sha256").update(normalized).digest("hex").slice(0, 16);
}
