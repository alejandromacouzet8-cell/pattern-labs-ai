// "El patrón": la firma visual. Una barra por tramo; alto = cuánto se escribió; color = quién escribió más.
import type { PatternStrip as Strip } from "@/lib/chat";

export function PatternStrip({
  strip,
  height = 96,
  first = "var(--color-marca)",
  second = "var(--color-lila)",
  empty = "var(--color-noche-3)",
  /** Índice de la persona que se pinta con el primer color (por defecto, quien más escribió). */
  firstPerson,
  label,
  animate = true,
  /** Proporción de barras ya "reveladas" (0–1). Sirve para la pantalla de análisis. */
  progress = 1,
}: {
  strip: Strip;
  height?: number;
  first?: string;
  second?: string;
  empty?: string;
  firstPerson?: number | null;
  label: string;
  animate?: boolean;
  progress?: number;
}) {
  const a = firstPerson ?? strip.pair?.[0] ?? -1;
  const shown = Math.round(strip.h.length * progress);
  return (
    <div role="img" aria-label={label} className="flex w-full items-end gap-[2px]" style={{ height }}>
      {strip.h.map((h, i) => {
        const done = i < shown;
        const lead = strip.lead[i];
        const color = !done || lead === -1 ? empty : strip.pair ? (lead === a ? first : second) : first;
        return (
          <span
            key={i}
            className={animate && done ? "barra" : undefined}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              height: `${Math.max(4, Math.round((done ? Math.max(h, 0.04) : 0.05) * height))}px`,
              background: color,
              borderRadius: 2,
              animationDelay: animate ? `${Math.min(i * 12, 600)}ms` : undefined,
            }}
          />
        );
      })}
    </div>
  );
}
