import Link from "next/link";
import { IconCheck, IconLock } from "@/components/ui/icons";
import { PatternStrip } from "@/components/ui/PatternStrip";
import type { ChatMode, Locale } from "@/lib/chat/types";
import type { ExampleData } from "@/lib/example";
import { href, MODES, type Dict } from "@/lib/i18n";
import { CtaLink } from "./CtaLink";
import { DemoPhone } from "./DemoPhone";
import { PricingCards } from "./PricingCards";

const wrap = "mx-auto w-full max-w-[1120px] px-5 sm:px-8";
const h2 = "display m-0 text-[40px] sm:text-[56px]";

export function Hero({
  lang,
  dict,
  example,
  h1,
  sub,
  mode,
  points,
}: {
  lang: Locale;
  dict: Dict;
  example: ExampleData;
  h1: string;
  sub: string;
  mode?: ChatMode;
  points?: string[];
}) {
  const analyze = href(lang, "analyze") + (mode ? `?mode=${mode}` : "");
  return (
    <section className={`${wrap} grid gap-10 pb-6 pt-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14 lg:pt-14`}>
      <div className="flex flex-col gap-5">
        <h1 className="display m-0 text-[54px] leading-[0.92] sm:text-[84px] lg:text-[104px]">{h1}</h1>
        <p className="m-0 max-w-[36ch] text-[17px] text-niebla sm:text-[20px]">{sub}</p>
        {points && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[16px] text-niebla">
                <IconCheck size={20} className="mt-[3px] flex-none text-verde" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        )}
        <figure className="burbuja m-0 flex flex-col gap-3 bg-noche-2 p-4">
          <PatternStrip strip={example.strip} height={96} label={dict.landing.patternAlt} />
          <figcaption className="text-[14px] leading-[1.4] text-niebla">{dict.landing.patternCaption}</figcaption>
        </figure>
        <CtaLink href={analyze} mode={mode} className="min-h-[58px] w-full text-[19px] sm:w-fit sm:px-10">
          {dict.common.cta}
        </CtaLink>
        <p className="m-0 flex items-start gap-3 text-[14px] leading-[1.4] text-bruma">
          <IconLock size={20} className="mt-[1px] flex-none text-verde" />
          <span className="max-w-[46ch]">{dict.landing.trust}</span>
        </p>
        <nav aria-label={dict.landing.modesTitle} className="flex flex-wrap gap-[6px] pt-1">
          {MODES.map((m) => (
            <Link
              key={m}
              href={href(lang, m)}
              aria-current={m === mode ? "page" : undefined}
              className={`flex min-h-[44px] items-center rounded-full border-[1.5px] px-[13px] text-[14px] font-semibold no-underline ${m === mode ? "border-marca text-marca" : "border-linea text-papel"}`}
            >
              {dict.modes[m].name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="hidden lg:block">
        <DemoPhone example={example} dict={dict} lang={lang} />
      </div>
    </section>
  );
}

export function DemoSection({ lang, dict, example }: { lang: Locale; dict: Dict; example: ExampleData }) {
  return (
    <section className={`${wrap} mt-16 grid gap-8 lg:hidden`}>
      <div className="flex flex-col gap-3">
        <h2 className={h2}>{dict.landing.demoTitle}</h2>
        <p className="m-0 max-w-[44ch] text-niebla">{dict.landing.demoSub}</p>
      </div>
      <DemoPhone example={example} dict={dict} lang={lang} />
    </section>
  );
}

export function HowItWorks({ dict }: { dict: Dict }) {
  return (
    <section className={`${wrap} mt-20`}>
      <h2 className={h2}>{dict.landing.howTitle}</h2>
      <ol className="m-0 mt-8 grid list-none gap-3 p-0 md:grid-cols-3">
        {dict.landing.how.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-3 rounded-[26px] bg-noche-2 p-6">
            <span className="display flex h-11 w-11 items-center justify-center rounded-full bg-marca text-[24px] text-noche">{i + 1}</span>
            <h3 className="display m-0 text-[28px]">{step.title}</h3>
            <p className="m-0 text-[16px] text-niebla">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function WhatYouGet({ dict }: { dict: Dict }) {
  return (
    <section className={`${wrap} mt-20`}>
      <h2 className={h2}>{dict.landing.getTitle}</h2>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <div className="sobre-claro rounded-[26px] bg-papel p-6 text-noche">
          <h3 className="display m-0 text-[34px]">{dict.landing.freeTitle}</h3>
          <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
            {dict.landing.freeItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[16px]">
                <IconCheck size={20} className="mt-[3px] flex-none" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[26px] border-[2.5px] border-marca bg-noche-2 p-6">
          <h3 className="display m-0 text-[34px] text-marca">{dict.landing.proTitle}</h3>
          <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
            {dict.landing.proItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[16px] text-niebla">
                <IconCheck size={20} className="mt-[3px] flex-none text-marca" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mb-0 mt-5 text-[14px] text-bruma">{dict.landing.proNote}</p>
        </div>
      </div>
    </section>
  );
}

export function ModesGrid({ lang, dict }: { lang: Locale; dict: Dict }) {
  const fields = ["bg-marca text-noche", "bg-lila text-noche", "bg-papel text-noche", "bg-noche-3 text-papel", "bg-noche-2 text-papel border-[1.5px] border-linea"];
  return (
    <section className={`${wrap} mt-20`}>
      <h2 className={h2}>{dict.landing.modesTitle}</h2>
      <p className="mb-0 mt-3 text-niebla">{dict.landing.modesSub}</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {MODES.map((m, i) => (
          <Link key={m} href={href(lang, m)} className={`sobre-claro flex min-h-[150px] flex-col justify-between rounded-[26px] p-5 no-underline ${fields[i]}`}>
            <span className="text-[15px] font-bold">{dict.modes[m].name}</span>
            <span className="display text-[26px] leading-[0.95]">{dict.modes[m].h1}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function PrivacySection({ lang, dict }: { lang: Locale; dict: Dict }) {
  return (
    <section className={`${wrap} mt-20`}>
      <h2 className={h2}>{dict.landing.privacyTitle}</h2>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {dict.landing.privacyPoints.map((p) => (
          <div key={p.title} className="flex gap-4 rounded-[26px] bg-noche-2 p-6">
            <IconLock size={24} className="mt-1 flex-none text-verde" />
            <div>
              <h3 className="m-0 text-[19px] font-extrabold">{p.title}</h3>
              <p className="mb-0 mt-2 text-[16px] text-niebla">{p.body}</p>
            </div>
          </div>
        ))}
      </div>
      <Link href={href(lang, "privacy")} className="mt-5 inline-flex min-h-[44px] items-center text-[16px] font-bold text-marca underline underline-offset-4">
        {dict.landing.privacyLink}
      </Link>
    </section>
  );
}

export function Faq({ dict }: { dict: Dict }) {
  return (
    <section className={`${wrap} mt-20`}>
      <h2 className={h2}>{dict.landing.faqTitle}</h2>
      <div className="mt-8 flex flex-col gap-2">
        {dict.landing.faq.map((item) => (
          <details key={item.q} className="group rounded-[20px] bg-noche-2 px-5">
            <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-bold [&::-webkit-details-marker]:hidden">
              {item.q}
              <span aria-hidden="true" className="display text-[28px] text-marca transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mb-0 mt-0 max-w-[68ch] pb-5 text-[16px] text-niebla">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta({ lang, dict, mode }: { lang: Locale; dict: Dict; mode?: ChatMode }) {
  return (
    <section className={`${wrap} mt-20`}>
      <div className="sobre-claro burbuja flex flex-col gap-5 bg-marca p-7 text-noche sm:p-12">
        <h2 className="display m-0 text-[44px] sm:text-[72px]">{dict.landing.finalTitle}</h2>
        <p className="m-0 max-w-[40ch] text-[18px] font-medium">{dict.landing.finalSub}</p>
        <Link
          href={href(lang, "analyze") + (mode ? `?mode=${mode}` : "")}
          className="inline-flex min-h-[58px] w-full items-center justify-center rounded-full bg-noche px-10 text-[19px] font-extrabold text-marca no-underline sm:w-fit"
        >
          {dict.common.cta}
        </Link>
      </div>
    </section>
  );
}

export function PricingSection({ dict }: { dict: Dict }) {
  return (
    <section className={`${wrap} mt-20`}>
      <h2 className={h2}>{dict.landing.pricingTitle}</h2>
      <p className="mb-8 mt-3 text-niebla">{dict.landing.pricingSub}</p>
      <PricingCards
        labels={{
          freePlan: dict.landing.freePlan,
          freePlanPrice: dict.landing.freePlanPrice,
          freePlanBody: dict.landing.freePlanBody,
          popular: dict.app.paywall.popular,
          terms: dict.app.paywall.terms,
          plans: dict.app.paywall.plans,
        }}
      />
    </section>
  );
}
