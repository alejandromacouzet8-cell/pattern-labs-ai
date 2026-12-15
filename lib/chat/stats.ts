// lib/chat/stats.ts
// Todas las métricas se calculan aquí, con código. La IA nunca cuenta nada: solo interpreta estos números.
import {
  RE_EMOJI,
  RE_GOOD_MORNING,
  RE_GOOD_NIGHT,
  RE_LAUGH,
  RE_LINK,
  RE_LOVE,
  RE_MISS,
  RE_SORRY,
  RE_THANKS,
  STOPWORDS,
  normalizeWord,
} from "./lexicon";
import { KIND_DELETED, KIND_MEDIA, KIND_TEXT, type ChatStats, type Moments, type MonthBucket, type ParsedChat, type PersonStats } from "./types";

const HOUR = 3_600_000;
const DAY = 86_400_000;
/** Silencio que separa dos conversaciones. */
export const CONVERSATION_GAP_MS = 6 * HOUR;
/** Volver a escribir sin respuesta después de este tiempo cuenta como "insistir". */
const DOUBLE_TEXT_MS = 20 * 60_000;
const SILENCE_DAYS = 3;

// Prefiltro barato: la mayoría de los mensajes no trae ninguna de estas frases.
const RE_PHRASE_HINT =
  /te\s|love|miss|perd|sient|disc|sorry|desculp|culpa|equivoq|graci|thank|thx|obrig|valeu|buen|good|bom\s|boa\s|saudad|tqm|tkm|ily|dulces|descansa|falta|amo\s/i;
const RE_MAYBE_EMOJI = /[©®‼-㊙\ud83c-\udbff]/;
const RE_WORD = /[\p{L}][\p{L}'’]{2,}/gu;
const RE_LAUGH_WORD = /^(?:[jh]+[aeiou]+){2,}[jh]*$|^k{3,}$|^(?:rs)+$|^(?:lol|lmao|xd+)$/;

export function dayString(dayNum: number): string {
  return new Date(dayNum * DAY).toISOString().slice(0, 10);
}

function countWords(s: string): number {
  let n = 0;
  let inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const space = c === 32 || c === 10 || c === 9 || c === 13;
    if (space) inWord = false;
    else if (!inWord) {
      inWord = true;
      n++;
    }
  }
  return n;
}

function topN(map: Map<string, number>, n: number): Array<[string, number]> {
  const out: Array<[string, number]> = [];
  for (const entry of map) {
    if (out.length < n) {
      out.push(entry);
      if (out.length === n) out.sort((a, b) => b[1] - a[1]);
    } else if (entry[1] > out[n - 1][1]) {
      let i = n - 1;
      while (i > 0 && out[i - 1][1] < entry[1]) {
        out[i] = out[i - 1];
        i--;
      }
      out[i] = entry;
    }
  }
  if (out.length < n) out.sort((a, b) => b[1] - a[1]);
  return out;
}

function quantile(sorted: Float64Array, q: number): number {
  if (sorted.length === 0) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function nameTokens(participants: string[]): Set<string> {
  const set = new Set<string>();
  for (const p of participants) {
    for (const tok of p.toLowerCase().split(/[^\p{L}]+/u)) {
      if (tok.length >= 3) set.add(tok);
    }
  }
  return set;
}

export interface StatsWindow {
  from: number;
  to: number;
  year: number;
}

export function computeStats(chat: ParsedChat, win?: StatsWindow): ChatStats {
  const P = chat.participants.length;
  const { ts, author, kind, media, edited, text, count } = chat;

  const people: PersonStats[] = [];
  const emojiMaps: Array<Map<string, number>> = [];
  const wordMaps: Array<Map<string, number>> = [];
  const replyTimes: number[][] = [];
  for (let p = 0; p < P; p++) {
    people.push({
      index: p,
      messages: 0,
      words: 0,
      chars: 0,
      avgWords: 0,
      media: 0,
      images: 0,
      videos: 0,
      audios: 0,
      stickers: 0,
      gifs: 0,
      docs: 0,
      deleted: 0,
      edited: 0,
      links: 0,
      emojis: 0,
      topEmojis: [],
      questions: 0,
      laughs: 0,
      love: 0,
      miss: 0,
      sorry: 0,
      thanks: 0,
      goodMorning: 0,
      goodNight: 0,
      initiations: 0,
      lastWord: 0,
      unanswered: 0,
      doubleTexts: 0,
      replyMedianSec: null,
      replyP90Sec: null,
      replies: 0,
      fastReplyShare: null,
      night: 0,
      longestMessageWords: 0,
      hours: new Array<number>(24).fill(0),
      topWords: [],
      signatureWord: null,
    });
    emojiMaps.push(new Map());
    wordMaps.push(new Map());
    replyTimes.push([]);
  }

  const names = nameTokens(chat.participants);
  const emojiAll = new Map<string, number>();
  const wordAll = new Map<string, number>();
  const hours = new Array<number>(24).fill(0);
  const weekdays = new Array<number>(7).fill(0);
  const months: MonthBucket[] = [];
  const weekCounts = new Map<number, number>();

  let total = 0;
  let totalWords = 0;
  let first = 0;
  let last = 0;
  let activeDays = 0;
  let conversations = 0;
  let silences = 0;
  let nightTotal = 0;
  let laughTotal = 0;

  let prevT = -1;
  let prevAuthor = -1;
  let prevWasQuestion = false;
  let curDay = -1;
  let curDayCount = 0;
  let peakDay = -1;
  let peakCount = 0;
  let streakStart = -1;
  let streakLen = 0;
  let bestStreakStart = -1;
  let bestStreakLen = 0;
  let bestSilenceMs = 0;
  let bestSilenceFrom = 0;
  let bestSilenceTo = 0;
  let bestSilenceBy = 0;
  let curMonth: MonthBucket | null = null;
  let curMonthKey = "";
  let firstLove: ChatStats["firstLove"] = null;

  for (let i = 0; i < count; i++) {
    const t = ts[i];
    if (win && (t < win.from || t >= win.to)) continue;
    const a = author[i];
    const k = kind[i];
    const person = people[a];

    total++;
    person.messages++;
    if (total === 1) first = t;
    last = t;

    const dayNum = Math.floor(t / DAY);
    const hour = Math.floor((t - dayNum * DAY) / HOUR);
    hours[hour]++;
    person.hours[hour]++;
    weekdays[(((dayNum + 4) % 7) + 7) % 7]++;
    if (hour < 5) {
      person.night++;
      nightTotal++;
    }

    if (dayNum !== curDay) {
      if (curDay !== -1 && curDayCount > peakCount) {
        peakCount = curDayCount;
        peakDay = curDay;
      }
      if (curDay !== -1 && dayNum === curDay + 1) {
        streakLen++;
      } else {
        streakStart = dayNum;
        streakLen = 1;
      }
      if (streakLen > bestStreakLen) {
        bestStreakLen = streakLen;
        bestStreakStart = streakStart;
      }
      curDay = dayNum;
      curDayCount = 0;
      activeDays++;
      const key = dayString(dayNum).slice(0, 7);
      if (key !== curMonthKey) {
        curMonthKey = key;
        curMonth = { ym: key, total: 0, byPerson: new Array<number>(P).fill(0) };
        months.push(curMonth);
      }
    }
    curDayCount++;
    if (curMonth) {
      curMonth.total++;
      curMonth.byPerson[a]++;
    }
    const week = Math.floor((dayNum + 3) / 7);
    weekCounts.set(week, (weekCounts.get(week) ?? 0) + 1);

    // --- conversaciones, respuestas e insistencias ---
    if (prevT < 0 || t - prevT >= CONVERSATION_GAP_MS) {
      conversations++;
      person.initiations++;
      if (prevT >= 0) {
        people[prevAuthor].lastWord++;
        if (prevWasQuestion) people[prevAuthor].unanswered++;
        const gap = t - prevT;
        if (gap >= SILENCE_DAYS * DAY) silences++;
        if (gap > bestSilenceMs) {
          bestSilenceMs = gap;
          bestSilenceFrom = prevT;
          bestSilenceTo = t;
          bestSilenceBy = a;
        }
      }
    } else if (a !== prevAuthor) {
      replyTimes[a].push((t - prevT) / 1000);
    } else if (t - prevT >= DOUBLE_TEXT_MS) {
      person.doubleTexts++;
    }
    prevT = t;
    prevAuthor = a;
    prevWasQuestion = false;

    if (edited[i]) person.edited++;
    if (k === KIND_DELETED) {
      person.deleted++;
      continue;
    }
    if (k === KIND_MEDIA) {
      person.media++;
      switch (media[i]) {
        case 1:
          person.images++;
          break;
        case 2:
          person.videos++;
          break;
        case 3:
          person.audios++;
          break;
        case 4:
          person.stickers++;
          break;
        case 5:
          person.gifs++;
          break;
        case 6:
          person.docs++;
          break;
      }
    }
    const s = text[i];
    if (k !== KIND_TEXT && s.length === 0) continue;
    if (s.length === 0) continue;

    const words = countWords(s);
    person.words += words;
    person.chars += s.length;
    totalWords += words;
    if (words > person.longestMessageWords) person.longestMessageWords = words;

    if (s.indexOf("?") !== -1 && (s.indexOf("http") === -1 && s.indexOf("www.") === -1 ? true : s.replace(/https?:\/\/\S+|www\.\S+/gi, "").indexOf("?") !== -1)) {
      person.questions++;
      prevWasQuestion = true;
    }
    if (s.indexOf("http") !== -1 || s.indexOf("www.") !== -1) {
      if (RE_LINK.test(s)) person.links++;
    }
    if (RE_LAUGH.test(s)) {
      person.laughs++;
      laughTotal++;
    }
    if (RE_PHRASE_HINT.test(s)) {
      if (RE_LOVE.test(s)) {
        person.love++;
        if (!firstLove) firstLove = { by: a, ts: t };
      }
      if (RE_MISS.test(s)) person.miss++;
      if (RE_SORRY.test(s)) person.sorry++;
      if (RE_THANKS.test(s)) person.thanks++;
      if (RE_GOOD_MORNING.test(s)) person.goodMorning++;
      if (RE_GOOD_NIGHT.test(s)) person.goodNight++;
    }
    if (RE_MAYBE_EMOJI.test(s)) {
      const found = s.match(RE_EMOJI);
      if (found) {
        person.emojis += found.length;
        const pm = emojiMaps[a];
        for (let e = 0; e < found.length; e++) {
          const em = found[e];
          pm.set(em, (pm.get(em) ?? 0) + 1);
          emojiAll.set(em, (emojiAll.get(em) ?? 0) + 1);
        }
      }
    }
    // palabras (sin muletillas, risas, nombres ni links)
    if (s.indexOf("http") === -1) {
      const found = s.match(RE_WORD);
      if (found) {
        const pm = wordMaps[a];
        for (let w = 0; w < found.length; w++) {
          const word = normalizeWord(found[w]);
          if (word.length < 3 || STOPWORDS.has(word) || names.has(word) || RE_LAUGH_WORD.test(word)) continue;
          pm.set(word, (pm.get(word) ?? 0) + 1);
          wordAll.set(word, (wordAll.get(word) ?? 0) + 1);
        }
      }
    }
  }

  // --- cierres ---
  if (curDay !== -1 && curDayCount > peakCount) {
    peakCount = curDayCount;
    peakDay = curDay;
  }
  if (prevAuthor >= 0) people[prevAuthor].lastWord++;

  for (let p = 0; p < P; p++) {
    const person = people[p];
    person.avgWords = person.messages ? Math.round((person.words / Math.max(1, person.messages - person.media - person.deleted)) * 10) / 10 : 0;
    person.topEmojis = topN(emojiMaps[p], 5);
    person.topWords = topN(wordMaps[p], 6);
    const rt = replyTimes[p];
    person.replies = rt.length;
    if (rt.length >= 5) {
      const sorted = Float64Array.from(rt).sort();
      person.replyMedianSec = Math.round(quantile(sorted, 0.5));
      person.replyP90Sec = Math.round(quantile(sorted, 0.9));
      let fast = 0;
      for (let i = 0; i < sorted.length && sorted[i] <= 300; i++) fast++;
      person.fastReplyShare = Math.round((fast / sorted.length) * 1000) / 1000;
    }
    // palabra "firma": la que esta persona usa mucho más que el resto
    const minCount = Math.max(5, Math.round(person.words * 0.0008));
    let bestRatio = 0;
    let bestWord: string | null = null;
    const othersWords = Math.max(1, totalWords - person.words);
    for (const [word, c] of wordMaps[p]) {
      if (c < minCount) continue;
      const others = (wordAll.get(word) ?? c) - c;
      const ratio = (c / Math.max(1, person.words)) / ((others + 1) / othersWords);
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestWord = word;
      }
    }
    person.signatureWord = P > 1 && bestRatio >= 2 ? bestWord : null;
  }

  const spanDays = total > 0 ? Math.max(1, Math.floor(last / DAY) - Math.floor(first / DAY) + 1) : 0;

  let trend: ChatStats["trend"] = null;
  if (spanDays >= 21 && total >= 60) {
    const third = (last - first) / 3;
    let a1 = 0;
    let a3 = 0;
    for (let i = 0; i < count; i++) {
      const t = ts[i];
      if (win && (t < win.from || t >= win.to)) continue;
      if (t < first + third) a1++;
      else if (t >= last - third) a3++;
    }
    const days = Math.max(1, third / DAY);
    const firstPerDay = a1 / days;
    const lastPerDay = a3 / days;
    trend = {
      firstPerDay: Math.round(firstPerDay * 10) / 10,
      lastPerDay: Math.round(lastPerDay * 10) / 10,
      change: Math.round(((lastPerDay - firstPerDay) / Math.max(0.1, firstPerDay)) * 100) / 100,
    };
  }

  let volatility = 0;
  if (weekCounts.size >= 6) {
    const firstWeek = Math.floor((Math.floor(first / DAY) + 3) / 7);
    const lastWeek = Math.floor((Math.floor(last / DAY) + 3) / 7);
    const n = lastWeek - firstWeek + 1;
    let sum = 0;
    for (const v of weekCounts.values()) sum += v;
    const mean = sum / n;
    let sq = 0;
    for (let w = firstWeek; w <= lastWeek; w++) {
      const v = weekCounts.get(w) ?? 0;
      sq += (v - mean) * (v - mean);
    }
    volatility = mean > 0 ? Math.round((Math.sqrt(sq / n) / mean) * 100) / 100 : 0;
  }

  let peakHour = 0;
  for (let h = 1; h < 24; h++) if (hours[h] > hours[peakHour]) peakHour = h;
  let peakWeekday = 0;
  for (let d = 1; d < 7; d++) if (weekdays[d] > weekdays[peakWeekday]) peakWeekday = d;

  return {
    scope: win ? "year" : "all",
    year: win ? win.year : null,
    total,
    totalWords,
    first,
    last,
    spanDays,
    activeDays,
    perActiveDay: activeDays ? Math.round((total / activeDays) * 10) / 10 : 0,
    people,
    hours,
    weekdays,
    months,
    peakDay: peakDay >= 0 ? { date: dayString(peakDay), count: peakCount } : null,
    peakHour,
    peakWeekday,
    longestStreak:
      bestStreakLen > 0
        ? { days: bestStreakLen, from: dayString(bestStreakStart), to: dayString(bestStreakStart + bestStreakLen - 1) }
        : null,
    longestSilence:
      bestSilenceMs >= DAY
        ? {
            days: Math.floor(bestSilenceMs / DAY),
            from: dayString(Math.floor(bestSilenceFrom / DAY)),
            to: dayString(Math.floor(bestSilenceTo / DAY)),
            brokenBy: bestSilenceBy,
          }
        : null,
    silences,
    conversations,
    topEmojis: topN(emojiAll, 8),
    topWords: topN(wordAll, 12),
    nightShare: total ? Math.round((nightTotal / total) * 1000) / 1000 : 0,
    laughShare: total ? Math.round((laughTotal / total) * 1000) / 1000 : 0,
    firstLove,
    trend,
    volatility,
  };
}

/** Ventana del año para el Wrapped, si ese año tiene suficiente conversación. */
export function yearWindow(chat: ParsedChat, year: number, minMessages = 150): StatsWindow | null {
  const from = Date.UTC(year, 0, 1);
  const to = Date.UTC(year + 1, 0, 1);
  let n = 0;
  for (let i = 0; i < chat.count; i++) {
    const t = chat.ts[i];
    if (t >= from && t < to) n++;
  }
  return n >= minMessages ? { from, to, year } : null;
}

export function computeMoments(chat: ParsedChat): Moments {
  let firstMessage: Moments["firstMessage"] = null;
  let longest: Moments["longestMessage"] = null;
  let longestWords = 0;
  for (let i = 0; i < chat.count; i++) {
    if (chat.kind[i] !== KIND_TEXT) continue;
    const s = chat.text[i];
    if (!firstMessage && s.length > 0) {
      firstMessage = { by: chat.author[i], ts: chat.ts[i], text: s.length > 140 ? s.slice(0, 137) + "…" : s };
    }
    if (s.length > 200) {
      const w = countWords(s);
      if (w > longestWords) {
        longestWords = w;
        longest = { by: chat.author[i], ts: chat.ts[i], words: w };
      }
    }
  }
  return { firstMessage, longestMessage: longest };
}
