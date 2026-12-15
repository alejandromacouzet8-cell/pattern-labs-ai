"use client";

// Piezas compartidas por la experiencia de análisis.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { deanonymize, displayName, initial, mainPair, type AnalysisBundle, type Locale, type PatternStrip } from "@/lib/chat";
import type { Dict } from "@/lib/i18n";
import type { Formatter } from "@/lib/client/format";
import type { Report } from "@/lib/report/types";

/* ------------------------------------------------------------------ personas */

export interface People {
  /** Primera persona (yo, si se sabe; si no, quien más escribió) y segunda. */
  a: number;
  b: number;
  group: boolean;
  self: number | null;
  count: number;
  isSelf(i: number): boolean;
  /** Nombre corto; "tú" si soy yo. */
  name(i: number): string;
  /** Igual, con mayúscula inicial ("Tú"). */
  nameCap(i: number): string;
  /** Nombre corto real, aunque sea yo. */
  real(i: number): string;
  initial(i: number): string;
}

export function makePeople(bundle: AnalysisBundle, self: number | null, dict: Dict): People {
  const active = bundle.stats.people.filter((p) => p.messages > 0);
  const group = bundle.mode === "grupo" || active.length > 2;
  const pair = mainPair(bundle.stats);
  let a = pair ? pair[0].index : (active[0]?.index ?? 0);
  let b = pair ? pair[1].index : a;
  if (!group && self !== null && pair) {
    a = self;
    b = pair[0].index === self ? pair[1].index : pair[0].index;
  }
  const real = (i: number) => displayName(bundle.participants[i] ?? "");
  return {
    a,
    b,
    group,
    self,
    count: active.length,
    isSelf: (i) => self !== null && i === self,
    name: (i) => (self !== null && i === self ? dict.common.you : real(i)),
    nameCap: (i) => (self !== null && i === self ? dict.common.youCap : real(i)),
    real,
    initial: (i) => initial(bundle.participants[i] ?? ""),
  };
}

/* ------------------------------------------------------------------ reporte */

/** Devuelve el reporte con los nombres reales en lugar de "Persona A". Solo pasa en el dispositivo. */
export function localizeReport(report: Report, participants: string[], self: number | null, you: string): Report {
  // "tú" (o "you", "você") al inicio de una frase va con mayúscula.
  const cap = you.charAt(0).toLocaleUpperCase() + you.slice(1);
  const startRe = new RegExp(`(^|[.!?…]\\s+)([¿¡]?)${you.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=[\\s,.;:!?]|$)`, "g");
  const fix = (s: string) => deanonymize(s, participants, self, you).replace(startRe, (_m, pre: string, open: string) => `${pre}${open}${cap}`);
  const lines: Report["lines"] = {};
  for (const [k, v] of Object.entries(report.lines)) if (typeof v === "string") lines[k as keyof Report["lines"]] = fix(v);
  return {
    ...report,
    relationship: fix(report.relationship),
    headline: fix(report.headline),
    archetypeLine: fix(report.archetypeLine),
    lines,
    patterns: report.patterns.map((p) => ({ ...p, title: fix(p.title), body: p.body === null ? null : fix(p.body), evidence: p.evidence === null ? null : fix(p.evidence) })),
    summary: report.summary.map(fix),
    strengths: report.strengths.map(fix),
    watch: report.watch.map(fix),
    advice: report.advice.map(fix),
    verdict: report.verdict === null ? null : fix(report.verdict),
  };
}

export function finalScore(bundle: AnalysisBundle, report: Report | null): number {
  const v = bundle.derived.score.value + (report ? report.scoreAdjust : 0);
  return Math.max(1, Math.min(99, Math.round(v)));
}

/* ------------------------------------------------------------------ campos de color */

export type Field = "noche" | "marca" | "lila" | "papel";

export const FIELD: Record<Field, { root: string; soft: string; bubble: string; a: string; b: string; track: string; dark: boolean }> = {
  noche: {
    root: "bg-noche text-papel",
    soft: "text-niebla",
    bubble: "bg-noche-2 border border-linea text-papel",
    a: "var(--color-marca)",
    b: "var(--color-lila)",
    track: "var(--color-noche-3)",
    dark: true,
  },
  marca: {
    root: "bg-marca text-noche sobre-claro",
    soft: "text-noche/80",
    bubble: "bg-noche text-papel",
    a: "var(--color-noche)",
    b: "rgba(18,12,46,0.38)",
    track: "rgba(18,12,46,0.14)",
    dark: false,
  },
  lila: {
    root: "bg-lila text-noche sobre-claro",
    soft: "text-noche/80",
    bubble: "bg-noche text-papel",
    a: "var(--color-noche)",
    b: "rgba(18,12,46,0.38)",
    track: "rgba(18,12,46,0.14)",
    dark: false,
  },
  papel: {
    root: "bg-papel text-noche sobre-claro",
    soft: "text-noche/75",
    bubble: "bg-noche text-papel",
    a: "var(--color-noche)",
    b: "#7b5ce0",
    track: "rgba(18,12,46,0.12)",
    dark: false,
  },
};

/* ------------------------------------------------------------------ texto */

/** Convierte **negritas** del diccionario en <strong>. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="font-extrabold">{part}</strong> : <span key={i}>{part}</span>))}
    </>
  );
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Número que sube una sola vez al aparecer. */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));
  const raf = useRef(0);
  useEffect(() => {
    if (prefersReducedMotion() || value <= 0) {
      setShown(value);
      return;
    }
    const t0 = performance.now();
    const dur = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return <>{format(shown)}</>;
}

/** Aviso corto dentro de la app. */
export function Notice({ tone, children, action }: { tone: "ok" | "info" | "error"; children: ReactNode; action?: ReactNode }) {
  const cls =
    tone === "ok" ? "border-verde/60 bg-verde/10" : tone === "error" ? "border-roja/70 bg-roja/10" : "border-linea bg-noche-2";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border-[1.5px] px-4 py-3 text-[15px] leading-snug text-papel ${cls}`}>
      <p>{children}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ tarjetas para compartir */

export interface CardSpec {
  field: Field;
  label: string;
  kicker: string;
  big: string;
  lines: string[];
  score: number | null;
  scoreLabel: string;
  initials: [string, string] | null;
  strip: { h: number[]; lead: number[] } | null;
  cta: string;
}

/** "El patrón" para tarjetas: 0 = primera persona, 1 = segunda, −1 = sin mensajes. Sin nombres. */
export function cardStrip(strip: PatternStrip, people: People): { h: number[]; lead: number[] } {
  return {
    h: strip.h.map((x) => Math.round(x * 100) / 100),
    lead: strip.lead.map((l) => (l === -1 ? -1 : people.group || l === people.a ? 0 : 1)),
  };
}

export interface SlideCtx {
  bundle: AnalysisBundle;
  strip: PatternStrip;
  people: People;
  dict: Dict;
  fmt: Formatter;
  locale: Locale;
  /** Reporte que se muestra (Pro si existe; si no, el gratis). Ya con nombres reales. */
  report: Report | null;
  pro: boolean;
  ai: "idle" | "loading" | "ready" | "failed" | "rate";
  /** Chat de ejemplo: sin IA y sin pago. */
  sample: boolean;
  /** Hay señales serias: sin arquetipo, sin calificación y sin tarjetas. */
  sober: boolean;
  label: string;
}
