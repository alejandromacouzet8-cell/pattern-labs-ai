import Link from "next/link";
import type { Locale } from "@/lib/chat/types";
import { href, LOCALE_NAMES, LOCALES, type Dict } from "@/lib/i18n";

export function SiteHeader({ lang, dict, current = "home" }: { lang: Locale; dict: Dict; current?: Parameters<typeof href>[1] }) {
  return (
    <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between px-5 pt-seguro sm:px-8">
      <Link href={href(lang, "home")} className="display flex min-h-[44px] items-center whitespace-nowrap text-[22px] text-papel no-underline">
        {dict.common.brand}
      </Link>
      <nav aria-label={dict.common.language} className="flex items-center">
        {LOCALES.map((l) => (
          <Link
            key={l}
            href={href(l, current)}
            hrefLang={l}
            lang={l}
            title={LOCALE_NAMES[l]}
            aria-current={l === lang ? "true" : undefined}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-2 text-[14px] font-bold uppercase no-underline ${l === lang ? "text-papel" : "text-bruma"}`}
          >
            {l}
            <span className="sr-only">, {LOCALE_NAMES[l]}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
