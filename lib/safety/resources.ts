// lib/safety/resources.ts — líneas de ayuda por país.
// Fuente y fecha de cada dato: docs/research/seguridad-legal.md (sección A).
// Regla: solo entra aquí lo que se pudo verificar. Si falta un recurso en un país,
// la pantalla muestra emergencias + los directorios internacionales.
// Revisar cada trimestre: los números de gobierno cambian (México y Argentina cambiaron en 2024–2025).

export const RESOURCES_VERIFIED_ON = "2026-12-15";

export interface HelpLine {
  name: string;
  /** Lo que se marca. null = solo hay sitio web. */
  phone: string | null;
  hours: string | null;
  url: string | null;
  /** Nota corta en español (menú, WhatsApp, gratuidad). */
  note?: string;
}

export interface CountryResources {
  emergency: HelpLine | null;
  crisis: HelpLine | null;
  violence: HelpLine | null;
  extra?: HelpLine[];
}

export type CountryCode = "MX" | "ES" | "US" | "CO" | "AR" | "CL" | "PE" | "BR" | "HN" | "GT" | "EC" | "CA";

export const COUNTRY_NAMES: Record<CountryCode, string> = {
  MX: "México",
  ES: "España",
  US: "Estados Unidos",
  CO: "Colombia",
  AR: "Argentina",
  CL: "Chile",
  PE: "Perú",
  BR: "Brasil",
  HN: "Honduras",
  GT: "Guatemala",
  EC: "Ecuador",
  CA: "Canadá",
};

export const RESOURCES: Record<CountryCode, CountryResources> = {
  MX: {
    emergency: { name: "Emergencias", phone: "911", hours: "24/7", url: null },
    crisis: {
      name: "Línea de la Vida",
      phone: "800 911 2000",
      hours: "24/7",
      url: "https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000",
      note: "Gratuita y confidencial. Salud mental, adicciones y crisis.",
    },
    violence: {
      name: "Línea de las Mujeres",
      phone: "079",
      hours: "24/7",
      url: "https://www.gob.mx/mujeres",
      note: "Marca 079 y elige la opción 1. Orientación legal y psicológica.",
    },
    extra: [
      {
        name: "Red Nacional de Refugios",
        phone: "800 822 4460",
        hours: "24/7",
        url: "https://rednacionalderefugios.org.mx/linea-de-ayuda/",
        note: "Lada gratuita. Atiende a mujeres y a sus hijas e hijos.",
      },
    ],
  },
  ES: {
    emergency: { name: "Emergencias", phone: "112", hours: "24/7", url: null },
    crisis: {
      name: "024, línea de atención a la conducta suicida",
      phone: "024",
      hours: "24/7",
      url: "https://www.sanidad.gob.es/linea024/home.htm",
      note: "Gratuita y confidencial.",
    },
    violence: {
      name: "016, violencia de género",
      phone: "016",
      hours: "24/7",
      url: "https://violenciagenero.igualdad.gob.es/informacion-3/recursos/telefono016/",
      note: "Gratuito. No sale en la factura, pero puede quedar en el registro de llamadas. WhatsApp 600 000 016.",
    },
  },
  US: {
    emergency: { name: "Emergencias", phone: "911", hours: "24/7", url: null },
    crisis: {
      name: "Línea 988 de Prevención del Suicidio y Crisis",
      phone: "988",
      hours: "24/7",
      url: "https://988lifeline.org/es/",
      note: "Gratis y confidencial. En español: llama y oprime 2.",
    },
    violence: {
      name: "Línea Nacional contra la Violencia Doméstica",
      phone: "1-800-799-7233",
      hours: "24/7",
      url: "https://espanol.thehotline.org/",
      note: "Gratis y confidencial. Por texto: envía START al 88788.",
    },
  },
  CO: {
    emergency: { name: "Línea única de emergencias", phone: "123", hours: "24/7", url: null },
    crisis: {
      name: "Línea 106, salud mental",
      phone: "106",
      hours: "24/7",
      url: "https://minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx",
      note: "Gratuita y confidencial.",
    },
    violence: {
      name: "Línea 155, violencias basadas en género",
      phone: "155",
      hours: "24/7",
      url: "https://www.policia.gov.co/contenido/linea-155-orientacion-mujeres-victimas",
      note: "Gratuita, cobertura nacional.",
    },
  },
  AR: {
    emergency: { name: "Emergencias", phone: "911", hours: "24/7", url: "https://www.argentina.gob.ar/tema/emergencias" },
    crisis: {
      name: "Línea de Urgencia en Salud Mental",
      phone: "0800 999 0091",
      hours: "24/7",
      url: "https://www.argentina.gob.ar/dispositivo-0800",
      note: "Gratuita y confidencial.",
    },
    violence: { name: "Línea 144", phone: "144", hours: "24/7", url: "https://argentina.gob.ar/linea-144", note: "Gratuita." },
  },
  CL: {
    emergency: { name: "Carabineros", phone: "133", hours: "24/7", url: null, note: "Ambulancia (SAMU): 131." },
    crisis: {
      name: "*4141, línea de prevención del suicidio",
      phone: "*4141",
      hours: "24/7",
      url: "https://diprece.minsal.cl/prevencion-del-suicidio/",
      note: "Gratuita. Se marca desde celulares.",
    },
    violence: {
      name: "Fono 1455, SernamEG Te Orienta",
      phone: "1455",
      hours: null,
      url: "https://www.sernameg.gob.cl/sernameg-te-orienta/",
    },
    extra: [{ name: "Fono Familia de Carabineros", phone: "149", hours: "24/7", url: null, note: "Violencia intrafamiliar." }],
  },
  PE: {
    emergency: { name: "Policía Nacional", phone: "105", hours: "24/7", url: null, note: "Ambulancia (SAMU): 106." },
    crisis: {
      name: "Línea 113 Salud",
      phone: "113",
      hours: "24/7",
      url: "https://www.gob.pe/555-recibir-informacion-y-orientacion-en-salud",
      note: "Marca 113 y elige la opción 5. Apoyo psicológico gratuito.",
    },
    violence: {
      name: "Línea 100",
      phone: "100",
      hours: "24/7",
      url: "https://www.gob.pe/481-ayuda-contra-la-violencia-familiar-y-sexual-linea-100",
      note: "Gratuita. Violencia familiar y sexual.",
    },
  },
  BR: {
    emergency: { name: "Polícia Militar", phone: "190", hours: "24/7", url: null, note: "SAMU: 192." },
    crisis: { name: "CVV, Centro de Valorização da Vida", phone: "188", hours: "24/7", url: "https://cvv.org.br/", note: "Ligação gratuita." },
    violence: {
      name: "Ligue 180, Central de Atendimento à Mulher",
      phone: "180",
      hours: "24/7",
      url: "https://www.gov.br/mulheres/pt-br/ligue180",
      note: "Gratuito.",
    },
  },
  HN: {
    emergency: { name: "Emergencias", phone: "911", hours: "24/7", url: "https://www.911.gob.hn/" },
    // Sin línea nacional de crisis emocional verificada: se muestra el directorio internacional.
    crisis: null,
    violence: { name: "Línea 114, Policía Nacional", phone: "114", hours: "24/7", url: "https://policianacional.gob.hn/linea-114/" },
  },
  GT: {
    emergency: { name: "Policía Nacional Civil", phone: "110", hours: "24/7", url: null },
    // 1582 "Te Escucha": horario con fuentes contradictorias. No se muestra hasta confirmarlo.
    crisis: null,
    violence: { name: "Línea 1572, Ministerio Público", phone: "1572", hours: null, url: "https://www.mp.gob.gt/contactanos/" },
  },
  EC: {
    emergency: { name: "ECU 911", phone: "911", hours: "24/7", url: "https://www.ecu911.gob.ec/" },
    crisis: {
      name: "Línea 171, salud mental",
      phone: "171",
      hours: null,
      url: "https://www.salud.gob.ec/linea-171-opcion-6/",
      note: "Marca 171 y elige la opción 6.",
    },
    violence: null,
  },
  CA: {
    emergency: { name: "Emergency", phone: "911", hours: "24/7", url: null },
    crisis: { name: "9-8-8 Suicide Crisis Helpline", phone: "988", hours: "24/7", url: "https://988.ca/", note: "Call or text. English and French." },
    violence: {
      name: "Gender-based violence: get help now",
      phone: null,
      hours: null,
      url: "https://www.canada.ca/en/women-gender-equality/gender-based-violence/get-help-now.html",
    },
  },
};

/** Directorios para cualquier otro país. */
export const INTERNATIONAL = {
  crisis: { name: "Find A Helpline", url: "https://findahelpline.com/" },
  violence: { name: "Lila.help", url: "https://lila.help/" },
};

export function isCountry(code: string | null | undefined): code is CountryCode {
  return !!code && Object.prototype.hasOwnProperty.call(RESOURCES, code);
}

/** País sugerido: el que detectó el servidor por IP o, si no, el del idioma del navegador. Siempre editable. */
export function guessCountry(serverCountry: string | null | undefined, languages: readonly string[] = []): CountryCode | null {
  if (isCountry(serverCountry)) return serverCountry;
  for (const lang of languages) {
    const region = lang.split("-")[1]?.toUpperCase();
    if (isCountry(region)) return region;
  }
  return null;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d*+#]/g, "")}`;
}
