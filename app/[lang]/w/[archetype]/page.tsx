// Página a la que llega quien recibe una tarjeta compartida: muestra el arquetipo e invita a hacer el suyo.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaLink } from "@/components/landing/CtaLink";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { ARCHETYPE_IDS } from "@/lib/chat";
import { fill, getDict, href, isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; archetype: string }>; searchParams: Promise<{ s?: string }> };

function parseScore(s: string | undefined): number | null {
  const n = Number.parseInt(s ?? "", 10);
  return Number.isFinite(n) && n >= 1 && n <= 99 ? n : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang, archetype } = await params;
  if (!isLocale(lang) || !(ARCHETYPE_IDS as readonly string[]).includes(archetype)) return {};
  const dict = getDict(lang);
  const a = dict.archetypes[archetype as keyof typeof dict.archetypes];
  const score = parseScore((await searchParams).s);
  const title = `${a.name}: ${a.tagline}`;
  const description = fill(dict.shared.body, { archetype: a.name });
  return {
    title,
    description,
    // Las páginas de tarjetas compartidas no se indexan: el contenido es el mismo para todos.
    robots: { index: false, follow: true },
    openGraph: { title, description, images: [{ url: `/api/og?a=${archetype}&l=${lang}${score ? `&s=${score}` : ""}`, width: 1200, height: 630 }] },
  };
}

export default async function SharedPage({ params, searchParams }: Props) {
  const { lang, archetype } = await params;
  if (!isLocale(lang) || !(ARCHETYPE_IDS as readonly string[]).includes(archetype)) notFound();
  const dict = getDict(lang);
  const a = dict.archetypes[archetype as keyof typeof dict.archetypes];
  const score = parseScore((await searchParams).s);
  return (
    <>
      <SiteHeader lang={lang} dict={dict} />
      <main className="mx-auto w-full max-w-[560px] px-5 pb-10 pt-6">
        <p className="text-[17px] font-semibold text-niebla">{dict.shared.title}</p>
        <section className="sobre-claro mt-4 rounded-[28px] bg-marca px-6 py-8 text-noche">
          <p className="text-[17px] font-semibold text-noche/80">{dict.app.slides.final.kicker}</p>
          <h1 className="display mt-2 text-[clamp(52px,16vw,84px)] leading-[0.9]">{a.name}</h1>
          <p className="mt-3 text-[21px] font-bold leading-tight">{a.tagline}</p>
          <p className="mt-2 text-[16px] leading-snug text-noche/80">{a.body}</p>
          {score ? (
            <p className="mt-5 flex items-end gap-3">
              <span className="numero text-[72px]">{score}</span>
              <span className="pb-2 text-[16px] font-extrabold">{dict.app.slides.final.score}</span>
            </p>
          ) : null}
        </section>
        <h2 className="display mt-8 text-[36px]">{dict.shared.question}</h2>
        <p className="mt-2 text-[17px] text-niebla">{dict.landing.sub}</p>
        <div className="mt-6">
          <CtaLink href={href(lang, "analyze")} size="xl" className="w-full">
            {dict.common.cta}
          </CtaLink>
        </div>
        <p className="mt-4 text-[14px] leading-snug text-bruma">{dict.landing.trust}</p>
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </>
  );
}
