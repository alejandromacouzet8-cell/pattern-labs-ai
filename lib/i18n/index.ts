// lib/i18n/index.ts
import type { Locale } from "@/lib/chat/types";
import { en } from "./en";
import { es, type Dict } from "./es";
import { pt } from "./pt";

const DICTS: Record<Locale, Dict> = { es, en, pt };

export function getDict(locale: Locale): Dict {
  return DICTS[locale] ?? es;
}

export type { Dict } from "./es";
export * from "./config";
