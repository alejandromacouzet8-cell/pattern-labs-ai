import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoSection, Faq, FinalCta, Hero, HowItWorks, PrivacySection } from "@/components/landing/Sections";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getExample } from "@/lib/example";
import { alternates, getDict, isLocale, isMode, LOCALES, MODES } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => MODES.map((mode) => ({ lang, mode })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; mode: string }> }): Promise<Metadata> {
  const { lang, mode } = await params;
  if (!isLocale(lang) || !isMode(mode)) return {};
  const m = getDict(lang).modes[mode];
  const alt = alternates(mode);
  return {
    title: { absolute: m.metaTitle },
    description: m.metaDescription,
    alternates: { canonical: alt.canonical(lang), languages: alt.languages },
    openGraph: { title: m.metaTitle, description: m.metaDescription, url: alt.canonical(lang), images: [{ url: `/api/og?l=${lang}`, width: 1200, height: 630 }] },
  };
}

export default async function ModePage({ params }: { params: Promise<{ lang: string; mode: string }> }) {
  const { lang, mode } = await params;
  if (!isLocale(lang) || !isMode(mode)) notFound();
  const dict = getDict(lang);
  const m = dict.modes[mode];
  const example = getExample();
  return (
    <>
      <SiteHeader lang={lang} dict={dict} current={mode} />
      <main>
        <Hero lang={lang} dict={dict} example={example} h1={m.h1} sub={m.sub} mode={mode} points={m.points} />
        <DemoSection lang={lang} dict={dict} example={example} />
        <HowItWorks dict={dict} />
        <PrivacySection lang={lang} dict={dict} />
        <Faq dict={dict} />
        <FinalCta lang={lang} dict={dict} mode={mode} />
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </>
  );
}
