// lib/report/types.ts — contrato del reporte que el servidor devuelve al navegador.
export type PatternCategory = "emocion" | "dinamica" | "fortaleza" | "riesgo";

export interface ReportPattern {
  title: string;
  category: PatternCategory;
  /** De quién es el patrón: letra de alias ("A", "B"…), "ambos" o "grupo". */
  about: string;
  body: string | null;
  /** Cita textual verificada contra la muestra (o null). */
  evidence: string | null;
  locked: boolean;
}

export type SlideLineKey =
  | "intro"
  | "balance"
  | "hours"
  | "affection"
  | "streak"
  | "emoji"
  | "initiative"
  | "response"
  | "ghost"
  | "investment"
  | "evolution";

export const FREE_LINE_KEYS: SlideLineKey[] = ["intro", "balance", "hours", "affection", "streak", "emoji"];
export const PRO_LINE_KEYS: SlideLineKey[] = ["initiative", "response", "ghost", "investment", "evolution"];

export interface Report {
  v: 2;
  tier: "demo" | "full";
  /** 0 nada · 1 conviene mostrar recursos · 2 tono sobrio, sin arquetipo ni tarjetas */
  safety: 0 | 1 | 2;
  relationship: string;
  headline: string;
  archetypeLine: string;
  scoreAdjust: number;
  lines: Partial<Record<SlideLineKey, string>>;
  patterns: ReportPattern[];
  summary: string[];
  strengths: string[];
  watch: string[];
  advice: string[];
  verdict: string | null;
  coverage: number;
  generatedAt: number;
}

export interface Entitlement {
  plan: "pro" | "coach" | "pack3";
  analysesAllowed: number;
  analysesUsed: number;
  questionsLeft: number;
  coachUntil: number | null;
}

export interface AnalyzeResponse {
  ok: true;
  report: Report;
  entitlement?: Entitlement;
}

export interface ApiError {
  error: string;
  code?: string;
  reason?: string;
}
