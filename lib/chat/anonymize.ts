// lib/chat/anonymize.ts
// Antes de que cualquier texto salga del dispositivo: nombres → "Persona A/B", y fuera teléfonos,
// correos, links y números largos. El mapa alias → nombre real se queda en el navegador.
import { STOPWORDS } from "./lexicon";

export function aliasLetter(index: number): string {
  return index < 26 ? String.fromCharCode(65 + index) : `P${index + 1}`;
}

export function aliasLabel(index: number): string {
  return `Persona ${aliasLetter(index)}`;
}

// Palabras que la gente usa para guardar contactos y que no identifican a nadie.
const GENERIC_CONTACT_WORDS = new Set(
  `amor vida mivida bebe bebé baby babe love cielo corazon corazón gordo gorda flaco flaca mama mamá papa papá
   hermano hermana primo prima tio tío tia tía abuela abuelo jefe jefa doctor doctora dra profe trabajo casa
   nuevo nueva cel celular movil móvil wife hubby husband esposo esposa novio novia amiga amigo bestie mejor
   tinder bumble uni escuela gym vecino vecina cliente proveedor oficina icloud whatsapp`.split(/\s+/)
);

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const RE_URL = /\bhttps?:\/\/\S+|\bwww\.\S+/gi;
// dominios sueltos, sin http ni www (instagram.com/usuario, bit.ly/abc)
const RE_DOMAIN = /(?<![\w@.])(?:[a-z0-9-]+\.)+(?:com|mx|net|org|io|ly|me|co|es|ar|br|cl|pe|app|tv|gg|link|page|site|info|xyz|store|shop|edu|gob|gov)(?:\.[a-z]{2})?(?:\/\S*)?(?![\w])/gi;
const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const RE_HANDLE = /(?<![\w@])@[\p{L}\p{N}_.]{3,30}/gu;
// teléfonos con espacios, guiones, puntos o paréntesis: cuentan si traen 8 dígitos o más
const RE_PHONE = /(?<![\w/])\+?\(?\d[\d\s().-]{6,}\d(?![\w/])/g;
const RE_LONG_NUMBER = /\b\d{9,}\b/g;

/** Nombres de 3 letras que también son palabras comunes: solo se cambian si van con mayúscula inicial. */
const AMBIGUOUS_SHORT = new Set("leo sol luz mar paz rey max joy ray may dan ron ben sam tom tim kim amy ian eva ada ema".split(" "));

const ACCENT_CLASS: Record<string, string> = { a: "[aáàäâã]", e: "[eéèëê]", i: "[iíìïî]", o: "[oóòöôõ]", u: "[uúùüû]", n: "[nñ]", c: "[cç]" };

function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();
}

/** Patrón que encuentra el nombre con o sin acentos ("Sofía" → sofia, SOFÍA, Sofia). */
function namePattern(token: string): string {
  return [...fold(token)].map((ch) => ACCENT_CLASS[ch] ?? escapeRe(ch)).join("");
}

export interface Scrubber {
  scrub(text: string): string;
}

export function buildScrubber(participants: string[]): Scrubber {
  const rules: Array<{ re: RegExp; label: string; capOnly?: boolean }> = [];
  participants.forEach((name, index) => {
    const label = aliasLabel(index);
    const tokens = name.split(/[^\p{L}]+/u).filter(Boolean);
    const long: string[] = [];
    const short: string[] = [];
    for (const tok of tokens) {
      const low = fold(tok);
      if (STOPWORDS.has(low) || STOPWORDS.has(tok.toLowerCase()) || GENERIC_CONTACT_WORDS.has(low) || GENERIC_CONTACT_WORDS.has(tok.toLowerCase())) continue;
      const len = [...low].length;
      if (len >= 4 || (len === 3 && !AMBIGUOUS_SHORT.has(low))) long.push(namePattern(tok));
      else if (len === 3) short.push(namePattern(tok));
    }
    // Sin distinguir mayúsculas ni acentos. Los nombres cortos que también son palabras
    // ("leo", "sol") solo se cambian cuando van con mayúscula inicial.
    if (long.length) rules.push({ re: new RegExp(`(?<![\\p{L}])(?:${long.join("|")})(?![\\p{L}])`, "giu"), label });
    if (short.length) rules.push({ re: new RegExp(`(?<![\\p{L}])(?:${short.join("|")})(?![\\p{L}])`, "giu"), label, capOnly: true });
  });

  return {
    scrub(text: string): string {
      let out = text;
      if (out.indexOf("http") !== -1 || out.indexOf("www.") !== -1) out = out.replace(RE_URL, "[link]");
      if (out.indexOf("@") !== -1) out = out.replace(RE_EMAIL, "[correo]").replace(RE_HANDLE, "[usuario]");
      if (out.indexOf(".") !== -1) out = out.replace(RE_DOMAIN, "[link]");
      if (/\d\D{0,2}\d/.test(out)) {
        out = out.replace(RE_PHONE, (m) => (m.replace(/\D/g, "").length >= 8 ? "[tel]" : m)).replace(RE_LONG_NUMBER, "[num]");
      }
      for (const rule of rules) {
        out = rule.capOnly ? out.replace(rule.re, (m) => (m.charAt(0) !== m.charAt(0).toLowerCase() ? rule.label : m)) : out.replace(rule.re, rule.label);
      }
      return out;
    },
  };
}

/** Nombre corto para mostrar en pantalla (primer nombre; teléfonos enmascarados). */
export function displayName(name: string): string {
  const trimmed = name.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length >= 8 && digits.length >= trimmed.replace(/\s/g, "").length - 4) {
    return `···${digits.slice(-4)}`;
  }
  // "💛 Beto" → Beto, "~ Carlos" → Carlos: los adornos del contacto no son el nombre
  const words = trimmed.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  if (words.length === 0) return trimmed.slice(0, 14) || "?";
  let shown = words[0];
  // "Mi Amor", "Dr. Luis", "La Güera": una primera palabra muy corta o abreviada no alcanza
  const letters = (shown.match(/\p{L}/gu) ?? []).length;
  if (words.length > 1 && (letters <= 2 || shown.endsWith("."))) shown = `${shown} ${words[1]}`;
  return [...shown].length > 16 ? [...shown].slice(0, 15).join("") + "…" : shown;
}

/** Iniciales para tarjetas compartibles (nunca el nombre completo). */
export function initial(name: string): string {
  const m = name.trim().match(/\p{L}/u);
  return m ? m[0].toUpperCase() : "•";
}

/** Convierte "Persona A" de vuelta al nombre real, solo en el dispositivo. */
export function deanonymize(text: string, participants: string[], self: number | null = null, you = "tú"): string {
  // La IA puede traducir el alias al idioma del reporte ("Person A", "Pessoa A").
  return text.replace(/\b(?:Persona|Person|Pessoa|persona|pessoa)\s+([A-Z]|P\d{1,3})\b/g, (match, id: string) => {
    const index = id.length === 1 ? id.charCodeAt(0) - 65 : Number.parseInt(id.slice(1), 10) - 1;
    if (index < 0 || index >= participants.length) return match;
    if (self !== null && index === self) return you;
    return displayName(participants[index]);
  });
}
