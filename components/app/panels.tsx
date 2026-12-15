"use client";

// Paneles de la app: pago, compartir, recursos de ayuda y preguntas a la IA.
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { ChatMode, Locale } from "@/lib/chat";
import { fill, type Dict } from "@/lib/i18n";
import { ApiFailure, getOffer, startCheckout, type Offer } from "@/lib/client/api";
import type { Formatter } from "@/lib/client/format";
import { track } from "@/lib/client/track";
import type { Entitlement } from "@/lib/report/types";
import { COUNTRY_NAMES, INTERNATIONAL, RESOURCES, RESOURCES_VERIFIED_ON, isCountry, telHref, type CountryCode, type HelpLine } from "@/lib/safety/resources";
import { Button, buttonClass } from "@/components/ui/Button";
import { IconCheck, IconClose } from "@/components/ui/icons";
import type { CardSpec } from "./shared";

/* ------------------------------------------------------------------ pago */

export function PaywallPanel({
  dict,
  locale,
  mode,
  entitlement,
  onUseExisting,
  onBeforeCheckout,
  onKeepFree,
  canceled,
  hold,
}: {
  dict: Dict;
  locale: Locale;
  mode: ChatMode;
  /** Compra anterior con análisis disponibles (Pack 3 chats). */
  entitlement: Entitlement | null;
  onUseExisting: (() => void) | null;
  /** Se llama antes de salir a Stripe, para guardar dónde iba la persona. */
  onBeforeCheckout: () => Promise<void> | void;
  onKeepFree: (() => void) | null;
  canceled: boolean;
  /** Hay un pago sin confirmar: en lugar del botón de pagar se ofrece comprobarlo. */
  hold: { text: string; label: string; onCheck: () => void } | null;
}) {
  const t = dict.app.paywall;
  const [offer, setOffer] = useState<Offer | null>(null);
  const [failed, setFailed] = useState(false);
  const [plan, setPlan] = useState<string>("pro");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const group = useId();

  useEffect(() => {
    let alive = true;
    getOffer()
      .then((o) => {
        if (!alive) return;
        setOffer(o);
        setPlan((o.plans.find((p) => p.popular) ?? o.plans[0])?.id ?? "pro");
      })
      .catch(() => alive && setFailed(true));
    track("paywall_view", { mode, locale });
    return () => {
      alive = false;
    };
  }, [mode, locale]);

  // Si la persona vuelve de Stripe con "atrás", el navegador restaura la página tal como la dejó:
  // hay que soltar el botón para que pueda intentar de nuevo.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setOpening(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const selected = offer?.plans.find((p) => p.id === plan) ?? offer?.plans[0] ?? null;
  const left = entitlement ? entitlement.analysesAllowed - entitlement.analysesUsed : 0;

  const pay = async () => {
    if (!selected || opening) return;
    setOpening(true);
    setError(null);
    track("checkout_click", { mode, locale });
    try {
      await onBeforeCheckout();
      const { url } = await startCheckout(selected.id, locale);
      window.location.assign(url);
    } catch (err) {
      setOpening(false);
      setError(err instanceof ApiFailure && err.status === 0 ? dict.app.errors.network : t.unavailable);
    }
  };

  return (
    <section aria-labelledby={`${group}-title`}>
      <h2 id={`${group}-title`} className="display text-[clamp(32px,9.5vw,42px)]">
        {t.title}
      </h2>
      {canceled ? <p className="mt-3 rounded-2xl border border-linea bg-noche-2 px-4 py-3 text-[15px] text-niebla">{t.canceled}</p> : null}

      <p className="mt-5 text-[15px] font-semibold text-niebla">{t.includes}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {t.items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[16px] leading-snug">
            <span className="mt-[2px] shrink-0 text-marca">
              <IconCheck size={18} />
            </span>
            {item}
          </li>
        ))}
      </ul>

      {hold ? (
        <div className="mt-5 rounded-2xl border-[1.5px] border-marca px-4 py-4">
          <p className="text-[16px] font-semibold">{hold.text}</p>
          <Button onClick={hold.onCheck} className="mt-3 w-full">
            {hold.label}
          </Button>
        </div>
      ) : null}

      {!hold && entitlement && onUseExisting ? (
        <div className="mt-5 rounded-2xl border-[1.5px] border-marca px-4 py-4">
          <p className="text-[16px] font-semibold">{left > 0 ? fill(left === 1 ? t.existingOne : t.existing, { n: left }) : t.recoverTitle}</p>
          <Button variant={left > 0 ? "primary" : "secondary"} onClick={onUseExisting} className="mt-3 w-full">
            {left > 0 ? t.useExisting : t.recover}
          </Button>
        </div>
      ) : null}

      {!hold && offer && offer.plans.length > 1 ? (
        <div role="radiogroup" aria-labelledby={`${group}-title`} className="mt-5 flex flex-col gap-2">
          {offer.plans.map((p) => {
            const def = t.plans[p.id];
            const on = p.id === plan;
            return (
              <label key={p.id} className={`relative flex min-h-[64px] cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 ${on ? "border-marca bg-noche-2" : "border-linea"}`}>
                <input type="radio" name={group} value={p.id} checked={on} onChange={() => setPlan(p.id)} className="h-5 w-5 accent-[#eeff41]" />
                <span className="flex-1">
                  <span className="block text-[17px] font-extrabold leading-tight">{def.name}</span>
                  <span className="block text-[14px] leading-snug text-niebla">{def.body}</span>
                  {p.popular ? <span className="mt-1 inline-block rounded-full bg-marca px-2 py-[2px] text-[12px] font-extrabold text-noche">{t.popular}</span> : null}
                </span>
                <span className="display text-[24px] tabular-nums">{p.display}</span>
              </label>
            );
          })}
        </div>
      ) : null}

      <div className={hold ? "hidden" : "mt-5"}>
        {failed ? (
          <p role="alert" className="rounded-2xl border border-roja/70 bg-roja/10 px-4 py-3 text-[15px]">
            {t.unavailable}
          </p>
        ) : (
          <Button onClick={pay} disabled={!selected || opening} className="w-full">
            {opening ? t.opening : selected ? fill(t.cta, { price: selected.display }) : t.title}
          </Button>
        )}
        {error ? (
          <p role="alert" className="mt-3 text-[15px] text-roja">
            {error}
          </p>
        ) : null}
        <p className="mt-3 text-[14px] leading-snug text-niebla">{t.terms}</p>
        <p className="mt-1 text-[14px] leading-snug text-bruma">{t.methods}</p>
      </div>

      {onKeepFree ? (
        <button type="button" onClick={onKeepFree} className={buttonClass("ghost", "mt-2 w-full")}>
          {t.keepFree}
        </button>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------------ compartir */

export function ShareSheet({ card, link, dict, onClose, onShared }: { card: CardSpec; link: string; dict: Dict; onClose: () => void; onShared: () => void }) {
  const t = dict.app.shareSheet;
  const [url, setUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    fetch("/api/share", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(card) })
      .then(async (res) => {
        if (!res.ok) throw new Error("share");
        const blob = await res.blob();
        if (!alive) return;
        made = URL.createObjectURL(blob);
        setUrl(made);
        setFile(new File([blob], "pattern-labs-wrapped.png", { type: "image/png" }));
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [card]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const canShareFile = !!file && typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: `${t.text} ${link}` });
      onShared();
    } catch {
      // la persona canceló o el navegador no lo permite: queda la opción de guardar
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={t.title} className="pb-seguro max-h-[96dvh] w-full max-w-[440px] overflow-y-auto rounded-t-[28px] bg-noche-2 px-5 pt-4 text-papel sm:rounded-[28px]">
        <div className="flex items-center justify-between">
          <h2 className="display text-[28px]">{t.title}</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={dict.common.close} className="flex h-11 w-11 items-center justify-center rounded-full">
            <IconClose size={24} />
          </button>
        </div>
        <div className="mt-3 flex justify-center">
          {failed ? (
            <p role="alert" className="py-10 text-center text-[16px]">
              {t.error}
            </p>
          ) : url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={`${card.kicker} ${card.big}`} className="h-[46dvh] rounded-2xl" style={{ aspectRatio: "9 / 16" }} />
          ) : (
            <div className="pulso flex h-[46dvh] items-center justify-center rounded-2xl bg-noche-3 text-[15px] text-niebla" style={{ aspectRatio: "9 / 16" }}>
              {t.building}
            </div>
          )}
        </div>
        <p className="mt-3 text-center text-[14px] text-niebla">{t.hint}</p>
        <div className="mt-4 flex flex-col gap-2">
          {canShareFile ? (
            <Button onClick={share} className="w-full">
              {t.shareBtn}
            </Button>
          ) : null}
          {url ? (
            <a href={url} download="pattern-labs-wrapped.png" onClick={onShared} className={buttonClass(canShareFile ? "secondary" : "primary", "w-full no-underline")}>
              {t.download}
            </a>
          ) : null}
          {url && !canShareFile ? <p className="text-center text-[14px] text-bruma">{t.holdToSave}</p> : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ recursos de ayuda */

function Line({ label, line, callLabel, siteLabel, showNote }: { label: string; line: HelpLine; callLabel: string; siteLabel: string; showNote: boolean }) {
  return (
    <li className="rounded-2xl bg-noche px-4 py-3">
      {label.toLowerCase() === line.name.toLowerCase() ? null : <p className="text-[13px] font-semibold text-bruma">{label}</p>}
      <p className="mt-[2px] text-[17px] font-extrabold leading-tight">{line.name}</p>
      {line.hours ? <p className="text-[14px] text-niebla">{line.hours}</p> : null}
      {showNote && line.note ? <p className="mt-1 text-[14px] leading-snug text-niebla">{line.note}</p> : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {line.phone ? (
          <a href={telHref(line.phone)} className="inline-flex min-h-[44px] items-center rounded-full bg-papel px-4 text-[16px] font-extrabold text-noche no-underline">
            {fill(callLabel, { phone: line.phone })}
          </a>
        ) : null}
        {line.url ? (
          <a href={line.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-linea px-4 text-[15px] font-bold text-papel no-underline">
            {siteLabel}
          </a>
        ) : null}
      </div>
    </li>
  );
}

/** Tarjeta de cuidado: sobria, sin bromas, con las líneas del país de la persona. */
export function SafetyCard({ dict, locale, level, country, onCountry }: { dict: Dict; locale: Locale; level: 1 | 2; country: string | null; onCountry: (c: string) => void }) {
  const t = dict.app.safety;
  const code: CountryCode | null = isCountry(country) ? country : null;
  const res = code ? RESOURCES[code] : null;
  const id = useId();
  return (
    <section aria-labelledby={`${id}-t`} className="rounded-[24px] border-[1.5px] border-linea bg-noche-2 px-5 py-5 text-papel">
      <h2 id={`${id}-t`} className="text-[20px] font-extrabold leading-tight">
        {t.title}
      </h2>
      <p className="mt-2 text-[16px] leading-snug text-niebla">{level === 2 ? t.bodyStrong : t.body}</p>
      <p className="mt-3 text-[15px] font-semibold">{t.note}</p>

      <label htmlFor={`${id}-c`} className="mt-4 block text-[14px] font-semibold text-niebla">
        {t.country}
      </label>
      <select
        id={`${id}-c`}
        value={code ?? "INTL"}
        onChange={(e) => onCountry(e.target.value)}
        className="mt-1 min-h-[48px] w-full rounded-xl border-[1.5px] border-linea bg-noche px-3 text-[16px] text-papel"
      >
        {(Object.keys(COUNTRY_NAMES) as CountryCode[]).map((c) => (
          <option key={c} value={c}>
            {COUNTRY_NAMES[c]}
          </option>
        ))}
        <option value="INTL">{t.other}</option>
      </select>

      <ul className="mt-3 flex flex-col gap-2">
        {res?.emergency ? <Line label={t.emergency} line={res.emergency} callLabel={t.call} siteLabel={t.site} showNote={locale === "es"} /> : null}
        {res?.crisis ? <Line label={t.crisis} line={res.crisis} callLabel={t.call} siteLabel={t.site} showNote={locale === "es"} /> : null}
        {res?.violence ? <Line label={t.violence} line={res.violence} callLabel={t.call} siteLabel={t.site} showNote={locale === "es"} /> : null}
        {res?.extra?.map((x) => <Line key={x.name} label={t.violence} line={x} callLabel={t.call} siteLabel={t.site} showNote={locale === "es"} />)}
        {!res?.crisis ? (
          <Line label={t.crisis} line={{ name: INTERNATIONAL.crisis.name, phone: null, hours: null, url: INTERNATIONAL.crisis.url }} callLabel={t.call} siteLabel={t.site} showNote={false} />
        ) : null}
        {!res?.violence ? (
          <Line label={t.violence} line={{ name: INTERNATIONAL.violence.name, phone: null, hours: null, url: INTERNATIONAL.violence.url }} callLabel={t.call} siteLabel={t.site} showNote={false} />
        ) : null}
      </ul>

      <p className="mt-4 text-[13px] leading-snug text-bruma">{t.auto}</p>
      <p className="mt-2 text-[13px] leading-snug text-bruma">{t.device}</p>
      <p className="mt-2 text-[13px] leading-snug text-bruma">{fill(t.reviewed, { date: RESOURCES_VERIFIED_ON })}</p>
    </section>
  );
}

/* ------------------------------------------------------------------ preguntas a la IA */

export function AskBox({
  dict,
  mode,
  fmt,
  entitlement,
  questions,
  busy,
  error,
  onAsk,
}: {
  dict: Dict;
  mode: ChatMode;
  fmt: Formatter;
  entitlement: Entitlement | null;
  questions: Array<{ q: string; a: string }>;
  busy: boolean;
  error: string | null;
  onAsk: (question: string) => void;
}) {
  const t = dict.app.chat;
  const [value, setValue] = useState("");
  const id = useId();
  const coach = entitlement?.coachUntil && entitlement.coachUntil > Date.now() ? entitlement.coachUntil : null;
  const left = entitlement?.questionsLeft ?? 0;
  const can = !!entitlement && (left > 0 || !!coach);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (q.length < 3 || busy || !can) return;
    onAsk(q);
    setValue("");
  };

  return (
    <section aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="display text-[30px]">
        {t.title}
      </h2>
      <p className="mt-1 text-[15px] font-semibold text-niebla">
        {coach ? fill(t.coach, { date: fmt.date(coach) }) : left === 1 ? t.leftOne : left > 0 ? fill(t.left, { n: left }) : t.none}
      </p>

      {questions.length > 0 ? (
        <ol className="mt-4 flex flex-col gap-3">
          {questions.map((item, i) => (
            <li key={i} className="flex flex-col gap-2">
              <p className="burbuja-der ml-8 self-end bg-marca px-4 py-3 text-[16px] font-semibold leading-snug text-noche">{item.q}</p>
              <p className="burbuja mr-4 whitespace-pre-line border border-linea bg-noche-2 px-4 py-3 text-[16px] leading-snug">{item.a}</p>
            </li>
          ))}
        </ol>
      ) : null}
      {busy ? <p className="burbuja pulso mt-3 mr-4 inline-block border border-linea bg-noche-2 px-4 py-3 text-[16px]">{t.thinking}</p> : null}
      {error ? (
        <p role="alert" className="mt-3 text-[15px] text-roja">
          {error}
        </p>
      ) : null}

      {can ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {t.suggestions[mode].map((s) => (
              <button key={s} type="button" onClick={() => setValue(s)} className="min-h-[44px] rounded-full border-[1.5px] border-linea px-4 text-left text-[15px] font-semibold text-papel">
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="mt-3 flex flex-col gap-2">
            <label htmlFor={`${id}-q`} className="sr-only">
              {t.placeholder}
            </label>
            <textarea
              id={`${id}-q`}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              maxLength={500}
              rows={2}
              placeholder={t.placeholder}
              className="w-full rounded-2xl border-[1.5px] border-linea bg-noche-2 px-4 py-3 text-[16px] text-papel placeholder:text-bruma"
            />
            <Button type="submit" disabled={busy || value.trim().length < 3} className="w-full">
              {busy ? t.thinking : t.ask}
            </Button>
          </form>
        </>
      ) : null}
      <p className="mt-3 text-[13px] leading-snug text-bruma">{t.disclaimer}</p>
    </section>
  );
}
