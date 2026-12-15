// lib/client/engine.ts — puerta de entrada al motor desde la interfaz.
// Usa un Web Worker; si el navegador no lo permite (algunos navegadores in-app), corre en el hilo principal.
import type { AnalysisBundle, AnalysisPayload, ChatMode, Locale } from "@/lib/chat";
import { createCore, EngineError, type AnalyzeOut, type EngineRequest } from "./engine-core";

export { EngineError } from "./engine-core";
export type { AnalyzeOut } from "./engine-core";

export interface Engine {
  analyze(text: string, opts: { mode?: ChatMode; self: number | null }): Promise<AnalyzeOut>;
  rederive(mode: ChatMode, self: number | null): Promise<AnalysisBundle>;
  payload(tier: "demo" | "full", locale: Locale, self: number | null): Promise<AnalysisPayload>;
  retrieve(question: string): Promise<string>;
  /** Cambia nombres de participantes por alias ("Persona A"). */
  scrub(text: string): Promise<string>;
  dispose(): void;
}

export function createEngine(): Engine {
  let worker: Worker | null = null;
  let seq = 0;
  const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  let inline: ReturnType<typeof createCore> | null = null;
  /** Texto del último chat, por si hay que pasar del worker al hilo principal. */
  let lastAnalyze: Extract<EngineRequest, { op: "analyze" }> | null = null;

  function startWorker(): boolean {
    if (worker) return true;
    try {
      worker = new Worker(new URL("./engine.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (ev: MessageEvent<{ id: number; ok: boolean; result?: unknown; code?: string; message?: string }>) => {
        const p = pending.get(ev.data.id);
        if (!p) return;
        pending.delete(ev.data.id);
        if (ev.data.ok) p.resolve(ev.data.result);
        else p.reject(new EngineError(ev.data.code ?? "generic", ev.data.message ?? "error"));
      };
      worker.onerror = () => {
        // El worker no cargó: todo lo pendiente se reintenta en el hilo principal.
        const waiting = [...pending.values()];
        pending.clear();
        worker = null;
        for (const p of waiting) p.reject(new EngineError("worker_failed", "worker"));
      };
      return true;
    } catch {
      worker = null;
      return false;
    }
  }

  async function runInline<T>(req: EngineRequest): Promise<T> {
    if (!inline) {
      inline = createCore();
      if (lastAnalyze && req.op !== "analyze") inline.handle(lastAnalyze);
    }
    // cede un cuadro para que la interfaz pinte el estado de "leyendo"
    await new Promise((r) => setTimeout(r, 30));
    return inline.handle(req) as T;
  }

  async function call<T>(req: EngineRequest): Promise<T> {
    if (req.op === "analyze") lastAnalyze = req;
    if (!inline && startWorker() && worker) {
      const id = ++seq;
      try {
        return await new Promise<T>((resolve, reject) => {
          pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
          worker!.postMessage({ id, req });
        });
      } catch (err) {
        if (err instanceof EngineError && err.code === "worker_failed") return runInline<T>(req);
        throw err;
      }
    }
    return runInline<T>(req);
  }

  return {
    analyze: (text, opts) => call<AnalyzeOut>({ op: "analyze", text, mode: opts.mode, self: opts.self }),
    rederive: (mode, self) => call<AnalysisBundle>({ op: "rederive", mode, self }),
    payload: (tier, locale, self) => call<AnalysisPayload>({ op: "payload", tier, locale, self }),
    retrieve: (question) => call<string>({ op: "retrieve", question }),
    scrub: (text) => call<string>({ op: "scrub", text }),
    dispose() {
      worker?.terminate();
      worker = null;
      inline = null;
      lastAnalyze = null;
      pending.clear();
    },
  };
}
