// lib/chat/metrics.ts
// Índices derivados de las estadísticas: Pattern Score, inversión, interés, arquetipo y premios.
// Son fórmulas fijas y transparentes (se documentan en docs/metodologia.md), no opinión de la IA.
import type { ChatMode, ChatStats, Derived, GroupAward, Investment, PersonStats, ScoreBreakdown } from "./types";

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const ratio = (a: number, b: number) => (Math.max(a, b) === 0 ? 1 : Math.min(a, b) / Math.max(a, b));
const share = (a: number, b: number) => (a + b === 0 ? 0.5 : a / (a + b));

/** 1 = responde en ≤1 min; 0 = tarda ~10 h o más (escala logarítmica). */
function speedScore(sec: number | null): number | null {
  if (sec === null) return null;
  return clamp(1 - Math.log10(Math.max(sec, 60) / 60) / 2.78);
}

function weighted(parts: Array<[number | null, number]>): number {
  let sum = 0;
  let w = 0;
  for (const [v, weight] of parts) {
    if (v === null || Number.isNaN(v)) continue;
    sum += v * weight;
    w += weight;
  }
  return w === 0 ? 0.5 : sum / w;
}

/** Los dos participantes con más mensajes (en chats de dos son simplemente ellos). */
export function mainPair(stats: ChatStats): [PersonStats, PersonStats] | null {
  const active = stats.people.filter((p) => p.messages > 0).sort((a, b) => b.messages - a.messages);
  return active.length >= 2 ? [active[0], active[1]] : null;
}

function gini(values: number[]): number {
  const v = values.filter((x) => x > 0).sort((a, b) => a - b);
  const n = v.length;
  if (n < 2) return 0;
  let cum = 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    cum += (i + 1) * v[i];
    sum += v[i];
  }
  return (2 * cum) / (n * sum) - (n + 1) / n;
}

export function computeScore(stats: ChatStats, mode: ChatMode): ScoreBreakdown {
  const per1000 = (n: number) => (stats.total ? (n / stats.total) * 1000 : 0);
  const sum = (f: (p: PersonStats) => number) => stats.people.reduce((acc, p) => acc + f(p), 0);
  const isGroup = mode === "grupo" || stats.people.filter((p) => p.messages > 0).length > 2;
  const pair = mainPair(stats);

  let reciprocity: number;
  let attention: number;
  if (!isGroup && pair) {
    const [a, b] = pair;
    const replySym =
      a.replyMedianSec !== null && b.replyMedianSec !== null
        ? Math.sqrt(ratio(Math.max(30, a.replyMedianSec), Math.max(30, b.replyMedianSec)))
        : null;
    reciprocity = weighted([
      [ratio(a.messages, b.messages), 0.4],
      [stats.conversations >= 6 ? ratio(a.initiations, b.initiations) : null, 0.35],
      [replySym, 0.25],
    ]);
    const sa = speedScore(a.replyMedianSec);
    const sb = speedScore(b.replyMedianSec);
    const speed = sa !== null && sb !== null ? (sa + sb) / 2 : (sa ?? sb);
    const questionRate = clamp(sum((p) => p.questions) / Math.max(1, stats.total) / 0.18);
    const unansweredRate = sum((p) => p.unanswered) / Math.max(1, stats.conversations);
    attention = weighted([
      [speed, 0.6],
      [questionRate, 0.4],
    ]);
    attention = clamp(attention - 0.2 * clamp((unansweredRate - 0.2) / 0.3));
  } else {
    const counts = stats.people.map((p) => p.messages);
    reciprocity = clamp(1 - gini(counts));
    const initiators = stats.people.filter((p) => p.initiations > 0).length;
    const members = Math.max(1, stats.people.filter((p) => p.messages > 0).length);
    attention = weighted([
      [initiators / members, 0.5],
      [clamp(sum((p) => p.questions) / Math.max(1, stats.total) / 0.15), 0.5],
    ]);
  }

  const activeRatio = stats.spanDays ? stats.activeDays / stats.spanDays : 0;
  const silencesPer90 = stats.spanDays ? (stats.silences / stats.spanDays) * 90 : 0;
  const consistency = clamp(Math.pow(activeRatio, 0.6) - Math.min(0.25, silencesPer90 * 0.06));

  // El cariño cuenta cuando es mutuo: en chats de dos se mide por quien menos lo expresa.
  const affection =
    !isGroup && pair
      ? clamp(per1000(2 * Math.min(pair[0].love + pair[0].miss, pair[1].love + pair[1].miss)) / 12)
      : clamp(per1000(sum((p) => p.love + p.miss)) / 12);
  const laughs = clamp(stats.laughShare / 0.18);
  const emojis = clamp(sum((p) => p.emojis) / Math.max(1, stats.total) / 0.35);
  const greetings = clamp(per1000(sum((p) => p.goodMorning + p.goodNight)) / 15);
  const romantic = mode === "pareja" || mode === "ex" || mode === "crush";
  const warmth = romantic
    ? 0.35 * affection + 0.3 * laughs + 0.2 * emojis + 0.15 * greetings
    : 0.1 * affection + 0.5 * laughs + 0.3 * emojis + 0.1 * greetings;

  const momentum = stats.trend ? clamp(0.65 + stats.trend.change * 0.5, 0.1, 1) : 0.6;

  const value = 0.35 * reciprocity + 0.15 * consistency + 0.2 * warmth + 0.2 * attention + 0.1 * momentum;
  const pct = (x: number) => Math.round(clamp(x) * 100);
  return {
    value: Math.round(clamp(value, 0.05, 0.99) * 100),
    parts: {
      reciprocity: pct(reciprocity),
      consistency: pct(consistency),
      warmth: pct(warmth),
      attention: pct(attention),
      momentum: pct(momentum),
    },
  };
}

export function computeInvestment(stats: ChatStats): Investment | null {
  const pair = mainPair(stats);
  if (!pair || stats.people.filter((p) => p.messages > 0).length !== 2) return null;
  const [a, b] = pair;
  const factors: Investment["factors"] = [];
  const parts: Array<[number | null, number]> = [];
  const push = (key: Investment["factors"][number]["key"], value: number | null, weight: number) => {
    parts.push([value, weight]);
    if (value !== null) {
      const row = new Array<number>(stats.people.length).fill(0);
      row[a.index] = Math.round(value * 100);
      row[b.index] = 100 - Math.round(value * 100);
      factors.push({ key, byPerson: row });
    }
  };

  push("initiations", stats.conversations >= 6 ? share(a.initiations, b.initiations) : null, 0.28);
  const speed =
    a.replyMedianSec !== null && b.replyMedianSec !== null
      ? share(1 / Math.max(30, a.replyMedianSec), 1 / Math.max(30, b.replyMedianSec))
      : null;
  push("speed", speed, 0.22);
  push("volume", share(a.words, b.words), 0.15);
  push("questions", a.questions + b.questions >= 10 ? share(a.questions, b.questions) : null, 0.12);
  const affA = a.love + a.miss + a.goodMorning + a.goodNight;
  const affB = b.love + b.miss + b.goodMorning + b.goodNight;
  push("affection", affA + affB >= 6 ? share(affA, affB) : null, 0.13);
  push("persistence", a.doubleTexts + b.doubleTexts >= 6 ? share(a.doubleTexts, b.doubleTexts) : null, 0.1);

  const x = weighted(parts);
  const byPerson = new Array<number>(stats.people.length).fill(0);
  byPerson[a.index] = Math.round(x * 100);
  byPerson[b.index] = 100 - byPerson[a.index];
  const leader = byPerson[a.index] >= byPerson[b.index] ? a.index : b.index;
  return { byPerson, leader, gap: Math.abs(byPerson[a.index] - byPerson[b.index]), factors };
}

/** Señales de interés de una persona en el chat (modo crush). No mide sentimientos, mide conducta. */
export function computeInterest(stats: ChatStats, of: number): Derived["interest"] {
  const pair = mainPair(stats);
  if (!pair) return null;
  const me = stats.people[of];
  const other = pair[0].index === of ? pair[1] : pair[0];
  if (!me || me.messages === 0) return null;
  const init = stats.conversations >= 6 ? clamp(share(me.initiations, other.initiations) * 2) : null;
  const speed = speedScore(me.replyMedianSec);
  const questions = clamp(me.questions / Math.max(1, me.messages) / 0.2);
  const length = clamp(me.avgWords / Math.max(1, other.avgWords) / 1.2);
  const warm = clamp((me.emojis + me.laughs * 2 + (me.love + me.miss) * 6) / Math.max(1, me.messages) / 0.6);
  const value = Math.round(
    weighted([
      [init, 0.25],
      [speed, 0.25],
      [questions, 0.2],
      [length, 0.15],
      [warm, 0.15],
    ]) * 100
  );
  return { of, value, level: value >= 67 ? "alto" : value >= 45 ? "mixto" : "bajo" };
}

export const ARCHETYPE_IDS = [
  "intensos",
  "persigue",
  "equipo",
  "buhos",
  "montana",
  "enfriando",
  "chispa",
  "comediantes",
  "melosos",
  "monologo",
  "logistica",
  "destiempo",
  "constantes",
  "ritmo",
  // grupos
  "nunca-duerme",
  "tres-gatos",
  "fantasma",
  "familia-unida",
] as const;
export type ArchetypeId = (typeof ARCHETYPE_IDS)[number];

/** Elige el arquetipo con reglas fijas: cada una da un puntaje 0–1 y gana la más alta. */
export function pickArchetype(stats: ChatStats, mode: ChatMode): ArchetypeId {
  const active = stats.people.filter((p) => p.messages > 0);
  if (mode === "grupo" || active.length > 2) {
    const counts = active.map((p) => p.messages).sort((a, b) => b - a);
    const top3 = counts.slice(0, 3).reduce((a, b) => a + b, 0) / Math.max(1, stats.total);
    const activeRatio = stats.spanDays ? stats.activeDays / stats.spanDays : 0;
    const scores: Array<[ArchetypeId, number]> = [
      ["nunca-duerme", clamp(stats.nightShare / 0.22) * 0.6 + clamp(stats.perActiveDay / 150) * 0.4],
      ["tres-gatos", active.length >= 5 ? clamp((top3 - 0.6) / 0.3) : 0],
      ["fantasma", clamp((0.35 - activeRatio) / 0.3)],
      ["familia-unida", clamp(activeRatio / 0.8) * 0.5 + clamp(1 - gini(counts)) * 0.5],
    ];
    scores.sort((a, b) => b[1] - a[1]);
    return scores[0][1] >= 0.45 ? scores[0][0] : "familia-unida";
  }

  const pair = mainPair(stats);
  if (!pair) return "ritmo";
  const [a, b] = pair;
  const per1000 = (n: number) => (stats.total ? (n / stats.total) * 1000 : 0);
  const activeRatio = stats.spanDays ? stats.activeDays / stats.spanDays : 0;
  const msgShare = Math.max(a.messages, b.messages) / Math.max(1, a.messages + b.messages);
  const initShare = Math.max(a.initiations, b.initiations) / Math.max(1, a.initiations + b.initiations);
  const wordShare = Math.max(a.words, b.words) / Math.max(1, a.words + b.words);
  const ra = a.replyMedianSec;
  const rb = b.replyMedianSec;
  const bothFast = ra !== null && rb !== null ? clamp(1 - Math.max(ra, rb) / 600) : 0;
  const bothSlow = ra !== null && rb !== null ? clamp(Math.min(ra, rb) / 2700) : 0;
  const replyAsym = ra !== null && rb !== null ? Math.max(ra, rb) / Math.max(30, Math.min(ra, rb)) : 1;
  const affection = per1000(a.love + a.miss + b.love + b.miss);
  const avgWords = (a.avgWords + b.avgWords) / 2;
  const emojiRate = (a.emojis + b.emojis) / Math.max(1, stats.total);
  const change = stats.trend ? stats.trend.change : 0;
  const streak = stats.longestStreak ? stats.longestStreak.days : 0;
  const silencesPer90 = stats.spanDays ? (stats.silences / stats.spanDays) * 90 : 0;

  // "Equipo sólido" no es solo balance: pide algo de calidez (si no, es pura logística).
  const warmthSignal = clamp(stats.laughShare / 0.08) * 0.5 + clamp(affection / 4) * 0.5;

  // Nivel 1 — dinámicas entre las dos personas: si una es clara, define al chat.
  const dynamics: Array<[ArchetypeId, number]> = [
    [
      "persigue",
      stats.conversations >= 8
        ? clamp((initShare - 0.6) / 0.25) * 0.55 + clamp((replyAsym - 1.5) / 4) * 0.25 + clamp((msgShare - 0.52) / 0.15) * 0.2
        : 0,
    ],
    ["enfriando", stats.trend && stats.spanDays >= 60 ? clamp((-change - 0.35) / 0.45) : 0],
    ["montana", stats.spanDays >= 60 ? clamp((stats.volatility - 0.9) / 0.9) * 0.55 + clamp(silencesPer90 / 4) * 0.45 : 0],
    ["monologo", clamp((wordShare - 0.62) / 0.2) * 0.7 + clamp((msgShare - 0.55) / 0.2) * 0.3],
  ];
  let top: [ArchetypeId, number] = ["ritmo", 0];
  for (const d of dynamics) if (d[1] > top[1]) top = d;
  if (top[1] >= 0.55) return top[0];

  // Nivel 2 — la "vibra" del chat.
  const vibes: Array<[ArchetypeId, number]> = [
    ["intensos", clamp(stats.perActiveDay / 120) * 0.45 + bothFast * 0.3 + clamp(activeRatio / 0.85) * 0.25],
    ["buhos", clamp((stats.nightShare - 0.12) / 0.2)],
    ["chispa", stats.spanDays < 100 ? 0.55 + clamp(change / 0.8) * 0.25 + clamp(stats.perActiveDay / 80) * 0.2 : 0],
    ["comediantes", clamp((stats.laughShare - 0.14) / 0.14)],
    ["melosos", clamp((affection - 10) / 25) * 0.7 + clamp(emojiRate / 0.5) * 0.3],
    [
      "logistica",
      clamp(1 - avgWords / 6) * 0.4 + clamp(1 - stats.laughShare / 0.05) * 0.25 + clamp(1 - affection / 2) * 0.2 + clamp(1 - emojiRate / 0.08) * 0.15,
    ],
    ["destiempo", bothSlow * 0.7 + clamp(activeRatio / 0.6) * 0.3],
    ["constantes", clamp((streak - 45) / 120) * 0.6 + clamp((activeRatio - 0.75) / 0.25) * 0.4],
    [
      "equipo",
      stats.spanDays >= 120
        ? (clamp(1 - (msgShare - 0.5) / 0.12) * 0.35 + clamp(1 - (initShare - 0.5) / 0.2) * 0.3 + clamp(activeRatio / 0.7) * 0.25 + clamp(1 - silencesPer90 / 3) * 0.1) *
          (0.5 + 0.5 * warmthSignal)
        : 0,
    ],
  ];
  // ante empates gana el primero de la lista
  let best: [ArchetypeId, number] = ["ritmo", 0.5];
  for (const v of vibes) if (v[1] > best[1]) best = v;
  return best[0];
}

export function computeAwards(stats: ChatStats): GroupAward[] {
  const members = stats.people.filter((p) => p.messages > 0);
  if (members.length < 3) return [];
  const awards: GroupAward[] = [];
  const best = (id: GroupAward["id"], value: (p: PersonStats) => number, min: number, eligible: (p: PersonStats) => boolean = () => true) => {
    let top: PersonStats | null = null;
    let topV = -Infinity;
    for (const p of members) {
      if (!eligible(p)) continue;
      const v = value(p);
      if (v > topV) {
        topV = v;
        top = p;
      }
    }
    if (top && topV >= min) awards.push({ id, person: top.index, value: Math.round(topV * 1000) / 1000 });
  };
  const enough = (p: PersonStats) => p.messages >= 30;
  const avg = stats.total / members.length;

  best("motor", (p) => p.messages, 1);
  const ghost = [...members].sort((a, b) => a.messages - b.messages)[0];
  if (ghost && ghost.messages < avg * 0.4) awards.push({ id: "fantasma", person: ghost.index, value: ghost.messages });
  best("revive", (p) => p.initiations, 3);
  best("buho", (p) => p.night / p.messages, 0.08, (p) => p.night >= 15);
  best("madrugador", (p) => (p.hours[5] + p.hours[6] + p.hours[7]) / p.messages, 0.08, enough);
  best("audios", (p) => p.audios, 5);
  best("stickers", (p) => p.stickers, 5);
  best("risas", (p) => p.laughs / p.messages, 0.1, enough);
  best("pregunton", (p) => p.questions / p.messages, 0.12, enough);
  best("poeta", (p) => p.avgWords, 8, enough);
  best("borrador", (p) => p.deleted, 3);
  best("links", (p) => p.links, 5);
  return awards;
}

export function computeDerived(stats: ChatStats, mode: ChatMode, self: number | null): Derived {
  const pair = mainPair(stats);
  let interest: Derived["interest"] = null;
  if (mode === "crush" && pair) {
    const target = self === null ? null : pair[0].index === self ? pair[1].index : pair[0].index;
    if (target !== null) interest = computeInterest(stats, target);
  }
  return {
    archetype: pickArchetype(stats, mode),
    score: computeScore(stats, mode),
    investment: computeInvestment(stats),
    interest,
    awards: computeAwards(stats),
  };
}
