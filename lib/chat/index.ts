// lib/chat/index.ts
// Punto de entrada del motor: texto del export → estadísticas, índices y la muestra anonimizada para la IA.
import { aliasLabel, aliasLetter } from "./anonymize";
import { computeDerived } from "./metrics";
import { parseChat } from "./parser";
import { buildSample, type SampleResult } from "./sample";
import { scanSafety } from "./safety";
import { computeMoments, computeStats, yearWindow, type StatsWindow } from "./stats";
import type { AnalysisBundle, ChatMode, ChatStats, Derived, Locale, ParsedChat, SafetyHeuristic } from "./types";

export * from "./types";
export { parseChat } from "./parser";
export { computeStats, computeMoments, yearWindow, dayString } from "./stats";
export { computeDerived, computeScore, computeInvestment, computeInterest, pickArchetype, computeAwards, mainPair, ARCHETYPE_IDS } from "./metrics";
export { buildSample, retrieveForQuestion, HEAD_CHARS } from "./sample";
export { scanSafety } from "./safety";
export { buildStrip, type PatternStrip } from "./strip";
export { aliasLabel, aliasLetter, buildScrubber, deanonymize, displayName, initial } from "./anonymize";

export const DEMO_SAMPLE_BUDGET = 22_000;
export const FULL_SAMPLE_BUDGET = 140_000;
export const QUESTION_SAMPLE_BUDGET = 90_000;
export const QUESTION_RETRIEVAL_BUDGET = 14_000;

export interface EngineResult {
  chat: ParsedChat;
  win: StatsWindow | null;
  bundle: AnalysisBundle;
}

function newId(): string {
  const rand = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
  return `${Date.now().toString(36)}-${rand()}${rand()}`;
}

/** ¿Qué modo sugerimos según quién participa? */
export function suggestMode(chat: ParsedChat): ChatMode | null {
  return chat.participants.length > 2 ? "grupo" : null;
}

export function analyzeChat(
  text: string,
  opts: { mode?: ChatMode; self?: number | null; now?: number } = {}
): EngineResult {
  const chat = parseChat(text);
  const now = new Date(opts.now ?? Date.now());
  // En enero todavía se muestra el Wrapped del año que acaba de terminar.
  const wrappedYear = now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
  const win = yearWindow(chat, wrappedYear);
  const statsAll = computeStats(chat);
  const stats = win ? computeStats(chat, win) : statsAll;
  const mode: ChatMode = chat.participants.length > 2 ? "grupo" : opts.mode && opts.mode !== "grupo" ? opts.mode : "pareja";
  const derived = computeDerived(stats, mode, opts.self ?? null);
  return {
    chat,
    win,
    bundle: {
      id: newId(),
      createdAt: Date.now(),
      mode,
      participants: chat.participants,
      stats,
      statsAll,
      derived,
      safety: scanSafety(chat),
      moments: computeMoments(chat),
      format: chat.format,
    },
  };
}

/** Recalcula lo que depende del modo o de "quién soy yo" sin volver a leer el archivo. */
export function rederive(result: EngineResult, mode: ChatMode, self: number | null): AnalysisBundle {
  const finalMode: ChatMode = result.chat.participants.length > 2 ? "grupo" : mode === "grupo" ? "pareja" : mode;
  return { ...result.bundle, mode: finalMode, derived: computeDerived(result.bundle.stats, finalMode, self) };
}

/* ------------------------------------------------------------------ */
/* Resumen compacto de estadísticas que viaja al servidor (sin nombres) */
/* ------------------------------------------------------------------ */

export interface StatsDigest {
  scope: "all" | "year";
  year: number | null;
  total: number;
  totalAllTime: number;
  firstDate: string;
  lastDate: string;
  firstDateAllTime: string;
  spanDays: number;
  activeDays: number;
  perActiveDay: number;
  conversations: number;
  peakHour: number;
  peakWeekday: number;
  peakDay: { date: string; count: number } | null;
  longestStreakDays: number;
  longestSilence: { days: number; from: string; to: string; brokenBy: string } | null;
  silences: number;
  nightShare: number;
  laughShare: number;
  trend: ChatStats["trend"];
  topEmojis: Array<[string, number]>;
  topWords: Array<[string, number]>;
  firstLove: { by: string; date: string } | null;
  people: Array<{
    alias: string;
    messages: number;
    share: number;
    words: number;
    avgWords: number;
    initiations: number;
    replyMedianSec: number | null;
    fastReplyShare: number | null;
    doubleTexts: number;
    unanswered: number;
    lastWord: number;
    questions: number;
    laughs: number;
    love: number;
    miss: number;
    sorry: number;
    thanks: number;
    goodMorning: number;
    goodNight: number;
    emojis: number;
    topEmojis: Array<[string, number]>;
    media: number;
    audios: number;
    stickers: number;
    deleted: number;
    night: number;
    signatureWord: string | null;
  }>;
  derived: {
    archetype: string;
    score: Derived["score"];
    investment: { byAlias: Record<string, number>; leader: string; gap: number } | null;
    interest: { of: string; value: number; level: string } | null;
    awards: Array<{ id: string; alias: string; value: number }>;
  };
  safetyHints: SafetyHeuristic;
}

const iso = (ms: number) => (ms ? new Date(ms).toISOString().slice(0, 10) : "");

export function buildDigest(bundle: AnalysisBundle): StatsDigest {
  const s = bundle.stats;
  const people = s.people
    .filter((p) => p.messages > 0)
    .sort((a, b) => b.messages - a.messages)
    .slice(0, 12);
  const inv = bundle.derived.investment;
  return {
    scope: s.scope,
    year: s.year,
    total: s.total,
    totalAllTime: bundle.statsAll.total,
    firstDate: iso(s.first),
    lastDate: iso(s.last),
    firstDateAllTime: iso(bundle.statsAll.first),
    spanDays: s.spanDays,
    activeDays: s.activeDays,
    perActiveDay: s.perActiveDay,
    conversations: s.conversations,
    peakHour: s.peakHour,
    peakWeekday: s.peakWeekday,
    peakDay: s.peakDay,
    longestStreakDays: s.longestStreak?.days ?? 0,
    longestSilence: s.longestSilence
      ? { days: s.longestSilence.days, from: s.longestSilence.from, to: s.longestSilence.to, brokenBy: aliasLabel(s.longestSilence.brokenBy) }
      : null,
    silences: s.silences,
    nightShare: s.nightShare,
    laughShare: s.laughShare,
    trend: s.trend,
    topEmojis: s.topEmojis.slice(0, 6),
    // Las palabras más usadas no viajan: pueden contener apodos o nombres de terceros.
    topWords: [],
    firstLove: s.firstLove ? { by: aliasLabel(s.firstLove.by), date: iso(s.firstLove.ts) } : null,
    people: people.map((p) => ({
      alias: aliasLabel(p.index),
      messages: p.messages,
      share: Math.round((p.messages / Math.max(1, s.total)) * 1000) / 1000,
      words: p.words,
      avgWords: p.avgWords,
      initiations: p.initiations,
      replyMedianSec: p.replyMedianSec,
      fastReplyShare: p.fastReplyShare,
      doubleTexts: p.doubleTexts,
      unanswered: p.unanswered,
      lastWord: p.lastWord,
      questions: p.questions,
      laughs: p.laughs,
      love: p.love,
      miss: p.miss,
      sorry: p.sorry,
      thanks: p.thanks,
      goodMorning: p.goodMorning,
      goodNight: p.goodNight,
      emojis: p.emojis,
      topEmojis: p.topEmojis.slice(0, 3),
      media: p.media,
      audios: p.audios,
      stickers: p.stickers,
      deleted: p.deleted,
      night: p.night,
      signatureWord: null,
    })),
    derived: {
      archetype: bundle.derived.archetype,
      score: bundle.derived.score,
      investment: inv
        ? {
            byAlias: Object.fromEntries(inv.byPerson.map((v, i) => [aliasLabel(i), v]).filter((_, i) => s.people[i]?.messages > 0)),
            leader: aliasLabel(inv.leader),
            gap: inv.gap,
          }
        : null,
      interest: bundle.derived.interest
        ? { of: aliasLabel(bundle.derived.interest.of), value: bundle.derived.interest.value, level: bundle.derived.interest.level }
        : null,
      awards: bundle.derived.awards.map((a) => ({ id: a.id, alias: aliasLabel(a.person), value: a.value })),
    },
    safetyHints: bundle.safety,
  };
}

/** Lo que el navegador manda al servidor. No contiene nombres reales. */
export interface AnalysisPayload {
  v: 2;
  tier: "demo" | "full";
  mode: ChatMode;
  locale: Locale;
  /** Alias de quien pide el análisis ("A", "B"…) o null si prefirió no decir. */
  self: string | null;
  digest: StatsDigest;
  sample: string;
  coverage: number;
}

export function buildPayload(
  result: EngineResult,
  bundle: AnalysisBundle,
  opts: { tier: "demo" | "full"; locale: Locale; self: number | null }
): AnalysisPayload & { sampleInfo: SampleResult } {
  const sample = buildSample(result.chat, {
    budget: opts.tier === "full" ? FULL_SAMPLE_BUDGET : DEMO_SAMPLE_BUDGET,
    win: result.win,
  });
  return {
    v: 2,
    tier: opts.tier,
    mode: bundle.mode,
    locale: opts.locale,
    self: opts.self === null ? null : aliasLetter(opts.self),
    digest: buildDigest(bundle),
    sample: sample.text,
    coverage: Math.round(sample.coverage * 1000) / 1000,
    sampleInfo: sample,
  };
}
