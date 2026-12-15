// Demo de la landing: cuatro slides de ejemplo que se turnan solas (CSS, sin JavaScript).
// Los números salen del motor real corriendo sobre un chat inventado.
import { PatternStrip } from "@/components/ui/PatternStrip";
import { displayName } from "@/lib/chat";
import type { Locale } from "@/lib/chat/types";
import { makeFormatter } from "@/lib/client/format";
import type { ExampleData } from "@/lib/example";
import { fill, type Dict } from "@/lib/i18n";

export function DemoPhone({ example, dict, lang }: { example: ExampleData; dict: Dict; lang: Locale }) {
  const { bundle, strip } = example;
  const s = bundle.stats;
  const fmt = makeFormatter(lang, dict);
  const sl = dict.app.slides;
  const top = [...s.people].sort((a, b) => b.messages - a.messages)[0];
  const arch = dict.archetypes[bundle.derived.archetype as keyof Dict["archetypes"]] ?? dict.archetypes.ritmo;
  const frame = "demo-slide absolute inset-0 flex flex-col gap-3 p-5";
  const kicker = "m-0 text-[15px] font-semibold";
  return (
    <div className="relative mx-auto w-full max-w-[300px]">
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[34px] border-[1.5px] border-linea bg-noche-2">
        <div className={`${frame} bg-noche`}>
          <p className={`${kicker} text-niebla`}>{sl.intro.kicker}</p>
          <p className="numero m-0 text-[76px] text-marca">{fmt.n(s.total)}</p>
          <p className="display m-0 text-[26px]">{sl.intro.unit}</p>
          <div className="mt-auto">
            <PatternStrip strip={strip} height={84} label={dict.landing.patternAlt} animate={false} />
          </div>
        </div>
        <div className={`${frame} sobre-claro bg-marca text-noche`}>
          <p className={kicker}>{sl.balance.kicker}</p>
          <p className="numero m-0 text-[104px]">{fmt.pct(top.messages / s.total)}%</p>
          <p className="display m-0 text-[26px]">{fill(sl.balance.other, { name: displayName(bundle.participants[top.index]) })}</p>
        </div>
        <div className={`${frame} bg-noche-3`}>
          <p className={`${kicker} text-niebla`}>{sl.hours.kicker}</p>
          <p className="numero m-0 text-[92px] text-lila">{fmt.hour(s.peakHour)}</p>
          <p className="display m-0 text-[26px]">{sl.hours.body}</p>
          <div className="mt-auto flex h-[70px] items-end gap-[3px]" aria-hidden="true">
            {s.hours.map((v, h) => (
              <span key={h} style={{ flex: "1 1 0", height: `${Math.max(6, (v / Math.max(...s.hours)) * 100)}%`, background: h === s.peakHour ? "var(--color-marca)" : "var(--color-lila)", borderRadius: 2, opacity: h === s.peakHour ? 1 : 0.55 }} />
            ))}
          </div>
        </div>
        <div className={`${frame} bg-noche`}>
          <p className={`${kicker} text-niebla`}>{sl.final.kicker}</p>
          <p className="display m-0 text-[58px] leading-[0.86] text-marca">{arch.name}</p>
          <p className="m-0 text-[15px] leading-[1.35] text-niebla">{arch.tagline}</p>
          <div className="mt-auto flex items-end justify-between border-t-[1.5px] border-linea pt-3">
            <span className="text-[13px] text-bruma">{sl.final.score}</span>
            <span className="numero text-[44px]">
              {bundle.derived.score.value}
              <span className="text-[18px] text-bruma"> /100</span>
            </span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[13px] text-bruma">{dict.landing.demoBadge}</p>
    </div>
  );
}
