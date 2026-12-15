// lib/chat/strip.ts
// "El patrón": la firma visual del chat. Hasta 52 barras (una por semana, o tramos iguales si el
// periodo es más largo): alto = cuánto se escribió, color = quién escribió más en ese tramo.
import type { StatsWindow } from "./stats";
import type { ParsedChat } from "./types";

const WEEK = 7 * 86_400_000;

export interface PatternStrip {
  /** Altura relativa 0–1 por barra. */
  h: number[];
  /** Índice de la persona que más escribió en ese tramo (−1 si no hubo mensajes). */
  lead: number[];
  /** Mensajes por barra (para tooltips y texto alternativo). */
  n: number[];
  /** Los dos participantes principales (para asignar colores). */
  pair: [number, number] | null;
  from: number;
  to: number;
}

export function buildStrip(chat: ParsedChat, win?: StatsWindow | null, maxBars = 52): PatternStrip {
  let from = Infinity;
  let to = -Infinity;
  const totals = new Array<number>(chat.participants.length).fill(0);
  for (let i = 0; i < chat.count; i++) {
    const t = chat.ts[i];
    if (win && (t < win.from || t >= win.to)) continue;
    if (t < from) from = t;
    if (t > to) to = t;
    totals[chat.author[i]]++;
  }
  if (!Number.isFinite(from)) return { h: [], lead: [], n: [], pair: null, from: 0, to: 0 };
  // El Wrapped del año dibuja el año completo aunque el chat haya empezado a medias.
  if (win) {
    from = win.from;
    to = Math.min(win.to - 1, Math.max(to, from + WEEK));
  }
  const span = Math.max(WEEK, to - from + 1);
  const bars = Math.max(8, Math.min(maxBars, Math.ceil(span / WEEK)));
  const size = span / bars;
  const P = chat.participants.length;
  const counts = new Uint32Array(bars * P);
  const n = new Array<number>(bars).fill(0);
  for (let i = 0; i < chat.count; i++) {
    const t = chat.ts[i];
    if (win && (t < win.from || t >= win.to)) continue;
    const b = Math.min(bars - 1, Math.floor((t - from) / size));
    counts[b * P + chat.author[i]]++;
    n[b]++;
  }
  let max = 1;
  for (const v of n) if (v > max) max = v;
  const h: number[] = [];
  const lead: number[] = [];
  for (let b = 0; b < bars; b++) {
    // curva suave: las semanas tranquilas siguen viéndose sin aplanar las diferencias
    h.push(n[b] === 0 ? 0 : Math.max(0.06, Math.pow(n[b] / max, 0.75)));
    let best = -1;
    let bestV = 0;
    for (let p = 0; p < P; p++) {
      const v = counts[b * P + p];
      if (v > bestV) {
        bestV = v;
        best = p;
      }
    }
    lead.push(best);
  }
  const order = totals.map((v, i) => [v, i] as const).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]);
  const pair: [number, number] | null = order.length >= 2 ? [order[0][1], order[1][1]] : null;
  return { h, lead, n, pair, from, to };
}
