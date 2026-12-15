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
const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const RE_PHONE = /(?<![\w/])\+?\d[\d\s().-]{7,}\d(?![\w/])/g;
const RE_LONG_NUMBER = /\b\d{9,}\b/g;

export interface Scrubber {
  scrub(text: string): string;
}

export function buildScrubber(participants: string[]): Scrubber {
  const rules: Array<{ re: RegExp; label: string }> = [];
  participants.forEach((name, index) => {
    const label = aliasLabel(index);
    const tokens = name.split(/[^\p{L}]+/u).filter(Boolean);
    const long: string[] = [];
    const short: string[] = [];
    for (const tok of tokens) {
      const low = tok.toLowerCase();
      if (STOPWORDS.has(low) || GENERIC_CONTACT_WORDS.has(low)) continue;
      if (tok.length >= 4) long.push(escapeRe(tok));
      else if (tok.length === 3) short.push(escapeRe(tok[0].toUpperCase() + tok.slice(1).toLowerCase()));
    }
    // nombres largos: sin distinguir mayúsculas; nombres de 3 letras (Ana, Leo): solo con mayúscula inicial
    if (long.length) rules.push({ re: new RegExp(`(?<![\\p{L}])(?:${long.join("|")})(?![\\p{L}])`, "giu"), label });
    if (short.length) rules.push({ re: new RegExp(`(?<![\\p{L}])(?:${short.join("|")})(?![\\p{L}])`, "gu"), label });
  });

  return {
    scrub(text: string): string {
      let out = text;
      if (out.indexOf("http") !== -1 || out.indexOf("www.") !== -1) out = out.replace(RE_URL, "[link]");
      if (out.indexOf("@") !== -1) out = out.replace(RE_EMAIL, "[correo]");
      if (/\d{4}/.test(out)) out = out.replace(RE_PHONE, "[tel]").replace(RE_LONG_NUMBER, "[num]");
      for (const rule of rules) out = out.replace(rule.re, rule.label);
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
  const first = trimmed.split(/\s+/)[0] ?? trimmed;
  return first.length > 14 ? first.slice(0, 13) + "…" : first;
}

/** Iniciales para tarjetas compartibles (nunca el nombre completo). */
export function initial(name: string): string {
  const m = name.trim().match(/\p{L}/u);
  return m ? m[0].toUpperCase() : "•";
}

/** Convierte "Persona A" de vuelta al nombre real, solo en el dispositivo. */
export function deanonymize(text: string, participants: string[], self: number | null = null, you = "tú"): string {
  // La IA puede traducir el alias al idioma del reporte ("Person A", "Pessoa A").
  return text.replace(/\b(?:[Pp]ersona|[Pp]erson|[Pp]essoa)\s+([A-Z]|P\d{1,3})\b/g, (match, id: string) => {
    const index = id.length === 1 ? id.charCodeAt(0) - 65 : Number.parseInt(id.slice(1), 10) - 1;
    if (index < 0 || index >= participants.length) return match;
    if (self !== null && index === self) return you;
    return displayName(participants[index]);
  });
}
