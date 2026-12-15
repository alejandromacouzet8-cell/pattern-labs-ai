// lib/client/track.ts — embudo anónimo: de dónde llegó la visita y qué pasos completó.
// Nunca se manda contenido del chat, nombres ni nada que identifique a la persona.
import { track as vercelTrack } from "@vercel/analytics";

export interface Attribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  ref?: string;
}

const KEY = "pl_attr";
const VISIT = "pl_visit";

function safeSession(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/** Lee UTM y código de referido de la URL de llegada y los recuerda durante la visita. */
export function captureAttribution(): Attribution {
  const store = safeSession();
  let saved: Attribution = {};
  try {
    saved = JSON.parse(store?.getItem(KEY) ?? "{}") as Attribution;
  } catch {
    saved = {};
  }
  if (typeof window === "undefined") return saved;
  const params = new URLSearchParams(window.location.search);
  const next: Attribution = { ...saved };
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref"] as const) {
    const v = params.get(k);
    if (v) next[k] = v.replace(/[^\w.\-]/g, "").slice(0, 60);
  }
  if (!next.utm_source && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (host && host !== window.location.hostname) next.utm_source = host.split(".").slice(-2, -1)[0] ?? host;
    } catch {
      // referrer raro: se ignora
    }
  }
  try {
    store?.setItem(KEY, JSON.stringify(next));
  } catch {
    // modo privado
  }
  return next;
}

export function getAttribution(): Attribution {
  try {
    return JSON.parse(safeSession()?.getItem(KEY) ?? "{}") as Attribution;
  } catch {
    return {};
  }
}

function visitId(): string {
  const store = safeSession();
  let id = store?.getItem(VISIT) ?? "";
  if (!id) {
    id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    try {
      store?.setItem(VISIT, id);
    } catch {
      // modo privado
    }
  }
  return id;
}

export type FunnelEvent =
  | "landing_cta"
  | "file_selected"
  | "parse_ok"
  | "parse_error"
  | "wrapped_start"
  | "demo_ready"
  | "demo_failed"
  | "paywall_view"
  | "checkout_click"
  | "purchase"
  | "pro_ready"
  | "share"
  | "question"
  | "story_complete";

export function track(event: FunnelEvent, props: { mode?: string; locale?: string } = {}): void {
  if (typeof window === "undefined") return;
  const attr = getAttribution();
  try {
    // Vercel Web Analytics (plan Pro: máximo 2 propiedades por evento)
    vercelTrack(event, { source: attr.utm_source ?? "directo", mode: props.mode ?? "" });
  } catch {
    // analítica bloqueada: no pasa nada
  }
  try {
    const body = JSON.stringify({
      event,
      mode: props.mode,
      locale: props.locale,
      source: attr.utm_source,
      campaign: attr.utm_campaign,
      content: attr.utm_content,
      ref: attr.ref,
      visit: visitId(),
    });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/event", new Blob([body], { type: "application/json" }));
    else void fetch("/api/event", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true });
  } catch {
    // sin red: se pierde el evento
  }
}
