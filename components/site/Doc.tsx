// Página de texto largo: privacidad, términos, metodología y guías.
import type { ReactNode } from "react";
import type { Locale } from "@/lib/chat/types";
import type { DocPage } from "@/lib/content";
import { fill, type Dict } from "@/lib/i18n";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export function Doc({
  lang,
  dict,
  page,
  vars = {},
  current,
  updated,
  children,
}: {
  lang: Locale;
  dict: Dict;
  page: DocPage;
  vars?: Record<string, string>;
  current: Parameters<typeof SiteHeader>[0]["current"];
  updated?: string;
  children?: ReactNode;
}) {
  const t = (s: string) => fill(s, vars);
  return (
    <>
      <SiteHeader lang={lang} dict={dict} current={current} />
      <main className="mx-auto w-full max-w-[720px] px-5 pb-10 pt-8 sm:px-8">
        <h1 className="display m-0 text-[clamp(40px,11vw,64px)]">{page.title}</h1>
        <p className="mt-4 text-[19px] leading-snug text-niebla">{t(page.intro)}</p>
        {updated ? <p className="mt-2 text-[14px] text-bruma">{updated}</p> : null}
        {updated && dict.legal.referenceNote ? <p className="mt-1 text-[14px] text-bruma">{dict.legal.referenceNote}</p> : null}
        {page.sections.map((s) => (
          <section key={s.h} className="mt-10">
            <h2 className="display m-0 text-[30px]">{s.h}</h2>
            {s.p?.map((p, i) => (
              <p key={i} className="mt-3 max-w-[68ch] text-[17px] leading-relaxed text-niebla">
                {t(p)}
              </p>
            ))}
            {s.steps ? (
              <ol className="mt-4 flex list-none flex-col gap-3 p-0">
                {s.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-[17px] leading-snug text-niebla">
                    <span className="numero mt-[2px] flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-noche-3 text-[18px] text-papel">{i + 1}</span>
                    <span>{t(step)}</span>
                  </li>
                ))}
              </ol>
            ) : null}
            {s.list ? (
              <ul className="mt-4 flex list-none flex-col gap-3 p-0">
                {s.list.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[17px] leading-snug text-niebla">
                    <span className="mt-[10px] block h-[6px] w-[6px] shrink-0 rounded-full bg-marca" />
                    <span>{t(item)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {s.after?.map((p, i) => (
              <p key={i} className="mt-4 max-w-[68ch] text-[17px] leading-relaxed text-niebla">
                {t(p)}
              </p>
            ))}
          </section>
        ))}
        {children}
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </>
  );
}
