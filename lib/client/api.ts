// lib/client/api.ts — llamadas del navegador a nuestras APIs.
import type { AnalysisPayload } from "@/lib/chat";
import type { AnalyzeResponse, Entitlement } from "@/lib/report/types";
import { getAttribution } from "./track";

export class ApiFailure extends Error {
  status: number;
  code: string;
  reason?: string;
  entitlement?: Entitlement;
  constructor(status: number, code: string, message: string, reason?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.reason = reason;
  }
}

async function request<T>(url: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: ctrl.signal });
  } catch {
    throw new ApiFailure(0, "network", "network");
  } finally {
    clearTimeout(timer);
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const failure = new ApiFailure(res.status, data?.code ?? (res.status === 429 ? "rate_limited" : "error"), data?.error ?? "error", data?.reason);
    if (data?.entitlement) failure.entitlement = data.entitlement;
    throw failure;
  }
  return data as T;
}

const json = (body: unknown): RequestInit => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

export function requestReport(payload: AnalysisPayload, opts: { sessionId?: string | null; demoTitles?: string[] } = {}): Promise<AnalyzeResponse> {
  return request<AnalyzeResponse>(
    "/api/analyze",
    json({ tier: payload.tier, payload, session_id: opts.sessionId ?? undefined, demoTitles: opts.demoTitles }),
    payload.tier === "full" ? 200_000 : 70_000
  );
}

export function askQuestion(args: {
  sessionId: string;
  question: string;
  payload: AnalysisPayload;
  passages: string;
  reportTitles: string[];
  history: Array<{ q: string; a: string }>;
}): Promise<{ answer: string; entitlement?: Entitlement }> {
  return request(
    "/api/chat",
    json({ session_id: args.sessionId, question: args.question, payload: args.payload, passages: args.passages, reportTitles: args.reportTitles, history: args.history }),
    95_000
  );
}

export interface OfferPlan {
  id: "pro" | "coach" | "pack3";
  amount: number;
  currency: string;
  display: string;
  popular: boolean;
}
export interface Offer {
  v2: boolean;
  region: string;
  country: string | null;
  plans: OfferPlan[];
}

let offerCache: Promise<Offer> | null = null;
export function getOffer(): Promise<Offer> {
  if (!offerCache) {
    offerCache = request<Offer>("/api/pricing", { method: "GET" }, 15_000).catch((err) => {
      offerCache = null;
      throw err;
    });
  }
  return offerCache;
}

export function startCheckout(plan: string, locale: string): Promise<{ url: string }> {
  return request("/api/stripe/checkout", json({ plan, locale, attribution: getAttribution() }), 30_000);
}

export type ConfirmResult = { ok: true; entitlement: Entitlement; chats: number } | { ok: false; reason: string };

export async function confirmPurchase(sessionId: string): Promise<ConfirmResult> {
  try {
    return await request<ConfirmResult>(`/api/stripe/confirm?session_id=${encodeURIComponent(sessionId)}`, { method: "GET" }, 20_000);
  } catch (err) {
    return { ok: false, reason: err instanceof ApiFailure && err.status === 0 ? "network" : "stripe_error" };
  }
}
