import type { Locale } from "@/lib/chat/types";
import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";
import type { SiteContent } from "./types";

const CONTENT: Record<Locale, SiteContent> = { es, en, pt };

export function getContent(locale: Locale): SiteContent {
  return CONTENT[locale] ?? es;
}

/** Datos del responsable. Salen de variables de entorno: no se inventa nada que no esté configurado. */
export function legalVars(locale: Locale): Record<string, string> {
  const name = process.env.NEXT_PUBLIC_LEGAL_NAME?.trim();
  const address = process.env.NEXT_PUBLIC_LEGAL_ADDRESS?.trim();
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const withAddress = { es: ", con domicilio en ", en: ", located at ", pt: ", com endereço em " }[locale];
  const instagram = { es: "@patternlabsai en Instagram", en: "@patternlabsai on Instagram", pt: "@patternlabsai no Instagram" }[locale];
  return {
    legalName: name || "Pattern Labs AI",
    legalAddress: address ? `${withAddress}${address}` : "",
    email: email || instagram,
  };
}

export type { DocPage, DocSection, Guide, SiteContent } from "./types";
