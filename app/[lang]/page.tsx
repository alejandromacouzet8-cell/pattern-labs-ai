import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoSection, Faq, FinalCta, Hero, HowItWorks, ModesGrid, PricingSection, PrivacySection, WhatYouGet } from "@/components/landing/Sections";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getExample } from "@/lib/example";
import { absolute, alternates, getDict, href, isLocale, SITE_URL } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDict(lang);
  const alt = alternates("home");
  return {
    title: { absolute: dict.meta.title },
    description: dict.meta.description,
    alternates: { canonical: alt.canonical(lang), languages: alt.languages },
    openGraph: { title: dict.meta.title, description: dict.meta.description, url: alt.canonical(lang), images: [{ url: `/api/og?l=${lang}`, width: 1200, height: 630 }] },
  };
}

export default async function LandingPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const example = getExample();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: dict.meta.siteName,
      url: absolute(href(lang, "home")),
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web",
      description: dict.meta.description,
      inLanguage: lang,
      offers: { "@type": "Offer", price: "0", priceCurrency: "MXN" },
      publisher: { "@type": "Organization", name: dict.meta.siteName, url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: dict.landing.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <SiteHeader lang={lang} dict={dict} />
      <main>
        <Hero lang={lang} dict={dict} example={example} h1={dict.landing.h1} sub={dict.landing.sub} />
        <DemoSection lang={lang} dict={dict} example={example} />
        <HowItWorks dict={dict} />
        <WhatYouGet dict={dict} />
        <ModesGrid lang={lang} dict={dict} />
        <PrivacySection lang={lang} dict={dict} />
        <PricingSection dict={dict} />
        <Faq dict={dict} />
        <FinalCta lang={lang} dict={dict} />
      </main>
      <SiteFooter lang={lang} dict={dict} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
