"use client";

// Reproductor tipo historias: toca a la derecha para avanzar y a la izquierda para volver.
// No avanza solo: cada quien lee a su ritmo.
import { useCallback, useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { IconClose, IconShare } from "@/components/ui/icons";
import { vibrate } from "@/lib/client/device";

export function Story({
  count,
  index,
  onIndex,
  onClose,
  onShare,
  dark,
  label,
  labels,
  hint,
  slideKey,
  children,
}: {
  count: number;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  /** Si la slide actual se puede compartir. */
  onShare: (() => void) | null;
  dark: boolean;
  label: string;
  labels: { close: string; next: string; previous: string; share: string };
  hint: string | null;
  slideKey: string;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(count - 1, index + delta));
      if (next !== index) {
        vibrate(6);
        onIndex(next);
      }
    },
    [count, index, onIndex]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [slideKey]);

  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    if (el.closest("button, a, input, select, textarea, summary, label, [data-notap]")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    go(e.clientX - rect.left < rect.width * 0.3 ? -1 : 1);
  };

  const ink = dark ? "text-papel" : "text-noche";
  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-[#0a061c]">
      <div className={`relative h-[100dvh] w-full max-w-[480px] overflow-hidden ${dark ? "" : "sobre-claro"}`}>
        <div ref={scroller} key={slideKey} onClick={onTap} className="h-full overflow-y-auto overscroll-contain">
          {children}
        </div>

        <div className={`pointer-events-none absolute inset-x-0 top-0 px-3 pt-seguro ${ink}`}>
          <div className="flex gap-[3px]" role="progressbar" aria-valuemin={1} aria-valuemax={count} aria-valuenow={index + 1} aria-label={label}>
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className="h-[3px] flex-1 rounded-full" style={{ background: "currentColor", opacity: i <= index ? 1 : 0.28 }} />
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between">
            <p className="pl-1 text-[15px] font-bold">{label}</p>
            <div className="pointer-events-auto flex items-center">
              {onShare ? (
                <button type="button" onClick={onShare} aria-label={labels.share} className="flex h-11 w-11 items-center justify-center rounded-full">
                  <IconShare size={22} />
                </button>
              ) : null}
              <button type="button" onClick={onClose} aria-label={labels.close} className="flex h-11 w-11 items-center justify-center rounded-full">
                <IconClose size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* Controles para teclado y lectores de pantalla */}
        <div className="absolute bottom-2 left-2 right-2 flex justify-between">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} className={`sr-only rounded-full px-4 py-2 text-[14px] font-bold focus:not-sr-only ${dark ? "bg-papel text-noche" : "bg-noche text-papel"}`}>
            {labels.previous}
          </button>
          <button type="button" onClick={() => go(1)} disabled={index === count - 1} className={`sr-only rounded-full px-4 py-2 text-[14px] font-bold focus:not-sr-only ${dark ? "bg-papel text-noche" : "bg-noche text-papel"}`}>
            {labels.next}
          </button>
        </div>

        {hint ? (
          <p className={`pulso pointer-events-none absolute bottom-[26px] right-6 text-right text-[14px] font-semibold ${ink}`} aria-hidden="true">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
