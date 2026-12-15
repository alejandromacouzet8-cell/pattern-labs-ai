"use client";

// Pasos antes del Wrapped: sacar el chat de WhatsApp, leerlo y confirmar quién es quién.
import Link from "next/link";
import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { displayName, type AnalysisBundle, type ChatMode, type Locale, type PatternStrip as Strip } from "@/lib/chat";
import { fill, href, type Dict } from "@/lib/i18n";
import { externalBrowserUrl, type InApp, type Os } from "@/lib/client/device";
import { getAttribution } from "@/lib/client/track";
import type { Formatter } from "@/lib/client/format";
import { Button, buttonClass } from "@/components/ui/Button";
import { PatternStrip } from "@/components/ui/PatternStrip";
import { IconFile, IconLock } from "@/components/ui/icons";
import { Rich } from "./shared";

export function AppBar({ dict, locale, right }: { dict: Dict; locale: Locale; right?: ReactNode }) {
  return (
    <header className="flex items-center justify-between">
      <Link href={href(locale, "home")} className="display flex min-h-[44px] items-center whitespace-nowrap text-[22px] text-papel no-underline">
        {dict.common.brand}
      </Link>
      {right}
    </header>
  );
}

/* ------------------------------------------------------------------ exportar y elegir archivo */

export function ExportStep({
  dict,
  locale,
  os,
  inApp,
  error,
  notice,
  onFile,
  onSample,
}: {
  dict: Dict;
  locale: Locale;
  os: Os;
  inApp: InApp;
  error: string | null;
  notice: ReactNode;
  onFile: (file: File) => void;
  onSample: () => void;
}) {
  const t = dict.app;
  const [tab, setTab] = useState<"ios" | "android">(os === "android" ? "android" : "ios");
  const [adult, setAdult] = useState(false);
  const [needAdult, setNeedAdult] = useState(false);
  const [over, setOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const consent = useRef<HTMLLabelElement>(null);
  const id = useId();
  const steps = tab === "ios" ? t.stepsIos : t.stepsAndroid;
  // Al saltar al navegador del sistema se pierde la sesión: la campaña de origen viaja en el enlace.
  const [external, setExternal] = useState<string | null>(null);
  useEffect(() => {
    if (!inApp) return setExternal(null);
    try {
      const url = new URL(window.location.href);
      for (const [k, v] of Object.entries(getAttribution())) if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
      setExternal(externalBrowserUrl(os, url.href));
    } catch {
      setExternal(externalBrowserUrl(os));
    }
  }, [inApp, os]);

  const askConsent = () => {
    setNeedAdult(true);
    consent.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const pick = () => {
    if (!adult) {
      askConsent();
      return;
    }
    input.current?.click();
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!adult) {
      askConsent();
      return;
    }
    onFile(file);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main
      className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-5 pb-10 pt-3"
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <AppBar dict={dict} locale={locale} />
      <h1 className="display mt-5 text-[clamp(38px,11vw,52px)]">{t.exportTitle}</h1>
      <p className="mt-2 text-[16px] text-niebla">{t.exportDetected[os]}</p>

      {notice ? <div className="mt-4">{notice}</div> : null}

      {inApp ? (
        <div className="mt-4 rounded-2xl border-[1.5px] border-marca px-4 py-4">
          <p className="text-[16px] font-extrabold leading-snug">{t.inAppTitle[inApp === "tiktok" || inApp === "instagram" ? inApp : "other"]}</p>
          <p className="mt-1 text-[15px] leading-snug text-niebla">{t.inAppManual}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {external && os !== "desktop" ? (
              <a href={external} className={buttonClass("primary", "no-underline", "md")}>
                {t.inAppOpen[os]}
              </a>
            ) : null}
            <button type="button" onClick={copy} className={buttonClass("secondary", "", "md")}>
              {copied ? t.copied : t.copyLink}
            </button>
          </div>
        </div>
      ) : null}

      <div role="tablist" aria-label={t.exportTitle} className="mt-5 flex gap-2">
        {(["ios", "android"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`${id}-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`${id}-panel`}
            onClick={() => setTab(k)}
            className={`min-h-[44px] rounded-full border-[1.5px] px-5 text-[16px] font-bold ${tab === k ? "border-papel bg-papel text-noche" : "border-linea text-papel"}`}
          >
            {k === "ios" ? t.tabIos : t.tabAndroid}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`}>
      <ol className="mt-4 flex flex-col gap-3">
        {steps.map((step, i) => (
          <li key={`${tab}-${i}`} className="flex items-start gap-3 text-[17px] leading-snug">
            <span className="numero mt-[3px] flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-noche-3 text-[18px]">{i + 1}</span>
            <span>
              <Rich text={step} />
            </span>
          </li>
        ))}
      </ol>
      </div>

      <label ref={consent} className="mt-6 flex cursor-pointer items-start gap-3 text-[16px] leading-snug">
        <input
          type="checkbox"
          checked={adult}
          onChange={(e) => {
            setAdult(e.target.checked);
            if (e.target.checked) setNeedAdult(false);
          }}
          className="mt-[2px] h-6 w-6 shrink-0 accent-[#eeff41]"
        />
        <span>
          {t.adult}{" "}
          <Link href={href(locale, "privacy")} target="_blank" className="font-semibold text-papel underline underline-offset-4">
            {t.adultPrivacy}
          </Link>
        </span>
      </label>
      {needAdult ? (
        <p role="alert" className="mt-2 text-[15px] font-semibold text-roja">
          {t.adultRequired}
        </p>
      ) : null}

      {/* El botón principal se queda a la vista aunque la persona esté leyendo los pasos. */}
      <div className="pb-seguro sticky bottom-0 z-10 -mx-5 mt-4 bg-noche/95 px-5 pt-3 backdrop-blur">
        <div className={`rounded-[28px] ${over ? "outline outline-[3px] outline-offset-4 outline-marca" : ""}`}>
          <Button onClick={pick} className="w-full">
            <IconFile size={22} /> {over ? t.drop : t.pick}
          </Button>
        </div>
        <p className="mt-2 text-center text-[14px] text-bruma">{t.pickNote}</p>
      </div>
      <input
        ref={input}
        type="file"
        // En navegadores dentro de otra app el filtro por extensión puede bloquear el selector.
        accept={inApp ? undefined : ".zip,.txt,application/zip,text/plain"}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onFile(file);
        }}
      />

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl border-[1.5px] border-roja/70 bg-roja/10 px-4 py-3 text-[16px] leading-snug">
          {error}
        </p>
      ) : null}

      <p className="mt-6 flex items-start gap-3 text-[15px] leading-snug text-niebla">
        <span className="mt-[2px] shrink-0 text-verde">
          <IconLock size={18} />
        </span>
        {t.privacyShort}
      </p>

      <button type="button" onClick={onSample} className={buttonClass("ghost", "mt-4 self-start")}>
        {t.sampleLink}
      </button>
    </main>
  );
}

/* ------------------------------------------------------------------ leyendo */

export function ReadingStep({ dict, locale, zip, title }: { dict: Dict; locale: Locale; zip: boolean; title?: string }) {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-5 pb-10 pt-3">
      <AppBar dict={dict} locale={locale} />
      <div className="flex flex-1 flex-col justify-center" role="status" aria-live="polite">
        <div className="flex h-[120px] items-end gap-[3px]" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="pulso"
              style={{ flex: "1 1 0", height: `${28 + Math.round(Math.abs(Math.sin(i * 0.9)) * 78)}px`, background: i % 3 === 0 ? "var(--color-lila)" : "var(--color-marca)", borderRadius: 2, animationDelay: `${i * 45}ms` }}
            />
          ))}
        </div>
        <p className="display mt-6 text-[36px]">{title ?? (zip ? dict.app.readingZip : dict.app.reading)}</p>
        {title ? null : <p className="mt-2 text-[16px] text-niebla">{dict.app.readingNote}</p>}
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ confirmación */

export function ConfirmStep({
  dict,
  locale,
  fmt,
  bundle,
  strip,
  self,
  setSelf,
  mode,
  setMode,
  onStart,
  onBack,
  notice,
  sample,
}: {
  dict: Dict;
  locale: Locale;
  fmt: Formatter;
  bundle: AnalysisBundle;
  strip: Strip;
  self: number | null;
  setSelf: (i: number | null) => void;
  mode: ChatMode;
  setMode: (m: ChatMode) => void;
  onStart: () => void;
  onBack: () => void;
  notice: ReactNode;
  sample: boolean;
}) {
  const t = dict.app;
  const [more, setMore] = useState(false);
  const id = useId();
  const s = bundle.stats;
  const all = bundle.statsAll;
  const active = all.people.filter((p) => p.messages > 0).sort((x, y) => y.messages - x.messages);
  const group = bundle.mode === "grupo";
  const names = (more ? active : active.slice(0, group ? 6 : 2)).map((p) => ({ i: p.index, name: displayName(bundle.participants[p.index] ?? "") }));
  const since = fmt.date(all.first);
  const top = active[0];
  const windowTop = s.people.filter((p) => p.messages > 0).sort((x, y) => y.messages - x.messages)[0] ?? top;
  const topShare = windowTop ? windowTop.messages / Math.max(1, s.total) : 0;
  const modes: ChatMode[] = ["pareja", "ex", "crush", "amistad"];

  const cards: Array<{ big: string; text: string }> = [
    {
      big: `${Math.round(topShare * 100)}%`,
      text: windowTop && self === windowTop.index ? t.cardShareYou : fill(t.cardShare, { name: windowTop ? displayName(bundle.participants[windowTop.index] ?? "") : "" }),
    },
    { big: fmt.hour(s.peakHour), text: t.cardPeak },
    { big: fmt.n(s.longestStreak?.days ?? 0), text: t.cardStreak },
  ];

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-5 pb-10 pt-3">
      <AppBar
        dict={dict}
        locale={locale}
        right={
          <button type="button" onClick={onBack} className={buttonClass("ghost")}>
            {t.newChat}
          </button>
        }
      />
      {notice ? <div className="mt-3">{notice}</div> : null}

      <div className="mt-5">
        <PatternStrip strip={strip} height={88} label={group ? t.slides.intro.noteGroup : ""} second={group ? "var(--color-marca)" : undefined} />
      </div>
      <h1 className="display mt-5 text-[clamp(30px,8.5vw,40px)]">
        {group || active.length !== 2
          ? fill(t.confirmGroup, { total: fmt.n(all.total), count: active.length, since })
          : fill(t.confirmTwo, { total: fmt.n(all.total), a: names[0]?.name ?? "", b: names[1]?.name ?? "", since })}
      </h1>

      <ul className="mt-5 grid grid-cols-3 gap-2">
        {cards.map((c, i) => (
          <li key={i} className="aparecer rounded-2xl bg-noche-2 px-3 py-3" style={{ animationDelay: `${i * 120}ms` }}>
            <p className="numero text-[30px] text-marca">{c.big}</p>
            <p className="mt-2 text-[13px] leading-snug text-niebla">{c.text}</p>
          </li>
        ))}
      </ul>

      <fieldset className="mt-7">
        <legend className="text-[19px] font-extrabold">{t.who}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {names.map(({ i, name }) => (
            <label key={i} className={`flex min-h-[48px] cursor-pointer items-center rounded-full border-[1.5px] px-5 text-[16px] font-bold ${self === i ? "border-marca bg-marca text-noche" : "border-linea text-papel"}`}>
              <input type="radio" name={`${id}-who`} checked={self === i} onChange={() => setSelf(i)} className="sr-only" />
              {name}
            </label>
          ))}
          <label className={`flex min-h-[48px] cursor-pointer items-center rounded-full border-[1.5px] px-5 text-[16px] font-bold ${self === null ? "border-papel text-papel" : "border-linea text-niebla"}`}>
            <input type="radio" name={`${id}-who`} checked={self === null} onChange={() => setSelf(null)} className="sr-only" />
            {t.whoSkip}
          </label>
        </div>
        {group && !more && active.length > 6 ? (
          <button type="button" onClick={() => setMore(true)} className={buttonClass("ghost", "mt-1")}>
            {t.whoMore}
          </button>
        ) : null}
        {mode === "crush" && self === null ? <p className="mt-2 text-[14px] text-niebla">{t.slides.interest.needSelf}</p> : null}
      </fieldset>

      {group ? (
        <p className="mt-6 text-[16px] text-niebla">{t.modeGroupNote}</p>
      ) : (
        <fieldset className="mt-7">
          <legend className="text-[19px] font-extrabold">{t.modeQuestion}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {modes.map((m) => (
              <label key={m} className={`flex min-h-[48px] cursor-pointer items-center rounded-full border-[1.5px] px-5 text-[16px] font-bold ${mode === m ? "border-marca bg-marca text-noche" : "border-linea text-papel"}`}>
                <input type="radio" name={`${id}-mode`} checked={mode === m} onChange={() => setMode(m)} className="sr-only" />
                {dict.modes[m].name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-8">
        <Button onClick={onStart} className="w-full">
          {s.scope === "year" && s.year ? fill(t.startYear, { year: s.year }) : t.start}
        </Button>
        {sample ? null : <p className="mt-3 text-[13px] leading-snug text-bruma">{t.storedNote}</p>}
      </div>
    </main>
  );
}
