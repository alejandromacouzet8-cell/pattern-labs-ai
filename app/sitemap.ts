import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { absolute, href, HTML_LANG, LOCALES, MODES } from "@/lib/i18n";

type Key = Parameters<typeof href>[1];

export default function sitemap(): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  const add = (key: Key, rest: string, priority: number, changeFrequency: "weekly" | "monthly") => {
    const languages = Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], absolute(href(l, key, rest))]));
    for (const l of LOCALES) out.push({ url: absolute(href(l, key, rest)), changeFrequency, priority, alternates: { languages } });
  };
  add("home", "", 1, "weekly");
  add("analyze", "", 0.9, "monthly");
  for (const m of MODES) add(m, "", 0.8, "monthly");
  add("guides", "", 0.6, "weekly");
  for (const g of getContent("es").guides) add("guides", `/${g.slug}`, 0.7, "monthly");
  add("method", "", 0.5, "monthly");
  add("privacy", "", 0.3, "monthly");
  add("terms", "", 0.3, "monthly");
  return out;
}
