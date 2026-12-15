// lib/chat/sample.ts
// Arma la muestra del chat que lee la IA: anonimizada y repartida por todo el historial
// (inicio, momentos intensos, lo más reciente y puntos intermedios) en vez de solo "lo último".
import { aliasLetter, buildScrubber } from "./anonymize";
import { RE_CONTROL, RE_LOVE, RE_MISS, RE_SELF_HARM, RE_SORRY, RE_TENSION, RE_VIOLENCE } from "./lexicon";
import type { StatsWindow } from "./stats";
import { KIND_DELETED, KIND_MEDIA, KIND_OTHER, type ParsedChat } from "./types";

const DAY = 86_400_000;
const BURST_GAP_MS = 90 * 60_000;
/** Tamaño de la cabecera fija con la que el servidor identifica el chat. */
export const HEAD_CHARS = 1500;
const PER_MESSAGE_MAX = 300;

const RE_HEAT_HINT =
  /pele|enoj|molest|hart|ya no|termin|d[eé]ja|no me hables|siempre|nunca me|celos|ment|ignor|importo|cansad|necesitamos|upset|angry|break|brig|te\s|love|miss|perd|sient|disc|sorry|matar|peg|golpe|miedo|morir|suicid|proh|ubicaci|contrase/i;

const MEDIA_LABEL = ["[multimedia]", "[foto]", "[video]", "[audio]", "[sticker]", "[gif]", "[archivo]", "[contacto/ubicación]"];
const WEEKDAY = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export interface SampleResult {
  text: string;
  /** Mensajes incluidos en la muestra. */
  messages: number;
  /** Proporción del periodo analizado que alcanzó a leer la IA (0–1). */
  coverage: number;
}

export interface SampleOptions {
  /** Presupuesto aproximado en caracteres. */
  budget: number;
  /** Tope por conversación incluida. */
  burstMax?: number;
  /** Si hay ventana (Wrapped del año), la muestra se concentra ahí. */
  win?: StatsWindow | null;
}

interface Burst {
  start: number;
  end: number; // exclusivo
  size: number;
  heat: number;
  month: number;
}

function two(n: number): string {
  return n < 10 ? "0" + n : String(n);
}

export function buildSample(chat: ParsedChat, opts: SampleOptions): SampleResult {
  const { ts, author, kind, media, text, count } = chat;
  const scrubber = buildScrubber(chat.participants);
  const burstMax = opts.burstMax ?? Math.max(1800, Math.round(opts.budget * 0.08));

  const renderLine = (i: number): string => {
    const t = ts[i];
    const ms = ((t % DAY) + DAY) % DAY;
    const hm = two(Math.floor(ms / 3_600_000)) + ":" + two(Math.floor((ms % 3_600_000) / 60_000));
    let body: string;
    const k = kind[i];
    if (k === KIND_DELETED) body = "[mensaje eliminado]";
    else if (k === KIND_OTHER) body = "[llamada]";
    else {
      const raw = text[i];
      const clipped = raw.length > PER_MESSAGE_MAX ? raw.slice(0, PER_MESSAGE_MAX) + "…" : raw;
      const scrubbed = clipped.length ? scrubber.scrub(clipped.replace(/\n+/g, " / ")) : "";
      body = k === KIND_MEDIA ? (scrubbed ? `${MEDIA_LABEL[media[i]] ?? MEDIA_LABEL[0]} ${scrubbed}` : MEDIA_LABEL[media[i]] ?? MEDIA_LABEL[0]) : scrubbed;
    }
    return `${hm} ${aliasLetter(author[i])}: ${body}`;
  };
  const lineCost = (i: number) => Math.min(text[i].length, PER_MESSAGE_MAX) + 12;

  // --- cabecera fija: los primeros mensajes del chat (identifica el chat entre demo, Pro y preguntas)
  let headEnd = 0;
  let headSize = 0;
  // Se mide con el texto ya armado (más un margen): así los primeros 1,500 caracteres de la muestra,
  // que son la huella de la compra, dependen solo del inicio del chat y no del periodo que se analiza.
  while (headEnd < count && headSize < HEAD_CHARS + 500) {
    headSize += renderLine(headEnd).length + 1;
    headEnd++;
  }

  // --- conversaciones (ráfagas) del resto
  const bursts: Burst[] = [];
  let bStart = headEnd;
  let size = 0;
  let heat = 0;
  const closeBurst = (endExclusive: number) => {
    if (endExclusive > bStart) {
      const d = new Date(ts[bStart]);
      bursts.push({ start: bStart, end: endExclusive, size, heat, month: d.getUTCFullYear() * 12 + d.getUTCMonth() });
    }
  };
  for (let i = headEnd; i < count; i++) {
    if (i > bStart && ts[i] - ts[i - 1] >= BURST_GAP_MS) {
      closeBurst(i);
      bStart = i;
      size = 0;
      heat = 0;
    }
    size += lineCost(i);
    const s = text[i];
    if (s.length > 6 && RE_HEAT_HINT.test(s)) {
      if (RE_TENSION.test(s)) heat += 3;
      if (RE_LOVE.test(s) || RE_MISS.test(s)) heat += 2;
      if (RE_SORRY.test(s)) heat += 2;
      if (RE_VIOLENCE.test(s) || RE_SELF_HARM.test(s) || RE_CONTROL.test(s)) heat += 6;
    }
    if (s.length > 240) heat += 1.5;
  }
  closeBurst(count);

  const inWindow = (b: Burst) => !opts.win || (ts[b.end - 1] >= opts.win.from && ts[b.start] < opts.win.to);
  const candidates = bursts.map((b, idx) => ({ b, idx })).filter((x) => inWindow(x.b));

  const chosen = new Set<number>();
  let used = headSize;
  const cost = (b: Burst) => Math.min(b.size, burstMax) + 24;
  const take = (list: Array<{ b: Burst; idx: number }>, cap: number, perMonth = Infinity) => {
    let spent = 0;
    const monthCount = new Map<number, number>();
    for (const { b, idx } of list) {
      if (chosen.has(idx)) continue;
      const c = cost(b);
      if (spent + c > cap || used + c > opts.budget) continue;
      const mc = monthCount.get(b.month) ?? 0;
      if (mc >= perMonth) continue;
      monthCount.set(b.month, mc + 1);
      chosen.add(idx);
      spent += c;
      used += c;
    }
  };

  const remaining = Math.max(0, opts.budget - headSize);
  // 1) lo más reciente
  take([...candidates].reverse(), remaining * 0.32);
  // 2) cómo empezó el periodo
  take(candidates, remaining * 0.1);
  // 3) momentos intensos, repartidos en el tiempo
  take(
    candidates.filter((x) => x.b.heat > 0).sort((x, y) => y.b.heat / Math.sqrt(cost(y.b)) - x.b.heat / Math.sqrt(cost(x.b))),
    remaining * 0.3,
    3
  );
  // 4) puntos intermedios a intervalos regulares
  const left = candidates.filter((x) => !chosen.has(x.idx));
  if (left.length && used < opts.budget) {
    const avg = left.reduce((acc, x) => acc + cost(x.b), 0) / left.length;
    const want = Math.max(1, Math.floor((opts.budget - used) / Math.max(1, avg)));
    const step = Math.max(1, left.length / want);
    const spread: Array<{ b: Burst; idx: number }> = [];
    for (let k = step / 2; k < left.length; k += step) spread.push(left[Math.floor(k)]);
    take(spread, opts.budget);
    // si todavía sobra presupuesto, se rellena con lo que quepa en orden cronológico
    take(left, opts.budget);
  }

  // --- render cronológico
  const out: string[] = [];
  let lastDay = -1;
  let included = 0;
  const emit = (i: number) => {
    const dayNum = Math.floor(ts[i] / DAY);
    if (dayNum !== lastDay) {
      lastDay = dayNum;
      const d = new Date(dayNum * DAY);
      out.push(`# ${d.toISOString().slice(0, 10)} ${WEEKDAY[d.getUTCDay()]}`);
    }
    out.push(renderLine(i));
    included++;
  };
  for (let i = 0; i < headEnd; i++) emit(i);
  const ordered = [...chosen].sort((a, b) => a - b);
  let prevEnd = headEnd;
  for (const idx of ordered) {
    const b = bursts[idx];
    if (b.start > prevEnd) out.push("[…]");
    if (b.size <= burstMax) {
      for (let i = b.start; i < b.end; i++) emit(i);
    } else {
      // conversación larga: se conserva el arranque y el cierre
      let acc = 0;
      let i = b.start;
      while (i < b.end && acc < burstMax * 0.6) {
        acc += lineCost(i);
        emit(i);
        i++;
      }
      let tail = b.end;
      let tailAcc = 0;
      while (tail > i && tailAcc < burstMax * 0.4) {
        tail--;
        tailAcc += lineCost(tail);
      }
      if (tail > i) out.push("[… parte de la conversación omitida …]");
      for (let j = Math.max(i, tail); j < b.end; j++) emit(j);
    }
    prevEnd = b.end;
  }
  if (prevEnd < count) out.push("[…]");

  let periodTotal = count;
  if (opts.win) {
    periodTotal = 0;
    for (let i = 0; i < count; i++) if (ts[i] >= opts.win.from && ts[i] < opts.win.to) periodTotal++;
    periodTotal += headEnd;
  }
  return {
    text: out.join("\n"),
    messages: included,
    coverage: Math.min(1, included / Math.max(1, periodTotal)),
  };
}

/**
 * Pasajes relevantes para una pregunta concreta (búsqueda por palabras clave sobre TODO el chat).
 * Se manda junto con la muestra general para que la IA responda con contexto específico.
 */
export function retrieveForQuestion(chat: ParsedChat, question: string, budget: number): string {
  const scrubber = buildScrubber(chat.participants);
  const terms = Array.from(
    new Set(
      (question.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []).filter(
        (w) => !/^(quien|quién|como|cómo|cuando|cuándo|donde|dónde|porque|sobre|tiene|esta|está|para|pero|mucho|más|menos|entre|nuestra|nuestro|relación|relacion|chat|mensajes|what|when|where|about|does|this|that|with|have)$/.test(w)
      )
    )
  ).slice(0, 8);
  if (terms.length === 0) return "";
  const re = new RegExp(terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i");

  const hits: number[] = [];
  for (let i = 0; i < chat.count && hits.length < 4000; i++) {
    const s = chat.text[i];
    if (s.length >= 4 && re.test(s)) hits.push(i);
  }
  if (hits.length === 0) return "";
  // se reparten los resultados a lo largo del tiempo y se da contexto alrededor de cada uno
  const want = Math.max(1, Math.floor(budget / 700));
  const step = Math.max(1, hits.length / want);
  const out: string[] = [];
  let used = 0;
  let lastEnd = -1;
  for (let k = 0; k < hits.length && used < budget; k += step) {
    const center = hits[Math.floor(k)];
    const from = Math.max(lastEnd + 1, center - 3);
    const to = Math.min(chat.count - 1, center + 4);
    if (from > to) continue;
    const d = new Date(chat.ts[from]);
    out.push(`# ${d.toISOString().slice(0, 10)}`);
    for (let i = from; i <= to; i++) {
      const raw = chat.text[i];
      const body = raw.length ? scrubber.scrub((raw.length > 260 ? raw.slice(0, 260) + "…" : raw).replace(/\n+/g, " / ")) : "[multimedia]";
      const line = `${aliasLetter(chat.author[i])}: ${body}`;
      out.push(line);
      used += line.length + 1;
    }
    out.push("[…]");
    lastEnd = to;
  }
  return out.join("\n");
}
