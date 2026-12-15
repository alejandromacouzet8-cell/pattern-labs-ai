// lib/client/format.ts — números, fechas y duraciones según el idioma.
import type { Locale } from "@/lib/chat/types";
import type { Dict } from "@/lib/i18n/es";
import { fill } from "@/lib/i18n/config";

const NUM_LOCALE: Record<Locale, string> = { es: "es-MX", en: "en-US", pt: "pt-BR" };

export interface Formatter {
  n(x: number): string;
  pct(x: number): string;
  date(ms: number): string;
  dateIso(iso: string): string;
  dateShortIso(iso: string): string;
  monthIso(ym: string): string;
  hour(h: number): string;
  duration(sec: number | null): string;
}

export function makeFormatter(locale: Locale, dict: Dict): Formatter {
  const nf = new Intl.NumberFormat(NUM_LOCALE[locale]);
  const c = dict.common;
  const parts = (iso: string) => {
    const [y, m, d] = iso.split("-").map((x) => Number.parseInt(x, 10));
    return { y, m, d };
  };
  const dateIso = (iso: string) => {
    const { y, m, d } = parts(iso);
    return fill(c.dateFormat, { day: d, month: c.months[m - 1] ?? "", year: y });
  };
  return {
    n: (x) => nf.format(Math.round(x)),
    pct: (x) => String(Math.round(x * 100)),
    date: (ms) => dateIso(new Date(ms).toISOString().slice(0, 10)),
    dateIso,
    dateShortIso: (iso) => {
      const { m, d } = parts(iso);
      return fill(c.dateShort, { day: d, month: c.months[m - 1] ?? "" });
    },
    monthIso: (ym) => {
      const [y, m] = ym.split("-").map((x) => Number.parseInt(x, 10));
      return `${c.months[m - 1] ?? ""} ${y}`;
    },
    hour: (h) => {
      if (locale === "pt") return `${h}h`;
      const suffix = h < 12 ? "am" : "pm";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${h12} ${suffix}`;
    },
    duration: (sec) => {
      if (sec === null || !Number.isFinite(sec)) return "—";
      if (sec < 60) return c.lessThanMinute;
      if (sec < 3600) return fill(c.minutes, { n: Math.round(sec / 60) });
      if (sec < 86400) return fill(c.hours, { n: (sec / 3600).toFixed(sec < 36000 ? 1 : 0).replace(/\.0$/, "") });
      return fill(c.days, { n: Math.round(sec / 86400) });
    },
  };
}
