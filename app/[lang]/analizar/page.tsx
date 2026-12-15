import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnalyzeApp } from "@/components/app/AnalyzeApp";
import { alternates, getDict, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDict(lang);
  const alt = alternates("analyze");
  return {
    title: dict.meta.analyzeTitle,
    description: dict.meta.analyzeDescription,
    alternates: { canonical: alt.canonical(lang), languages: alt.languages },
    openGraph: { title: dict.meta.analyzeTitle, description: dict.meta.analyzeDescription, url: alt.canonical(lang), images: [{ url: `/api/og?l=${lang}`, width: 1200, height: 630 }] },
  };
}

export default async function AnalyzePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <AnalyzeApp locale={lang} dict={getDict(lang)} />;
}
