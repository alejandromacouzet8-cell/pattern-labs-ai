import Link from "next/link";
import type { Locale } from "@/lib/chat/types";
import { fill, href, type Dict } from "@/lib/i18n";

export function SiteFooter({ lang, dict }: { lang: Locale; dict: Dict }) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const link = "flex min-h-[44px] items-center text-[15px] font-semibold text-niebla underline underline-offset-4";
  return (
    <footer className="mt-20 border-t-[1.5px] border-linea">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-5 px-5 py-10 pb-seguro sm:px-8">
        <span className="display text-[22px]">{dict.common.brand}</span>
        <p className="m-0 max-w-[62ch] text-[14px] leading-[1.5] text-bruma">{dict.landing.footerDisclaimer}</p>
        <nav className="flex flex-wrap gap-x-6">
          <Link href={href(lang, "privacy")} className={link}>
            {dict.nav.privacy}
          </Link>
          <Link href={href(lang, "terms")} className={link}>
            {dict.nav.terms}
          </Link>
          <Link href={href(lang, "method")} className={link}>
            {dict.nav.method}
          </Link>
          <Link href={href(lang, "guides")} className={link}>
            {dict.nav.guides}
          </Link>
          {email ? (
            <a href={`mailto:${email}`} className={link}>
              {dict.landing.footerContact}
            </a>
          ) : (
            <a href="https://www.instagram.com/patternlabsai" rel="noopener" className={link}>
              Instagram
            </a>
          )}
        </nav>
        <p className="m-0 text-[13px] text-bruma">{fill(dict.landing.footerRights, { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
