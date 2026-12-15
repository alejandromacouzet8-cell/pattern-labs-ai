// lib/i18n/config.ts
import type { ChatMode, Locale } from "@/lib/chat/types";

export const LOCALES: readonly Locale[] = ["es", "en", "pt"] as const;
export const DEFAULT_LOCALE: Locale = "es";
export const MODES: readonly ChatMode[] = ["pareja", "ex", "crush", "amistad", "grupo"] as const;

export const HTML_LANG: Record<Locale, string> = { es: "es-MX", en: "en", pt: "pt-BR" };
export const LOCALE_NAMES: Record<Locale, string> = { es: "Español", en: "English", pt: "Português" };

export function isLocale(x: string): x is Locale {
  return (LOCALES as readonly string[]).includes(x);
}
export function isMode(x: string): x is ChatMode {
  return (MODES as readonly string[]).includes(x);
}

type RouteKey = "home" | "analyze" | "privacy" | "terms" | "method" | "guides" | ChatMode;

/** Segmento público por idioma. Las páginas físicas usan siempre el segmento en español. */
const SEGMENTS: Record<RouteKey, Record<Locale, string>> = {
  home: { es: "", en: "", pt: "" },
  analyze: { es: "analizar", en: "analyze", pt: "analisar" },
  privacy: { es: "privacidad", en: "privacy", pt: "privacidade" },
  terms: { es: "terminos", en: "terms", pt: "termos" },
  method: { es: "metodologia", en: "method", pt: "metodologia" },
  guides: { es: "guias", en: "guias", pt: "guias" },
  pareja: { es: "pareja", en: "couple", pt: "casal" },
  ex: { es: "ex", en: "ex", pt: "ex" },
  crush: { es: "crush", en: "crush", pt: "crush" },
  amistad: { es: "amistad", en: "friends", pt: "amizade" },
  grupo: { es: "grupo", en: "group", pt: "grupo" },
};

/** URL pública de una ruta en un idioma (el español no lleva prefijo). */
export function href(locale: Locale, key: RouteKey, rest = ""): string {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  const seg = SEGMENTS[key][locale];
  const path = `${prefix}${seg ? `/${seg}` : ""}${rest}`;
  return path === "" ? "/" : path;
}

export const SITE_URL = "https://patternlabsai.com";

export function absolute(path: string): string {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}

/** hreflang para <link rel="alternate">. */
export function alternates(key: RouteKey, rest = ""): { canonical: (l: Locale) => string; languages: Record<string, string> } {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HTML_LANG[l]] = absolute(href(l, key, rest));
  languages["x-default"] = absolute(href(DEFAULT_LOCALE, key, rest));
  return { canonical: (l) => absolute(href(l, key, rest)), languages };
}

/** Sustituye {llaves} en un texto. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
