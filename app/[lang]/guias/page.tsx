import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getContent } from "@/lib/content";
import { alternates, getDict, href, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const content = getContent(lang);
  const alt = alternates("guides");
  return { title: content.guidesTitle, description: content.guidesIntro, alternates: { canonical: alt.canonical(lang), languages: alt.languages } };
}

export default async function GuidesIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const content = getContent(lang);
  return (
    <>
      <SiteHeader lang={lang} dict={dict} current="guides" />
      <main className="mx-auto w-full max-w-[720px] px-5 pb-10 pt-8 sm:px-8">
        <h1 className="display m-0 text-[clamp(40px,11vw,64px)]">{content.guidesTitle}</h1>
        <p className="mt-4 text-[19px] leading-snug text-niebla">{content.guidesIntro}</p>
        <ul className="mt-8 flex list-none flex-col gap-3 p-0">
          {content.guides.map((g) => (
            <li key={g.slug}>
              <Link href={href(lang, "guides", `/${g.slug}`)} className="block rounded-[22px] border-[1.5px] border-linea bg-noche-2 px-5 py-5 text-papel no-underline">
                <span className="display block text-[26px] leading-[1]">{g.title}</span>
                <span className="mt-2 block text-[16px] leading-snug text-niebla">{g.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </>
  );
}
