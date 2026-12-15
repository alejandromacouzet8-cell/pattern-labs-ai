// lib/chat/parser.ts
// Lee un chat exportado de WhatsApp (.txt) en cualquiera de sus formatos comunes:
// iPhone (corchetes, con segundos) y Android (guion), 12 h (AM/PM, a. m./p. m.) y 24 h,
// fechas dd/mm, mm/dd, con puntos o guiones, y año primero. Corre en el navegador.
import {
  ChatParseError,
  KIND_DELETED,
  KIND_MEDIA,
  KIND_OTHER,
  KIND_TEXT,
  type DateOrder,
  type MediaType,
  type MsgKind,
  type ParsedChat,
} from "./types";

// Espacios raros que WhatsApp mete alrededor de "p. m." y en algunos idiomas.
const SPECIAL_SPACES = /[    ]/g;
const INVISIBLE = /[‎‏‪-‮⁦-⁩﻿]/g;

/**
 * Encabezado de mensaje. Grupos: 1-3 fecha, 4 hora, 5 min, 6 seg?, 7 a/p?, 8 cierre.
 * iPhone:  [15/12/24, 7:14:36 p. m.] Ana: hola
 * Android: 15/12/24, 19:14 - Ana: hola
 */
const HEADER =
  /^\[?(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4}),?[ T]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?: ?([AaPp])\.? ?[Mm]\.?)?(\] ?| +[-–—] +)/;

const SYSTEM_AUTHOR =
  /(cambi[oó]|cambiaste|changed|a[ñn]adi[oó]|a[ñn]adiste|added|elimin[oó]|eliminaste|removed|cre[oó] |creaste|created|sali[oó]|\bleft\b|se uni[oó]|joined|cifrad|encrypted|mudou|adicionou|removeu|criou|saiu|entrou|bloque|blocked|c[oó]digo de seguridad|security code|mensajes temporales|disappearing|criptograf)/i;

const DELETED =
  /^(eliminaste este mensaje|se elimin[oó] este mensaje|este mensaje fue eliminado|este mensaje se elimin[oó]|you deleted this message|this message was deleted|voc[eê] apagou esta mensagem|mensagem apagada|esta mensagem foi apagada)\.?$/i;

const EDITED_SUFFIX =
  /\s*<(se edit[oó] este mensaje|este mensaje fue editado|this message was edited|mensagem editada)\.?>\s*$/i;

const OMITTED = /^<?([^<>\n]{2,40}?) ?(omitid[oa]s?|omitted|ocultad[oa]s?|ocult[oa]s?|ausgeschlossen|weggelassen|omess[oi])\.?>?$/i;

const ATTACHED =
  /(?:<(?:adjunto|attached|anexado|anexo): ?([^>]+)>|([^\s]+\.[a-z0-9]{2,5}) \((?:archivo adjunto|file attached|arquivo anexado)\))/i;

const CALL =
  /^(llamada|videollamada|missed (voice|video|group)|chamada|llamada de (voz|video)|videochamada).{0,40}(perdida|call|de voz|de v[ií]deo)?\.?$/i;

function mediaFromLabel(label: string): MediaType {
  const l = label.toLowerCase();
  if (/(imagen|image|imagem|foto|photo|bild)/.test(l)) return 1;
  if (/v[ií]deo/.test(l)) return 2;
  if (/(audio|áudio|nota de voz|voice|ptt)/.test(l)) return 3;
  if (/(sticker|figurinha)/.test(l)) return 4;
  if (/gif/.test(l)) return 5;
  if (/(documento|document|doc)/.test(l)) return 6;
  if (/(contact|tarjeta|cart[aã]o|ubicaci|location|localiza)/.test(l)) return 7;
  return 0;
}

function mediaFromFilename(name: string): MediaType {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (/^(jpg|jpeg|png|heic|heif)$/.test(ext)) return 1;
  if (/^(mp4|mov|3gp|mkv|avi)$/.test(ext)) return 2;
  if (/^(opus|ogg|m4a|mp3|aac|amr|wav)$/.test(ext)) return 3;
  if (/^(webp|was)$/.test(ext)) return 4;
  if (ext === "gif") return 5;
  if (ext === "vcf") return 7;
  return 6;
}

type Classified = { kind: MsgKind; media: MediaType; text: string; edited: 0 | 1 } | null;

/** Clasifica el contenido de un mensaje. null = mensaje de sistema (se descarta). */
function classify(raw: string, lrm: boolean): Classified {
  let text = raw.indexOf("‎") === -1 && raw.indexOf("‏") === -1 ? raw : raw.replace(INVISIBLE, "");
  text = text.trim();
  if (text === "" || text === "null") return null;

  let edited: 0 | 1 = 0;
  if (text.endsWith(">") && EDITED_SUFFIX.test(text)) {
    text = text.replace(EDITED_SUFFIX, "");
    edited = 1;
    if (text === "") return null;
  }

  if (text.length <= 120) {
    if (DELETED.test(text)) return { kind: KIND_DELETED, media: 0, text: "", edited };
    const om = OMITTED.exec(text);
    if (om) return { kind: KIND_MEDIA, media: mediaFromLabel(om[1]), text: "", edited };
    if (CALL.test(text)) return { kind: KIND_OTHER, media: 0, text: "", edited };
  }
  if (text.length <= 400) {
    const at = ATTACHED.exec(text);
    if (at) {
      const caption = text.replace(ATTACHED, "").trim();
      return { kind: KIND_MEDIA, media: mediaFromFilename(at[1] ?? at[2] ?? ""), text: caption, edited };
    }
  }
  // En iPhone los avisos de sistema llegan como si los "dijera" alguien, marcados con un LRM invisible.
  if (lrm) {
    if (/^(ubicaci[oó]n|location|localiza[cç][aã]o)\b/i.test(text)) {
      return { kind: KIND_MEDIA, media: 7, text: "", edited };
    }
    return null;
  }
  return { kind: KIND_TEXT, media: 0, text, edited };
}

function resolveDateOrder(
  a: Uint16Array,
  b: Uint16Array,
  n: number,
  hint: { ampmUpper: boolean }
): DateOrder {
  let maxA = 0;
  let maxB = 0;
  for (let i = 0; i < n; i++) {
    if (a[i] > maxA) maxA = a[i];
    if (b[i] > maxB) maxB = b[i];
  }
  if (maxA > 31) return "YMD";
  if (maxA > 12 && maxB <= 12) return "DMY";
  if (maxB > 12 && maxA <= 12) return "MDY";
  if (maxA <= 12 && maxB <= 12) {
    // Ambiguo: nos quedamos con la lectura en la que las fechas no retroceden.
    let backDMY = 0;
    let backMDY = 0;
    for (let i = 1; i < n; i++) {
      const dmyPrev = b[i - 1] * 32 + a[i - 1];
      const dmyCur = b[i] * 32 + a[i];
      const mdyPrev = a[i - 1] * 32 + b[i - 1];
      const mdyCur = a[i] * 32 + b[i];
      // los cambios de año rompen ambas lecturas por igual, así que no sesgan
      if (dmyCur < dmyPrev) backDMY++;
      if (mdyCur < mdyPrev) backMDY++;
    }
    if (backMDY < backDMY) return "MDY";
    if (backDMY < backMDY) return "DMY";
    return hint.ampmUpper ? "MDY" : "DMY";
  }
  return "DMY";
}

export function parseChat(input: string): ParsedChat {
  if (!input || !input.trim()) {
    throw new ChatParseError("empty", "El archivo está vacío.");
  }
  const normalized = input.replace(SPECIAL_SPACES, " ");
  const lines = normalized.split("\n");
  const cap = lines.length;

  const d1 = new Uint16Array(cap);
  const d2 = new Uint16Array(cap);
  const d3 = new Uint16Array(cap);
  const hh = new Uint8Array(cap);
  const mi = new Uint8Array(cap);
  const ss = new Uint8Array(cap);

  const author = new Uint16Array(cap);
  const kind = new Uint8Array(cap);
  const media = new Uint8Array(cap);
  const edited = new Uint8Array(cap);
  const text: string[] = [];

  const participantIndex = new Map<string, number>();
  const participants: string[] = [];

  let count = 0;
  let headers = 0;
  let systemLines = 0;
  let skippedLines = 0;
  let bracket = 0;
  let dash = 0;
  let ampm = 0;
  let ampmUpper = 0;
  let withSeconds = 0;
  /** El último encabezado fue un mensaje válido: las líneas siguientes sin encabezado son su continuación. */
  let open = false;

  for (let li = 0; li < cap; li++) {
    let line = lines[li];
    if (line.length === 0) {
      if (open) text[count - 1] += "\n";
      continue;
    }
    if (line.charCodeAt(line.length - 1) === 13) line = line.slice(0, -1);

    // saltar invisibles al inicio (iPhone los pone antes del corchete en mensajes con adjunto)
    let start = 0;
    while (start < line.length) {
      const c = line.charCodeAt(start);
      if (c === 0x200e || c === 0x200f || c === 0xfeff || (c >= 0x202a && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069)) start++;
      else break;
    }
    const c0 = line.charCodeAt(start);
    const maybeHeader = c0 === 91 /* [ */ || (c0 >= 48 && c0 <= 57);
    const m = maybeHeader ? HEADER.exec(start ? line.slice(start) : line) : null;

    if (!m) {
      if (open) {
        text[count - 1] += "\n" + line.replace(INVISIBLE, "");
      } else {
        skippedLines++;
      }
      continue;
    }

    headers++;
    const rest = line.slice(start + m[0].length);
    const sep = rest.indexOf(": ");
    let name: string;
    let body: string;
    if (sep === -1) {
      if (rest.endsWith(":")) {
        name = rest.slice(0, -1);
        body = "";
      } else {
        systemLines++;
        open = false;
        continue;
      }
    } else {
      name = rest.slice(0, sep);
      body = rest.slice(sep + 2);
    }
    name = name.replace(INVISIBLE, "").trim();
    if (name.length === 0 || name.length > 60 || ((name.length > 25 || name.split(" ").length > 3) && SYSTEM_AUTHOR.test(name))) {
      systemLines++;
      open = false;
      continue;
    }

    // el LRM justo al inicio del cuerpo marca avisos de sistema / adjuntos en iPhone
    let bodyStart = 0;
    while (bodyStart < body.length && body.charCodeAt(bodyStart) === 32) bodyStart++;
    const lrm = body.charCodeAt(bodyStart) === 0x200e;
    const cls = classify(body, lrm);
    if (!cls) {
      systemLines++;
      open = false;
      continue;
    }

    let idx = participantIndex.get(name);
    if (idx === undefined) {
      idx = participants.length;
      participants.push(name);
      participantIndex.set(name, idx);
    }

    d1[count] = +m[1];
    d2[count] = +m[2];
    d3[count] = +m[3];
    let hour = +m[4];
    if (m[7]) {
      ampm++;
      if (m[7] === "A" || m[7] === "P") ampmUpper++;
      const pm = m[7] === "p" || m[7] === "P";
      hour = (hour % 12) + (pm ? 12 : 0);
    }
    hh[count] = hour;
    mi[count] = +m[5];
    if (m[6] !== undefined) {
      ss[count] = +m[6];
      withSeconds++;
    }
    if (m[8].charCodeAt(0) === 93) bracket++;
    else dash++;

    author[count] = idx;
    kind[count] = cls.kind;
    media[count] = cls.media;
    edited[count] = cls.edited;
    text.push(cls.text);
    count++;
    open = true;
  }

  if (headers < 3) {
    throw new ChatParseError(
      "not_whatsapp",
      "No reconocimos este archivo como un chat exportado de WhatsApp."
    );
  }
  if (count < 20) {
    throw new ChatParseError("too_few_messages", "Este chat tiene muy pocos mensajes para analizarlo.");
  }

  // quitar saltos de línea sobrantes al final de cada mensaje
  for (let i = 0; i < count; i++) {
    const t = text[i];
    const last = t.charCodeAt(t.length - 1);
    if (last === 10 || last === 32) text[i] = t.trimEnd();
  }

  const dateOrder = resolveDateOrder(d1, d2, count, { ampmUpper: ampmUpper > ampm / 2 && ampm > 0 });
  const ts = new Float64Array(count);
  let prev = -Infinity;
  for (let i = 0; i < count; i++) {
    let y: number;
    let mo: number;
    let d: number;
    if (dateOrder === "YMD") {
      y = d1[i];
      mo = d2[i];
      d = d3[i];
    } else {
      y = d3[i];
      if (dateOrder === "DMY") {
        d = d1[i];
        mo = d2[i];
      } else {
        mo = d1[i];
        d = d2[i];
      }
    }
    if (y < 100) y += 2000;
    let t = Date.UTC(y, mo - 1, d, hh[i], mi[i], ss[i]);
    // Si un mensaje viene con hora anterior al previo por menos de 1 min (Android sin segundos), se alinea.
    if (!(t >= prev) && prev - t < 60000) t = prev;
    ts[i] = t;
    if (t > prev) prev = t;
  }

  return mergeGhosts({
    participants,
    ts,
    author: author.slice(0, count),
    kind: kind.slice(0, count),
    media: media.slice(0, count),
    edited: edited.slice(0, count),
    text,
    count,
    format: {
      platform: bracket > dash ? "ios" : dash > 0 ? "android" : "unknown",
      dateOrder,
      clock: ampm > count / 3 ? "12h" : "24h",
      seconds: withSeconds > count / 2,
    },
    systemLines,
    skippedLines,
  });
}

/**
 * Un chat de dos personas con un "tercer participante" de uno o dos mensajes casi siempre es texto
 * pegado con formato de WhatsApp dentro de un mensaje. Se une al mensaje anterior para no
 * convertir un chat de pareja en uno de grupo.
 */
function mergeGhosts(chat: ParsedChat): ParsedChat {
  const n = chat.participants.length;
  const counts = new Array<number>(n).fill(0);
  for (let i = 0; i < chat.count; i++) counts[chat.author[i]]++;
  if (counts.filter((c) => c > 0).length < 2) {
    throw new ChatParseError("one_person", "En este chat solo escribe una persona.");
  }
  if (n <= 2) return chat;
  const real: number[] = [];
  for (let i = 0; i < n; i++) if (counts[i] >= 3 && counts[i] / chat.count >= 0.005) real.push(i);
  if (real.length !== 2) return chat;
  const map = new Array<number>(n).fill(-1);
  map[real[0]] = 0;
  map[real[1]] = 1;
  let w = 0;
  for (let i = 0; i < chat.count; i++) {
    const a = chat.author[i];
    if (map[a] === -1) {
      if (w > 0) chat.text[w - 1] += `\n${chat.participants[a]}: ${chat.text[i]}`;
      continue;
    }
    if (w !== i) {
      chat.ts[w] = chat.ts[i];
      chat.kind[w] = chat.kind[i];
      chat.media[w] = chat.media[i];
      chat.edited[w] = chat.edited[i];
      chat.text[w] = chat.text[i];
    }
    chat.author[w] = map[a];
    w++;
  }
  chat.text.length = w;
  return {
    ...chat,
    participants: [chat.participants[real[0]], chat.participants[real[1]]],
    ts: chat.ts.slice(0, w),
    author: chat.author.slice(0, w),
    kind: chat.kind.slice(0, w),
    media: chat.media.slice(0, w),
    edited: chat.edited.slice(0, w),
    count: w,
  };
}
