import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaLink } from "@/components/landing/CtaLink";
import { Doc } from "@/components/site/Doc";
import { getContent } from "@/lib/content";
import { absolute, alternates, getDict, href, isLocale, LOCALES } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => getContent(lang).guides.map((g) => ({ lang, slug: g.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const guide = getContent(lang).guides.find((g) => g.slug === slug);
  if (!guide) return {};
  const alt = alternates("guides", `/${slug}`);
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: alt.canonical(lang), languages: alt.languages },
    openGraph: { title: guide.title, description: guide.description, type: "article", url: alt.canonical(lang), images: [{ url: `/api/og?l=${lang}`, width: 1200, height: 630 }] },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const guide = getContent(lang).guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  const dict = getDict(lang);
  const steps = guide.sections.flatMap((s) => s.steps ?? []);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": steps.length > 0 ? "HowTo" : "Article",
    name: guide.title,
    headline: guide.title,
    description: guide.description,
    inLanguage: lang,
    mainEntityOfPage: absolute(href(lang, "guides", `/${slug}`)),
    ...(steps.length > 0 ? { step: steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })) } : {}),
  };
  return (
    <Doc lang={lang} dict={dict} page={guide} current="guides">
      <div className="mt-10">
        <CtaLink href={href(lang, "analyze")} size="xl" className="w-full sm:w-fit">
          {dict.common.cta}
        </CtaLink>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </Doc>
  );
}
