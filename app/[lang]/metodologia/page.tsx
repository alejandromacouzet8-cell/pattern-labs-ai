import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Doc } from "@/components/site/Doc";
import { getContent, legalVars } from "@/lib/content";
import { alternates, fill, getDict, isLocale } from "@/lib/i18n";
import { makeDateLabel } from "@/lib/i18n/dates";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const page = getContent(lang).method;
  const alt = alternates("method");
  return { title: page.title, description: fill(page.intro, legalVars(lang)), alternates: { canonical: alt.canonical(lang), languages: alt.languages } };
}

export default async function MethodPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const content = getContent(lang);
  return <Doc lang={lang} dict={dict} page={content.method} vars={legalVars(lang)} current="method" updated={fill(dict.legal.updated, { date: makeDateLabel(content.updated, dict) })} />;
}
