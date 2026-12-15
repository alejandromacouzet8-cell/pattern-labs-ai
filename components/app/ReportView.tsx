"use client";

// El reporte en una sola página: calificación explicada, patrones con evidencia y qué hacer.
import { useState, type ReactNode } from "react";
import { fill } from "@/lib/i18n";
import type { Report, ReportPattern } from "@/lib/report/types";
import { Button, buttonClass } from "@/components/ui/Button";
import { Flag, IconLock, IconShare, IconTrash } from "@/components/ui/icons";
import { AppBar } from "./steps";
import { finalScore, type SlideCtx } from "./shared";

type Filter = "all" | "mine" | "theirs" | "both";

function aboutIndex(about: string): number | null {
  if (/^[A-Z]$/.test(about)) return about.charCodeAt(0) - 65;
  const m = about.match(/^P(\d{1,3})$/);
  return m ? Number.parseInt(m[1], 10) - 1 : null;
}

function PatternCard({ p, ctx }: { p: ReportPattern; ctx: SlideCtx }) {
  const t = ctx.dict.app.report;
  const who = aboutIndex(p.about);
  const tone = p.category === "riesgo" ? "roja" : p.category === "fortaleza" ? "verde" : "neutra";
  return (
    <li className={`rounded-[22px] px-4 py-4 ${p.locked ? "bg-noche-2 text-niebla" : "border-[1.5px] border-linea bg-noche-2"}`}>
      <div className="flex items-start gap-3">
        <span className="mt-[3px] shrink-0">{p.locked ? <IconLock size={18} /> : <Flag tone={tone} size={18} />}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-bruma">
            {t.categories[p.category]}
            {who !== null && !ctx.people.group ? `: ${ctx.people.nameCap(who)}` : ""}
          </p>
          <h3 className="mt-[2px] text-[18px] font-extrabold leading-snug text-papel">{p.title}</h3>
          {p.locked ? (
            <p className="mt-1 text-[15px] leading-snug">{t.lockedPattern}</p>
          ) : (
            <>
              {p.body ? <p className="mt-2 text-[16px] leading-snug text-niebla">{p.body}</p> : null}
              {p.evidence ? (
                <p className="mt-3 text-[15px] leading-relaxed">
                  <span className="mr-2 text-[13px] font-semibold text-bruma">{t.evidence}</span>
                  <span className="marcado font-semibold">{p.evidence}</span>
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </li>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone?: "verde" | "roja" }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="display text-[28px]">{title}</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-[16px] leading-snug text-niebla">
            <span className="mt-[3px] shrink-0">{tone ? <Flag tone={tone} size={16} /> : <span className="mt-[7px] block h-[6px] w-[6px] rounded-full bg-marca" />}</span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReportView({
  ctx,
  proStatus,
  notice,
  paywall,
  ask,
  safety,
  onStory,
  onShare,
  onNew,
  onDelete,
  onRetryAi,
  deleted,
}: {
  ctx: SlideCtx;
  proStatus: "idle" | "building" | "failed";
  notice: ReactNode;
  paywall: ReactNode;
  ask: ReactNode;
  safety: ReactNode;
  onStory: () => void;
  onShare: (() => void) | null;
  onNew: () => void;
  onDelete: () => void;
  onRetryAi: () => void;
  deleted: boolean;
}) {
  const { dict, bundle, people, report, pro } = ctx;
  const t = dict.app.report;
  const [filter, setFilter] = useState<Filter>("all");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const canFilter = !people.group && people.self !== null;

  const visible = (report?.patterns ?? []).filter((p) => {
    // En modo sobrio no se muestran candados: ahí no se vende nada.
    if (ctx.sober && p.locked) return false;
    if (filter === "all" || !canFilter) return true;
    const who = aboutIndex(p.about);
    if (filter === "both") return who === null;
    if (filter === "mine") return who === people.self;
    return who !== null && who !== people.self;
  });

  const score = finalScore(bundle, report);
  const parts = bundle.derived.score.parts;
  const filters: Array<[Filter, string]> = [
    ["all", t.filterAll],
    ["mine", t.filterMine],
    ["theirs", fill(t.filterTheirs, { name: people.real(people.b) })],
    ["both", t.filterBoth],
  ];

  return (
    <main className="mx-auto w-full max-w-[640px] px-5 pb-16 pt-3">
      <AppBar
        dict={dict}
        locale={ctx.locale}
        right={<span className={`rounded-full px-3 py-1 text-[13px] font-extrabold ${pro ? "bg-marca text-noche" : "border border-linea text-niebla"}`}>{pro ? t.proBadge : t.freeBadge}</span>}
      />

      {notice ? <div className="mt-3">{notice}</div> : null}

      <p className="mt-5 text-[15px] font-semibold text-niebla">{ctx.label}</p>
      <h1 className="display mt-1 text-[clamp(34px,10vw,48px)]">{report?.headline || t.title}</h1>

      {!report ? (
        <div className="mt-5 rounded-2xl border border-linea bg-noche-2 px-4 py-4">
          <p className="text-[16px] leading-snug text-niebla">
            {ctx.ai === "loading" ? dict.app.aiWorking : ctx.ai === "rate" ? dict.app.errors.rate : ctx.sample ? dict.app.sampleNote : dict.app.errors.ai}
          </p>
          {ctx.ai === "failed" || ctx.ai === "rate" ? (
            <Button variant="secondary" onClick={onRetryAi} className="mt-3">
              {dict.common.retry}
            </Button>
          ) : null}
        </div>
      ) : null}

      {proStatus === "building" ? (
        <p role="status" className="pulso mt-5 rounded-2xl border border-marca px-4 py-3 text-[16px]">
          {dict.app.payment.proBuilding}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={onStory} className={buttonClass("secondary", "", "md")}>
          {t.seeStory}
        </button>
        {onShare ? (
          <button type="button" onClick={onShare} className={buttonClass("secondary", "", "md")}>
            <IconShare size={18} /> {dict.common.share}
          </button>
        ) : null}
      </div>

      {ctx.sober ? (
        <div className="mt-7">{safety}</div>
      ) : (
        <section className="mt-8 rounded-[24px] bg-marca px-5 py-5 text-noche sobre-claro">
          <h2 className="text-[17px] font-extrabold">{t.scoreTitle}</h2>
          <p className="numero mt-2 text-[96px]">{score}</p>
          <p className="mt-2 text-[14px] leading-snug text-noche/80">{dict.app.slides.final.scoreNote}</p>
          <dl className="mt-4 flex flex-col gap-3">
            {(Object.keys(parts) as Array<keyof typeof parts>).map((k) => (
              <div key={k}>
                <div className="flex items-baseline justify-between text-[15px] font-bold">
                  <dt>{t.scoreParts[k]}</dt>
                  <dd className="tabular-nums">{parts[k]}</dd>
                </div>
                <div className="mt-1 h-[10px] overflow-hidden rounded-full bg-noche/15" aria-hidden="true">
                  <div className="h-full rounded-full bg-noche" style={{ width: `${Math.max(3, parts[k])}%` }} />
                </div>
                <p className="mt-1 text-[13px] leading-snug text-noche/75">{t.scorePartsHelp[k]}</p>
              </div>
            ))}
          </dl>
        </section>
      )}

      {report && report.summary.length > 0 ? <List title={t.summaryTitle} items={report.summary} /> : null}

      {report ? (
        <section className="mt-8">
          <h2 className="display text-[28px]">{t.patternsTitle}</h2>
          {canFilter ? (
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t.patternsTitle}>
              {filters.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={filter === k}
                  onClick={() => setFilter(k)}
                  className={`min-h-[44px] rounded-full border-[1.5px] px-4 text-[15px] font-bold ${filter === k ? "border-papel bg-papel text-noche" : "border-linea text-papel"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
          <ul className="mt-3 flex flex-col gap-3">
            {visible.map((p, i) => (
              <PatternCard key={`${filter}-${i}`} p={p} ctx={ctx} />
            ))}
          </ul>
        </section>
      ) : null}

      {report && pro ? (
        <>
          <List title={t.strengthsTitle} items={report.strengths} tone="verde" />
          <List title={t.watchTitle} items={report.watch} tone="roja" />
          <List title={t.adviceTitle} items={report.advice} />
          {report.verdict ? (
            <section className="mt-8">
              <h2 className="display text-[28px]">{t.verdictTitle[bundle.mode]}</h2>
              <p className="burbuja mt-3 whitespace-pre-line border border-linea bg-noche-2 px-4 py-4 text-[16px] leading-relaxed">{report.verdict}</p>
            </section>
          ) : null}
        </>
      ) : null}

      {!pro && paywall && !ctx.sober ? (
        <div className="mt-10 rounded-[24px] border-[1.5px] border-linea px-5 py-6">
          <p className="mb-3 text-[15px] font-semibold text-niebla">{t.unlockTitle}</p>
          {paywall}
        </div>
      ) : null}

      {ask ? <div className="mt-10">{ask}</div> : null}

      {!ctx.sober && safety ? <div className="mt-10">{safety}</div> : null}

      {report ? (
        <p className="mt-8 text-[14px] leading-snug text-bruma">
          {report.coverage >= 0.995 ? t.coverageAll : fill(t.coverage, { pct: Math.max(1, Math.round(report.coverage * 100)) })} {t.model}
        </p>
      ) : null}
      <p className="mt-2 text-[14px] leading-snug text-bruma">{t.disclaimer}</p>

      <div className="mt-8 flex flex-col items-start gap-1 border-t border-linea pt-5">
        <button type="button" onClick={onNew} className={buttonClass("ghost")}>
          {dict.app.newChat}
        </button>
        {confirmDelete ? (
          <div role="alertdialog" aria-label={dict.app.deleteLocal} className="w-full rounded-2xl border-[1.5px] border-roja/70 px-4 py-4">
            <p className="text-[16px] leading-snug">{dict.app.deleteConfirm}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={onDelete} className={buttonClass("secondary", "", "md")}>
                {dict.app.deleteYes}
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className={buttonClass("ghost")}>
                {dict.app.deleteNo}
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className={buttonClass("ghost")}>
            <IconTrash size={18} /> {dict.app.deleteLocal}
          </button>
        )}
        {deleted ? (
          <p role="status" className="text-[14px] text-verde">
            {dict.app.deleted}
          </p>
        ) : (
          <p className="text-[13px] leading-snug text-bruma">{dict.app.storedNote}</p>
        )}
      </div>
    </main>
  );
}

export type { Report };
