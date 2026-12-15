// lib/chat/types.ts
// Tipos del motor de análisis. Todo esto corre en el navegador del usuario.

/** 0 texto · 1 multimedia · 2 mensaje eliminado · 3 llamada/otro */
export type MsgKind = 0 | 1 | 2 | 3;

export const KIND_TEXT = 0 as const;
export const KIND_MEDIA = 1 as const;
export const KIND_DELETED = 2 as const;
export const KIND_OTHER = 3 as const;

/** 0 desconocido · 1 imagen · 2 video · 3 audio · 4 sticker · 5 gif · 6 documento · 7 contacto/ubicación */
export type MediaType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type DateOrder = "DMY" | "MDY" | "YMD";

/** Chat parseado en columnas (más ligero que un objeto por mensaje en chats enormes). */
export interface ParsedChat {
  /** Nombres reales tal como vienen en el archivo. Nunca salen del dispositivo. */
  participants: string[];
  /** Hora local del mensaje guardada como si fuera UTC (ms). Usar siempre getUTC*. */
  ts: Float64Array;
  author: Uint16Array;
  kind: Uint8Array;
  media: Uint8Array;
  /** 1 si el mensaje trae la marca de "editado". */
  edited: Uint8Array;
  text: string[];
  count: number;
  format: {
    platform: "ios" | "android" | "unknown";
    dateOrder: DateOrder;
    clock: "12h" | "24h";
    /** true si los timestamps traen segundos (iOS). */
    seconds: boolean;
  };
  systemLines: number;
  skippedLines: number;
}

export class ChatParseError extends Error {
  code: "empty" | "not_whatsapp" | "too_few_messages" | "one_person";
  constructor(code: ChatParseError["code"], message: string) {
    super(message);
    this.code = code;
  }
}

export interface PersonStats {
  index: number;
  messages: number;
  words: number;
  chars: number;
  avgWords: number;
  media: number;
  images: number;
  videos: number;
  audios: number;
  stickers: number;
  gifs: number;
  docs: number;
  deleted: number;
  edited: number;
  links: number;
  emojis: number;
  topEmojis: Array<[string, number]>;
  questions: number;
  laughs: number;
  love: number;
  miss: number;
  sorry: number;
  thanks: number;
  goodMorning: number;
  goodNight: number;
  /** Conversaciones que inició (primer mensaje tras un silencio largo). */
  initiations: number;
  /** Conversaciones en las que escribió el último mensaje. */
  lastWord: number;
  /** Conversaciones que terminaron con una pregunta suya sin respuesta. */
  unanswered: number;
  /** Veces que insistió: mensaje nuevo sin que le contestaran el anterior tras 20+ min. */
  doubleTexts: number;
  /** Tiempo de respuesta (seg): mediana y percentil 90. null si no hay suficientes datos. */
  replyMedianSec: number | null;
  replyP90Sec: number | null;
  replies: number;
  /** Proporción de respuestas en 5 minutos o menos (0–1). */
  fastReplyShare: number | null;
  /** Mensajes entre 00:00 y 04:59. */
  night: number;
  longestMessageWords: number;
  hours: number[];
  topWords: Array<[string, number]>;
  /** Palabra que usa mucho más que el resto. */
  signatureWord: string | null;
}

export interface MonthBucket {
  /** "2026-03" */
  ym: string;
  total: number;
  byPerson: number[];
}

export interface ChatStats {
  scope: "all" | "year";
  year: number | null;
  total: number;
  totalWords: number;
  /** ms (hora local como UTC) */
  first: number;
  last: number;
  spanDays: number;
  activeDays: number;
  perActiveDay: number;
  people: PersonStats[];
  hours: number[];
  weekdays: number[];
  months: MonthBucket[];
  peakDay: { date: string; count: number } | null;
  peakHour: number;
  peakWeekday: number;
  longestStreak: { days: number; from: string; to: string } | null;
  longestSilence: { days: number; from: string; to: string; brokenBy: number } | null;
  /** Silencios de 3 días o más. */
  silences: number;
  conversations: number;
  topEmojis: Array<[string, number]>;
  topWords: Array<[string, number]>;
  nightShare: number;
  laughShare: number;
  /** Primer "te amo / te quiero" del periodo. */
  firstLove: { by: number; ts: number } | null;
  /** Cambio de ritmo: mensajes por día del último tercio vs el primero (−1 a +∞). */
  trend: { firstPerDay: number; lastPerDay: number; change: number } | null;
  /** Variación semanal del volumen (coeficiente de variación). */
  volatility: number;
}

export type ChatMode = "pareja" | "ex" | "crush" | "amistad" | "grupo";
export type Locale = "es" | "en" | "pt";

export interface ScoreBreakdown {
  /** 0–100 */
  value: number;
  parts: {
    reciprocity: number;
    consistency: number;
    warmth: number;
    attention: number;
    momentum: number;
  };
}

export interface Investment {
  /** Índice por persona 0–100 (suman 100 en chats de dos). */
  byPerson: number[];
  /** Persona más invertida y por cuánto (puntos de diferencia). */
  leader: number;
  gap: number;
  factors: Array<{ key: "initiations" | "speed" | "volume" | "questions" | "affection" | "persistence"; byPerson: number[] }>;
}

export interface GroupAward {
  id:
    | "motor"
    | "fantasma"
    | "buho"
    | "madrugador"
    | "audios"
    | "stickers"
    | "risas"
    | "pregunton"
    | "poeta"
    | "revive"
    | "borrador"
    | "links";
  person: number;
  value: number;
}

export interface Derived {
  archetype: string;
  score: ScoreBreakdown;
  investment: Investment | null;
  /** Solo modo crush: interés estimado de la otra persona (0–100). */
  interest: { of: number; value: number; level: "alto" | "mixto" | "bajo" } | null;
  awards: GroupAward[];
}

export interface SafetyHeuristic {
  /** 0 nada · 1 hay frases que conviene revisar con cuidado · 2 señales fuertes y repetidas */
  level: 0 | 1 | 2;
  violence: number;
  selfHarm: number;
  control: number;
}

/** Momentos reales del chat para mostrar SOLO en el dispositivo. */
export interface Moments {
  firstMessage: { by: number; ts: number; text: string } | null;
  longestMessage: { by: number; ts: number; words: number } | null;
}

export interface AnalysisBundle {
  id: string;
  createdAt: number;
  mode: ChatMode;
  participants: string[];
  /** Estadísticas del alcance principal (año en curso si hay datos suficientes; si no, todo). */
  stats: ChatStats;
  /** Estadísticas de todo el historial. */
  statsAll: ChatStats;
  derived: Derived;
  safety: SafetyHeuristic;
  moments: Moments;
  format: ParsedChat["format"];
}
