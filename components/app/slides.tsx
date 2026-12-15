"use client";

// Las slides del Wrapped. Cada número sale del motor que corre en el navegador;
// la burbuja es la lectura de la IA cuando ya llegó.
import type { ReactNode } from "react";
import type { PersonStats } from "@/lib/chat";
import { fill } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { PatternStrip } from "@/components/ui/PatternStrip";
import { Flag, IconInfo, IconLock, IconShare } from "@/components/ui/icons";
import { CountUp, FIELD, cardStrip, finalScore, type CardSpec, type Field, type SlideCtx } from "./shared";

export type SlideId =
  | "intro"
  | "balance"
  | "ranking"
  | "hours"
  | "affection"
  | "laughs"
  | "awards"
  | "streak"
  | "emoji"
  | "initiative"
  | "response"
  | "ghost"
  | "investment"
  | "evolution"
  | "interest"
  | "patterns"
  | "paywall"
  | "final";

export interface SlideSpec {
  id: SlideId;
  locked: boolean;
}

const FIELD_OF: Record<SlideId, Field> = {
  intro: "noche",
  balance: "noche",
  ranking: "noche",
  hours: "lila",
  affection: "marca",
  laughs: "marca",
  awards: "papel",
  streak: "papel",
  emoji: "noche",
  initiative: "noche",
  response: "lila",
  ghost: "papel",
  investment: "noche",
  evolution: "noche",
  interest: "lila",
  patterns: "noche",
  paywall: "noche",
  final: "marca",
};

export function fieldFor(spec: SlideSpec, ctx: SlideCtx): Field {
  if (spec.locked) return "noche";
  if (spec.id === "final" && ctx.sober) return "noche";
  return FIELD_OF[spec.id];
}

/** Qué slides ve cada quien. Gratis: los números divertidos y dos adelantos con candado. */
export function buildSlides(ctx: Pick<SlideCtx, "bundle" | "pro" | "sample" | "sober" | "people">): SlideSpec[] {
  const { bundle, pro, sample, sober, people } = ctx;
  const mode = bundle.mode;
  const open = pro || sample;
  const out: SlideSpec[] = [];
  // En modo sobrio no hay adelantos con candado: no es momento de vender.
  const add = (id: SlideId, locked = false) => {
    if (locked && sober) return;
    out.push({ id, locked });
  };

  add("intro");
  if (people.group) {
    add("ranking");
    add("hours");
    if (bundle.derived.awards.length > 0) add("awards");
    add("streak");
    add("emoji");
    add("evolution", !open);
  } else {
    add("balance");
    add("hours");
    add(mode === "amistad" || mode === "crush" ? "laughs" : "affection");
    if (open) {
      add("initiative");
      add("response");
      add("ghost");
    } else {
      add("initiative", true);
    }
    add("streak");
    add("emoji");
    if (mode === "crush") add("interest");
    if (open) {
      if (bundle.derived.investment) add("investment");
      add("evolution");
    } else if (mode === "ex" || !bundle.derived.investment) {
      add("evolution", true);
    } else {
      add("investment", true);
    }
  }
  if (!sample) add("patterns");
  if (!open && !sober) add("paywall");
  add("final");
  return out;
}

/* ------------------------------------------------------------------ piezas */

function Shell({
  ctx,
  field,
  kicker,
  children,
  line,
  note,
}: {
  ctx: SlideCtx;
  field: Field;
  kicker: string;
  children: ReactNode;
  line?: string | null;
  note?: string;
}) {
  const f = FIELD[field];
  return (
    <div className={`flex min-h-full flex-col px-6 pb-6 pt-[92px] ${f.root}`}>
      {kicker ? <p className={`aparecer text-[19px] font-semibold ${f.soft}`}>{kicker}</p> : null}
      <div className="mt-3 flex flex-1 flex-col">{children}</div>
      {line ? (
        <p className={`burbuja aparecer mt-5 px-4 py-3 text-[16px] leading-snug ${f.bubble}`} style={{ animationDelay: "450ms" }}>
          {line}
        </p>
      ) : null}
      {note ? (
        <details data-notap className={`mt-3 text-[14px] ${f.soft}`}>
          <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-2 font-semibold underline underline-offset-4">
            <IconInfo size={16} /> {ctx.dict.app.howCalculated}
          </summary>
          <p className="pb-2 leading-snug">{note}</p>
        </details>
      ) : null}
    </div>
  );
}

function Big({ children, size = "xl" }: { children: ReactNode; size?: "xl" | "lg" | "md" }) {
  const cls = size === "xl" ? "text-[clamp(92px,33vw,164px)]" : size === "lg" ? "text-[clamp(72px,25vw,124px)]" : "text-[clamp(54px,17vw,84px)]";
  return <p className={`numero aparecer ${cls}`}>{children}</p>;
}

const Body = ({ children }: { children: ReactNode }) => (
  <p className="aparecer mt-3 text-[23px] font-bold leading-tight" style={{ animationDelay: "120ms" }}>
    {children}
  </p>
);

const Sub = ({ children, field }: { children: ReactNode; field: Field }) => (
  <p className={`aparecer mt-2 text-[17px] leading-snug ${FIELD[field].soft}`} style={{ animationDelay: "240ms" }}>
    {children}
  </p>
);

/** Dos filas comparadas con barra. El color distingue personas, nunca "bueno" o "malo". */
function Versus({
  ctx,
  field,
  rows,
}: {
  ctx: SlideCtx;
  field: Field;
  rows: Array<{ person: number; value: number; text: string }>;
}) {
  const f = FIELD[field];
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="aparecer mt-5 flex flex-col gap-3" style={{ animationDelay: "200ms" }}>
      {rows.map((r, i) => (
        <div key={r.person}>
          <div className="flex items-baseline justify-between gap-3 text-[16px] font-semibold">
            <span>{ctx.people.nameCap(r.person)}</span>
            <span className="tabular-nums">{r.text}</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full" style={{ background: f.track }}>
            <div className="h-full rounded-full" style={{ width: `${Math.max(3, (r.value / max) * 100)}%`, background: i === 0 ? f.a : f.b }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function person(ctx: SlideCtx, i: number): PersonStats {
  return ctx.bundle.stats.people[i] ?? ctx.bundle.stats.people[0];
}

const share = (x: number, y: number) => (x + y > 0 ? x / (x + y) : 0.5);

/* ------------------------------------------------------------------ slides gratis */

function Intro({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people, strip } = ctx;
  const s = bundle.stats;
  const t = dict.app.slides.intro;
  const year = s.scope === "year";
  return (
    <Shell
      ctx={ctx}
      field="noche"
      kicker={year ? t.kicker : t.kickerAll}
      line={ctx.report?.lines.intro}
      note={people.group ? t.noteGroup : fill(t.note, { a: people.real(people.a), b: people.real(people.b) })}
    >
      <Big>
        <span className="text-marca">
          <CountUp value={s.total} format={fmt.n} />
        </span>
      </Big>
      <p className="aparecer mt-1 text-[26px] font-extrabold">{t.unit}</p>
      <div className="mt-6">
        <PatternStrip
          strip={strip}
          height={120}
          firstPerson={people.group ? undefined : people.a}
          second={people.group ? "var(--color-marca)" : undefined}
          label={people.group ? t.noteGroup : fill(t.note, { a: people.real(people.a), b: people.real(people.b) })}
        />
      </div>
      <Sub field="noche">{fill(t.body, { perDay: fmt.n(s.perActiveDay), activeDays: fmt.n(s.activeDays) })}</Sub>
      {year && bundle.statsAll.total > s.total ? (
        <Sub field="noche">{fill(t.bodyAll, { since: fmt.date(bundle.statsAll.first), allTotal: fmt.n(bundle.statsAll.total) })}</Sub>
      ) : null}
    </Shell>
  );
}

function Balance({ ctx }: { ctx: SlideCtx }) {
  const { dict, fmt, people } = ctx;
  const t = dict.app.slides.balance;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  const sa = share(pa.messages, pb.messages);
  const leader = sa >= 0.5 ? people.a : people.b;
  const lead = Math.max(sa, 1 - sa);
  const f = FIELD.noche;
  const words = (p: PersonStats) =>
    people.isSelf(p.index) ? fill(t.wordsYou, { n: Math.round(p.avgWords) }) : fill(t.words, { name: people.real(p.index), n: Math.round(p.avgWords) });
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker} line={ctx.report?.lines.balance} note={t.note}>
      <Big>
        <span className="text-marca">
          <CountUp value={Math.round(lead * 100)} format={(n) => `${n}%`} />
        </span>
      </Big>
      <Body>{people.isSelf(leader) ? t.you : fill(t.other, { name: people.real(leader) })}</Body>
      <div className="aparecer mt-6" style={{ animationDelay: "220ms" }}>
        <div className="flex h-12 overflow-hidden rounded-full" role="img" aria-label={`${people.real(people.a)} ${Math.round(sa * 100)}%, ${people.real(people.b)} ${100 - Math.round(sa * 100)}%`}>
          <div style={{ width: `${Math.max(6, sa * 100)}%`, background: f.a }} />
          <div style={{ flex: 1, background: f.b }} />
        </div>
        <div className="mt-2 flex justify-between text-[16px] font-semibold">
          <span>
            {people.nameCap(people.a)} {Math.round(sa * 100)}%
          </span>
          <span>
            {people.nameCap(people.b)} {100 - Math.round(sa * 100)}%
          </span>
        </div>
      </div>
      <Sub field="noche">{words(pa)}</Sub>
      <Sub field="noche">{words(pb)}</Sub>
    </Shell>
  );
}

function Ranking({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people } = ctx;
  const t = dict.app.slides.ranking;
  const top = bundle.stats.people
    .filter((p) => p.messages > 0)
    .sort((x, y) => y.messages - x.messages)
    .slice(0, 5);
  const total = Math.max(1, bundle.stats.total);
  const first = top[0];
  if (!first) return null;
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker} line={ctx.report?.lines.balance} note={t.note}>
      <Big>
        <span className="text-marca">
          <CountUp value={Math.round((first.messages / total) * 100)} format={(n) => `${n}%`} />
        </span>
      </Big>
      <Body>{fill(t.body, { name: people.real(first.index) })}</Body>
      <div className="aparecer mt-5 flex flex-col gap-3" style={{ animationDelay: "200ms" }}>
        {top.map((p, i) => (
          <div key={p.index}>
            <div className="flex items-baseline justify-between gap-3 text-[16px] font-semibold">
              <span>{people.nameCap(p.index)}</span>
              <span className="tabular-nums">{fmt.n(p.messages)}</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-noche-3">
              <div className="h-full rounded-full" style={{ width: `${Math.max(3, (p.messages / first.messages) * 100)}%`, background: i === 0 ? "var(--color-marca)" : "var(--color-lila)" }} />
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Hours({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt } = ctx;
  const s = bundle.stats;
  const t = dict.app.slides.hours;
  const max = Math.max(1, ...s.hours);
  const f = FIELD.lila;
  return (
    <Shell ctx={ctx} field="lila" kicker={t.kicker} line={ctx.report?.lines.hours} note={t.note}>
      <Big size="lg">{fmt.hour(s.peakHour)}</Big>
      <Body>{t.body}</Body>
      <div className="aparecer mt-6" style={{ animationDelay: "220ms" }}>
        <div className="flex h-[96px] items-end gap-[3px]" aria-hidden="true">
          {s.hours.map((n, h) => (
            <span
              key={h}
              className="barra"
              style={{ flex: "1 1 0", height: `${Math.max(4, (n / max) * 96)}px`, background: h === s.peakHour ? f.a : f.b, borderRadius: 2, animationDelay: `${h * 14}ms` }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[13px] font-semibold opacity-80">
          <span>{fmt.hour(0)}</span>
          <span>{fmt.hour(6)}</span>
          <span>{fmt.hour(12)}</span>
          <span>{fmt.hour(18)}</span>
          <span>{fmt.hour(23)}</span>
        </div>
      </div>
      {s.nightShare >= 0.04 ? <Sub field="lila">{fill(t.night, { pct: fmt.pct(s.nightShare) })}</Sub> : null}
      <Sub field="lila">{fill(t.weekday, { day: dict.common.weekdaysPlural[s.peakWeekday] ?? "" })}</Sub>
    </Shell>
  );
}

function Affection({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people } = ctx;
  const t = dict.app.slides.affection;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  const total = pa.love + pb.love;
  const first = bundle.statsAll.firstLove;
  return (
    <Shell ctx={ctx} field="marca" kicker={t.kicker} line={ctx.report?.lines.affection} note={t.note}>
      <Big>
        <CountUp value={total} format={fmt.n} />
      </Big>
      <Body>{t.body}</Body>
      {total >= 3 ? (
        <Versus
          ctx={ctx}
          field="marca"
          rows={[
            { person: people.a, value: pa.love, text: fmt.n(pa.love) },
            { person: people.b, value: pb.love, text: fmt.n(pb.love) },
          ]}
        />
      ) : (
        <Sub field="marca">{t.none}</Sub>
      )}
      {first && total >= 3 ? (
        <Sub field="marca">
          {people.isSelf(first.by) ? fill(t.firstYou, { date: fmt.date(first.ts) }) : fill(t.first, { name: people.real(first.by), date: fmt.date(first.ts) })}
        </Sub>
      ) : null}
    </Shell>
  );
}

function Laughs({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people } = ctx;
  const t = dict.app.slides.laughs;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  const total = pa.laughs + pb.laughs;
  const every = bundle.stats.laughShare > 0.02 ? Math.max(2, Math.round(1 / bundle.stats.laughShare)) : null;
  return (
    <Shell ctx={ctx} field="marca" kicker={t.kicker} line={ctx.report?.lines.affection} note={t.note}>
      <Big>
        <CountUp value={total} format={fmt.n} />
      </Big>
      <Body>{t.body}</Body>
      <Versus
        ctx={ctx}
        field="marca"
        rows={[
          { person: people.a, value: pa.laughs, text: fmt.n(pa.laughs) },
          { person: people.b, value: pb.laughs, text: fmt.n(pb.laughs) },
        ]}
      />
      {every ? <Sub field="marca">{fill(t.share, { n: every })}</Sub> : null}
    </Shell>
  );
}

const PCT_AWARDS = new Set(["buho", "madrugador", "risas", "pregunton"]);

function Awards({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people } = ctx;
  const t = dict.app.slides.awards;
  return (
    <Shell ctx={ctx} field="papel" kicker={t.kicker} note={t.note}>
      <ul className="mt-2 flex flex-col gap-3">
        {bundle.derived.awards.slice(0, 5).map((aw, i) => {
          const def = dict.awards[aw.id];
          const body = fill(def.body, PCT_AWARDS.has(aw.id) ? { pct: fmt.pct(aw.value) } : { n: fmt.n(aw.value) });
          return (
            <li key={aw.id} className="aparecer rounded-2xl bg-noche px-4 py-3 text-papel" style={{ animationDelay: `${i * 110}ms` }}>
              <p className="text-[14px] font-semibold text-niebla">{def.name}</p>
              <p className="display mt-1 text-[30px] text-marca">{people.real(aw.person)}</p>
              <p className="mt-1 text-[15px] text-niebla">{body}</p>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

function Streak({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt } = ctx;
  const s = bundle.stats;
  const t = dict.app.slides.streak;
  const streak = s.longestStreak;
  return (
    <Shell ctx={ctx} field="papel" kicker={t.kicker} line={ctx.report?.lines.streak} note={t.note}>
      <Big>
        <CountUp value={streak?.days ?? 0} format={fmt.n} />
      </Big>
      <Body>{t.body}</Body>
      {streak ? <Sub field="papel">{fill(t.range, { from: fmt.dateShortIso(streak.from), to: fmt.dateShortIso(streak.to) })}</Sub> : null}
      {s.peakDay ? <Sub field="papel">{fill(t.record, { date: fmt.dateShortIso(s.peakDay.date), n: fmt.n(s.peakDay.count) })}</Sub> : null}
    </Shell>
  );
}

function Emoji({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people } = ctx;
  const t = dict.app.slides.emoji;
  const top = bundle.stats.topEmojis[0];
  const favorites = (people.group ? [] : [people.a, people.b])
    .map((i) => ({ i, emoji: person(ctx, i).topEmojis[0]?.[0] }))
    .filter((x): x is { i: number; emoji: string } => !!x.emoji);
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker} line={ctx.report?.lines.emoji} note={t.note}>
      {top ? (
        <>
          <p className="aparecer text-[clamp(96px,34vw,150px)] leading-none" aria-label={top[0]}>
            {top[0]}
          </p>
          <Body>{fill(t.body, { n: fmt.n(top[1]) })}</Body>
          {favorites.map(({ i, emoji }) => (
            <Sub key={i} field="noche">
              {people.isSelf(i) ? fill(t.perYou, { emoji }) : fill(t.per, { name: people.real(i), emoji })}
            </Sub>
          ))}
          {bundle.stats.topEmojis.length > 1 ? (
            <p className="aparecer mt-5 flex flex-wrap gap-2 text-[30px]" style={{ animationDelay: "300ms" }} aria-hidden="true">
              {bundle.stats.topEmojis.slice(1, 6).map(([e]) => (
                <span key={e}>{e}</span>
              ))}
            </p>
          ) : null}
        </>
      ) : (
        <Body>{t.none}</Body>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ slides Pro */

function Initiative({ ctx }: { ctx: SlideCtx }) {
  const { dict, fmt, people } = ctx;
  const t = dict.app.slides.initiative;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  const sa = share(pa.initiations, pb.initiations);
  const leader = sa >= 0.5 ? people.a : people.b;
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker} line={ctx.report?.lines.initiative} note={t.note}>
      <Big>
        <span className="text-marca">
          <CountUp value={Math.round(Math.max(sa, 1 - sa) * 100)} format={(n) => `${n}%`} />
        </span>
      </Big>
      <Body>{people.isSelf(leader) ? t.you : fill(t.other, { name: people.real(leader) })}</Body>
      <Versus
        ctx={ctx}
        field="noche"
        rows={[
          { person: people.a, value: pa.initiations, text: fmt.n(pa.initiations) },
          { person: people.b, value: pb.initiations, text: fmt.n(pb.initiations) },
        ]}
      />
    </Shell>
  );
}

function Response({ ctx }: { ctx: SlideCtx }) {
  const { dict, fmt, people } = ctx;
  const t = dict.app.slides.response;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  // Si sé quién eres, el número grande es de la otra persona; si no, de quien tarda más.
  const main = people.self !== null ? pb : (pa.replyMedianSec ?? 0) >= (pb.replyMedianSec ?? 0) ? pa : pb;
  const other = main === pa ? pb : pa;
  const fast = [pa, pb].filter((p) => p.fastReplyShare !== null && p.fastReplyShare >= 0.2);
  return (
    <Shell ctx={ctx} field="lila" kicker={t.kicker} line={ctx.report?.lines.response} note={t.note}>
      <Big size="lg">{fmt.duration(main.replyMedianSec)}</Big>
      <Body>{people.isSelf(main.index) ? t.bodyYou : fill(t.body, { name: people.real(main.index) })}</Body>
      <Sub field="lila">
        {people.isSelf(other.index)
          ? fill(t.otherYou, { time: fmt.duration(other.replyMedianSec) })
          : fill(t.other, { name: people.real(other.index), time: fmt.duration(other.replyMedianSec) })}
      </Sub>
      {fast.map((p) => (
        <Sub key={p.index} field="lila">
          {people.isSelf(p.index)
            ? fill(t.fastYou, { pct: fmt.pct(p.fastReplyShare ?? 0) })
            : fill(t.fast, { name: people.real(p.index), pct: fmt.pct(p.fastReplyShare ?? 0) })}
        </Sub>
      ))}
    </Shell>
  );
}

function Ghost({ ctx }: { ctx: SlideCtx }) {
  const { dict, fmt, people } = ctx;
  const t = dict.app.slides.ghost;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  const main = pa.unanswered >= pb.unanswered ? pa : pb;
  const quiet = pa.unanswered + pb.unanswered < 2 && pa.doubleTexts + pb.doubleTexts < 3;
  return (
    <Shell ctx={ctx} field="papel" kicker={t.kicker} line={ctx.report?.lines.ghost} note={t.note}>
      {quiet ? (
        <Body>{t.none}</Body>
      ) : (
        <>
          <Big>
            <CountUp value={main.unanswered} format={fmt.n} />
          </Big>
          <Body>{people.isSelf(main.index) ? t.bodyYou : fill(t.body, { name: people.real(main.index) })}</Body>
          {[pa, pb]
            .filter((p) => p.doubleTexts > 0)
            .map((p) => (
              <Sub key={p.index} field="papel">
                {people.isSelf(p.index) ? fill(t.doubleYou, { n: fmt.n(p.doubleTexts) }) : fill(t.double, { name: people.real(p.index), n: fmt.n(p.doubleTexts) })}
              </Sub>
            ))}
        </>
      )}
    </Shell>
  );
}

function Investment({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, people } = ctx;
  const t = dict.app.slides.investment;
  const inv = bundle.derived.investment;
  if (!inv) return null;
  const f = FIELD.noche;
  const even = inv.gap < 8;
  const va = inv.byPerson[people.a] ?? 50;
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker} line={ctx.report?.lines.investment} note={t.note}>
      <p className="display aparecer text-[clamp(40px,12vw,56px)] text-marca">
        {even ? t.even : people.isSelf(inv.leader) ? t.bodyYou : fill(t.body, { name: people.real(inv.leader) })}
      </p>
      <div className="aparecer mt-5" style={{ animationDelay: "160ms" }}>
        <div className="flex h-10 overflow-hidden rounded-full" role="img" aria-label={`${people.real(people.a)} ${va}, ${people.real(people.b)} ${100 - va}`}>
          <div style={{ width: `${Math.max(6, va)}%`, background: f.a }} />
          <div style={{ flex: 1, background: f.b }} />
        </div>
        <div className="mt-2 flex justify-between text-[16px] font-semibold">
          <span>
            {people.nameCap(people.a)} {va}
          </span>
          <span>
            {people.nameCap(people.b)} {100 - va}
          </span>
        </div>
      </div>
      <ul className="aparecer mt-5 flex flex-col gap-2" style={{ animationDelay: "280ms" }}>
        {inv.factors.map((fac) => {
          const x = fac.byPerson[people.a] ?? 50;
          return (
            <li key={fac.key} className="text-[14px]">
              <span className="font-semibold text-niebla">{t.factors[fac.key]}</span>
              <div className="mt-1 flex h-2 overflow-hidden rounded-full">
                <div style={{ width: `${Math.max(4, x)}%`, background: f.a }} />
                <div style={{ flex: 1, background: f.b }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

function Evolution({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, fmt, people } = ctx;
  const s = bundle.stats;
  const t = dict.app.slides.evolution;
  const change = s.trend?.change ?? 0;
  const headline = Math.abs(change) < 0.1 ? t.flat : fill(change > 0 ? t.up : t.down, { pct: Math.min(999, Math.round(Math.abs(change) * 100)) });
  const months = s.months.slice(-14);
  const max = Math.max(1, ...months.map((m) => m.total));
  const peak = months.reduce<(typeof months)[number] | null>((best, m) => (!best || m.total > best.total ? m : best), null);
  const silence = s.longestSilence;
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker} line={ctx.report?.lines.evolution} note={t.note}>
      <p className="display aparecer text-[clamp(40px,12vw,56px)] text-marca">{headline}</p>
      <div className="aparecer mt-6" style={{ animationDelay: "180ms" }}>
        <div className="flex h-[110px] items-end gap-[5px]" aria-hidden="true">
          {months.map((m, i) => (
            <span
              key={m.ym}
              className="barra"
              style={{ flex: "1 1 0", height: `${Math.max(4, (m.total / max) * 110)}px`, background: peak && m.ym === peak.ym ? "var(--color-marca)" : "var(--color-lila)", borderRadius: 3, animationDelay: `${i * 40}ms` }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[13px] font-semibold text-bruma">
          <span>{months[0] ? fmt.monthIso(months[0].ym) : ""}</span>
          <span>{months.length > 1 ? fmt.monthIso(months[months.length - 1].ym) : ""}</span>
        </div>
      </div>
      {peak ? <Sub field="noche">{fill(t.peakMonth, { month: fmt.monthIso(peak.ym) })}</Sub> : null}
      {silence && silence.days >= 3 && !people.group ? (
        <Sub field="noche">
          {fill(people.isSelf(silence.brokenBy) ? t.silenceYou : t.silence, {
            days: fmt.n(silence.days),
            from: fmt.dateShortIso(silence.from),
            to: fmt.dateShortIso(silence.to),
            name: people.real(silence.brokenBy),
          })}
        </Sub>
      ) : null}
    </Shell>
  );
}

function Interest({ ctx }: { ctx: SlideCtx }) {
  const { bundle, dict, people } = ctx;
  const t = dict.app.slides.interest;
  const interest = bundle.derived.interest;
  if (!interest) {
    return (
      <Shell ctx={ctx} field="lila" kicker={t.kicker}>
        <Body>{t.needSelf}</Body>
      </Shell>
    );
  }
  return (
    <Shell ctx={ctx} field="lila" kicker={t.kicker} note={t.note}>
      <Big>
        <CountUp value={interest.value} format={(n) => String(n)} />
      </Big>
      <Body>{fill(t.body, { name: people.real(interest.of) })}</Body>
      <div className="aparecer mt-5 h-4 overflow-hidden rounded-full" style={{ background: FIELD.lila.track, animationDelay: "200ms" }} aria-hidden="true">
        <div className="h-full rounded-full" style={{ width: `${interest.value}%`, background: FIELD.lila.a }} />
      </div>
      <p className="display aparecer mt-5 text-[34px]" style={{ animationDelay: "320ms" }}>
        {t.levels[interest.level]}
      </p>
    </Shell>
  );
}

/* ------------------------------------------------------------------ adelanto con candado */

function teaser(spec: SlideSpec, ctx: SlideCtx): string {
  const { dict, fmt, people, bundle } = ctx;
  const s = dict.app.slides;
  const pa = person(ctx, people.a);
  const pb = person(ctx, people.b);
  switch (spec.id) {
    case "initiative": {
      const sa = share(pa.initiations, pb.initiations);
      const top = Math.max(sa, 1 - sa);
      return top < 0.58 ? s.initiative.teaserEven : fill(s.initiative.teaser, { pct: Math.round(top * 100) });
    }
    case "response": {
      const x = pa.replyMedianSec;
      const y = pb.replyMedianSec;
      if (x && y) return fill(s.response.teaser, { ratio: Math.max(2, Math.round(Math.max(x, y) / Math.max(1, Math.min(x, y)))) });
      return s.response.kicker;
    }
    case "ghost":
      return fill(s.ghost.teaser, { n: fmt.n(pa.unanswered + pb.unanswered) });
    case "investment":
      return bundle.derived.investment && bundle.derived.investment.gap >= 10 ? s.investment.teaser : s.investment.teaserEven;
    case "evolution": {
      const change = bundle.stats.trend?.change ?? 0;
      return Math.abs(change) >= 0.1 ? fill(s.evolution.teaser, { pct: Math.min(999, Math.round(Math.abs(change) * 100)) }) : s.evolution.teaserFlat;
    }
    default:
      return "";
  }
}

function Locked({ spec, ctx, onUnlock }: { spec: SlideSpec; ctx: SlideCtx; onUnlock: () => void }) {
  const { dict } = ctx;
  const kicker = (dict.app.slides as Record<string, { kicker?: string }>)[spec.id]?.kicker ?? "";
  return (
    <Shell ctx={ctx} field="noche" kicker={kicker}>
      <p className="display aparecer text-[clamp(36px,11vw,52px)]">{teaser(spec, ctx)}</p>
      <div className="aparecer mt-8 flex flex-col gap-3" style={{ animationDelay: "200ms" }} aria-hidden="true">
        {[72, 44].map((w, i) => (
          <div key={i} className="h-10 overflow-hidden rounded-full bg-noche-3">
            <div className="pulso h-full rounded-full bg-linea" style={{ width: `${w}%`, animationDelay: `${i * 300}ms` }} />
          </div>
        ))}
      </div>
      <p className="aparecer mt-6 text-[16px] leading-snug text-niebla" style={{ animationDelay: "320ms" }}>
        {dict.app.paywall.lockedAlso}
      </p>
      <div className="mt-auto pt-8">
        <p className="mb-3 flex items-center gap-2 text-[16px] font-semibold text-niebla">
          <IconLock size={18} /> {dict.app.paywall.locked}
        </p>
        <Button onClick={onUnlock} className="w-full">
          {dict.app.paywall.unlock}
        </Button>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ patrones de la IA */

function Patterns({ ctx, onUnlock, onReport, onRetry }: { ctx: SlideCtx; onUnlock: () => void; onReport: () => void; onRetry: () => void }) {
  const { dict, report } = ctx;
  const t = dict.app.slides.patterns;
  if (!report) {
    const failed = ctx.ai === "failed" || ctx.ai === "rate";
    return (
      <Shell ctx={ctx} field="noche" kicker={t.kicker}>
        <p className="display text-[clamp(34px,10vw,48px)]">{failed ? t.failed : t.waiting}</p>
        {failed ? (
          <>
            <p className="mt-4 text-[17px] text-niebla">{ctx.ai === "rate" ? dict.app.errors.rate : dict.app.errors.ai}</p>
            <div className="mt-6">
              <Button variant="secondary" onClick={onRetry}>
                {dict.common.retry}
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="mt-8 flex flex-col gap-3" aria-hidden="true">
              {[88, 64, 76].map((w, i) => (
                <div key={i} className="pulso h-14 rounded-2xl bg-noche-2" style={{ width: `${w}%`, animationDelay: `${i * 250}ms` }} />
              ))}
            </div>
            <p className="mt-6 text-[15px] text-bruma">{dict.app.aiWorking}</p>
          </>
        )}
      </Shell>
    );
  }
  const risk = report.patterns.filter((p) => p.category === "riesgo").length;
  const n = report.patterns.length;
  const title = risk === 0 ? fill(t.title, { n }) : risk === 1 ? fill(t.titleRiskOne, { n }) : fill(t.titleRisk, { n, r: risk });
  return (
    <Shell ctx={ctx} field="noche" kicker={t.kicker}>
      <p className="display aparecer text-[clamp(32px,9.5vw,44px)]">{title}</p>
      <ul className="mt-5 flex flex-col gap-2">
        {report.patterns.map((p, i) => (
          <li
            key={i}
            className={`aparecer flex items-start gap-3 rounded-2xl px-4 py-3 ${p.locked ? "bg-noche-2 text-niebla" : "border border-linea bg-noche-2"}`}
            style={{ animationDelay: `${120 + i * 70}ms` }}
          >
            <span className="mt-[2px] shrink-0">
              {p.locked ? <IconLock size={18} /> : <Flag tone={p.category === "riesgo" ? "roja" : p.category === "fortaleza" ? "verde" : "neutra"} size={18} />}
            </span>
            <span className="text-[16px] font-semibold leading-snug">{p.title}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-3">
        {ctx.pro ? (
          <Button onClick={onReport} className="w-full">
            {dict.app.slides.final.seeReport}
          </Button>
        ) : ctx.sober ? null : (
          <Button onClick={onUnlock} className="w-full">
            {dict.app.paywall.unlock}
          </Button>
        )}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ final */

function Final({ ctx, onShare, onReport, onRestart, safety }: { ctx: SlideCtx; onShare: () => void; onReport: () => void; onRestart: () => void; safety: ReactNode }) {
  const { bundle, dict, people, report } = ctx;
  const t = dict.app.slides.final;
  if (ctx.sober) {
    return (
      <Shell ctx={ctx} field="noche" kicker="">
        <p className="display text-[clamp(34px,10vw,46px)]">{t.sober}</p>
        <p className="mt-4 text-[17px] leading-snug text-niebla">{t.soberBody}</p>
        <div className="mt-5" data-notap>
          {safety}
        </div>
        <div className="mt-6">
          <Button variant="secondary" onClick={onReport} className="w-full">
            {t.seeReport}
          </Button>
        </div>
      </Shell>
    );
  }
  const arch = dict.archetypes[bundle.derived.archetype as keyof typeof dict.archetypes] ?? dict.archetypes.ritmo;
  const score = finalScore(bundle, report);
  return (
    <Shell ctx={ctx} field="marca" kicker={people.group ? t.kickerGroup : t.kicker} line={report?.archetypeLine || null}>
      <p className="display aparecer text-[clamp(56px,18vw,92px)] leading-[0.9]">{arch.name}</p>
      <p className="aparecer mt-3 text-[22px] font-bold leading-tight" style={{ animationDelay: "140ms" }}>
        {arch.tagline}
      </p>
      <p className="aparecer mt-2 text-[17px] leading-snug text-noche/80" style={{ animationDelay: "240ms" }}>
        {arch.body}
      </p>
      <div className="aparecer mt-6 flex items-end gap-3" style={{ animationDelay: "340ms" }}>
        <p className="numero text-[84px]">{score}</p>
        <div className="pb-2">
          <p className="text-[17px] font-extrabold">{t.score}</p>
          <p className="max-w-[210px] text-[13px] leading-snug text-noche/80">{t.scoreNote}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {ctx.sample ? (
          <Button variant="ink" onClick={onRestart} className="w-full">
            {dict.app.sampleCta}
          </Button>
        ) : (
          <>
            <Button variant="ink" onClick={onShare} className="w-full">
              <IconShare size={20} /> {dict.app.shareSheet.shareBtn}
            </Button>
            <Button variant="ink-outline" onClick={onReport} className="w-full">
              {t.seeReport}
            </Button>
          </>
        )}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ despacho */

export interface SlideHandlers {
  onUnlock: () => void;
  onShare: () => void;
  onReport: () => void;
  onRetry: () => void;
  onRestart: () => void;
  paywall: ReactNode;
  safety: ReactNode;
}

export function SlideView({ spec, ctx, h }: { spec: SlideSpec; ctx: SlideCtx; h: SlideHandlers }) {
  if (spec.locked) return <Locked spec={spec} ctx={ctx} onUnlock={h.onUnlock} />;
  switch (spec.id) {
    case "intro":
      return <Intro ctx={ctx} />;
    case "balance":
      return <Balance ctx={ctx} />;
    case "ranking":
      return <Ranking ctx={ctx} />;
    case "hours":
      return <Hours ctx={ctx} />;
    case "affection":
      return <Affection ctx={ctx} />;
    case "laughs":
      return <Laughs ctx={ctx} />;
    case "awards":
      return <Awards ctx={ctx} />;
    case "streak":
      return <Streak ctx={ctx} />;
    case "emoji":
      return <Emoji ctx={ctx} />;
    case "initiative":
      return <Initiative ctx={ctx} />;
    case "response":
      return <Response ctx={ctx} />;
    case "ghost":
      return <Ghost ctx={ctx} />;
    case "investment":
      return <Investment ctx={ctx} />;
    case "evolution":
      return <Evolution ctx={ctx} />;
    case "interest":
      return <Interest ctx={ctx} />;
    case "patterns":
      return <Patterns ctx={ctx} onUnlock={h.onUnlock} onReport={h.onReport} onRetry={h.onRetry} />;
    case "paywall":
      return (
        <div className="min-h-full bg-noche px-6 pb-6 pt-[92px] text-papel" data-notap>
          {h.paywall}
        </div>
      );
    case "final":
      return <Final ctx={ctx} onShare={h.onShare} onReport={h.onReport} onRestart={h.onRestart} safety={h.safety} />;
  }
}

/* ------------------------------------------------------------------ tarjetas para compartir */

/** Tarjeta 9:16 de una slide. Lleva iniciales y números, nunca nombres ni mensajes. */
export function cardFor(spec: SlideSpec, ctx: SlideCtx): CardSpec | null {
  if (ctx.sober || ctx.sample || spec.locked) return null;
  const { bundle, dict, fmt, people, strip, report } = ctx;
  const s = bundle.stats;
  const sl = dict.app.slides;
  const base = {
    label: ctx.label,
    scoreLabel: sl.final.score,
    cta: sl.final.make,
    initials: people.group ? null : ([people.initial(people.a), people.initial(people.b)] as [string, string]),
    score: null,
    strip: null,
  };
  const ini = (i: number) => people.initial(i);
  switch (spec.id) {
    case "intro":
      return { ...base, field: "noche", kicker: s.scope === "year" ? sl.intro.kicker : sl.intro.kickerAll, big: fmt.n(s.total), lines: [sl.intro.unit], strip: cardStrip(strip, people) };
    case "hours":
      return { ...base, field: "lila", kicker: sl.hours.kicker, big: fmt.hour(s.peakHour), lines: [sl.hours.body] };
    case "affection": {
      const pa = person(ctx, people.a);
      const pb = person(ctx, people.b);
      if (pa.love + pb.love < 3) return null;
      return { ...base, field: "marca", kicker: sl.affection.kicker, big: fmt.n(pa.love + pb.love), lines: [sl.affection.body, `${ini(people.a)}: ${fmt.n(pa.love)}`, `${ini(people.b)}: ${fmt.n(pb.love)}`] };
    }
    case "laughs": {
      const pa = person(ctx, people.a);
      const pb = person(ctx, people.b);
      return { ...base, field: "marca", kicker: sl.laughs.kicker, big: fmt.n(pa.laughs + pb.laughs), lines: [sl.laughs.body] };
    }
    case "streak":
      if (!s.longestStreak) return null;
      return { ...base, field: "papel", kicker: sl.streak.kicker, big: fmt.n(s.longestStreak.days), lines: [sl.streak.body] };
    case "final": {
      const arch = dict.archetypes[bundle.derived.archetype as keyof typeof dict.archetypes] ?? dict.archetypes.ritmo;
      return {
        ...base,
        field: "marca",
        kicker: people.group ? sl.final.kickerGroup : sl.final.kicker,
        big: arch.name,
        lines: [arch.tagline],
        score: finalScore(bundle, report),
        strip: cardStrip(strip, people),
      };
    }
    default:
      return null;
  }
}
