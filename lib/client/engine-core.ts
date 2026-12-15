// lib/client/engine-core.ts — operaciones del motor, iguales dentro y fuera del Web Worker.
import {
  analyzeChat,
  buildPayload,
  buildScrubber,
  buildStrip,
  ChatParseError,
  QUESTION_RETRIEVAL_BUDGET,
  rederive,
  retrieveForQuestion,
  type AnalysisBundle,
  type AnalysisPayload,
  type ChatMode,
  type EngineResult,
  type Locale,
  type PatternStrip,
} from "@/lib/chat";

export interface AnalyzeOut {
  bundle: AnalysisBundle;
  strip: PatternStrip;
}

export type EngineRequest =
  | { op: "analyze"; text: string; mode?: ChatMode; self: number | null }
  | { op: "rederive"; mode: ChatMode; self: number | null }
  | { op: "payload"; tier: "demo" | "full"; locale: Locale; self: number | null }
  | { op: "retrieve"; question: string }
  | { op: "scrub"; text: string }
  | { op: "reset" };

export class EngineError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export function createCore() {
  let current: EngineResult | null = null;
  let bundle: AnalysisBundle | null = null;

  function need(): EngineResult {
    if (!current || !bundle) throw new EngineError("no_chat", "No hay chat cargado");
    return current;
  }

  return {
    handle(req: EngineRequest): unknown {
      switch (req.op) {
        case "analyze": {
          try {
            current = analyzeChat(req.text, { mode: req.mode, self: req.self });
          } catch (err) {
            if (err instanceof ChatParseError) throw new EngineError(err.code, err.message);
            throw new EngineError("generic", "No se pudo leer el archivo");
          }
          bundle = current.bundle;
          return { bundle, strip: buildStrip(current.chat, current.win) } satisfies AnalyzeOut;
        }
        case "rederive": {
          const r = need();
          bundle = rederive(r, req.mode, req.self);
          return bundle;
        }
        case "payload": {
          const r = need();
          const { sampleInfo: _info, ...payload } = buildPayload(r, bundle!, { tier: req.tier, locale: req.locale, self: req.self });
          return payload satisfies AnalysisPayload;
        }
        case "retrieve":
          return retrieveForQuestion(need().chat, req.question, QUESTION_RETRIEVAL_BUDGET);
        case "scrub":
          // Cambia los nombres de los participantes por su alias antes de mandar una pregunta a la IA.
          return buildScrubber(need().chat.participants).scrub(req.text);
        case "reset":
          current = null;
          bundle = null;
          return true;
      }
    },
  };
}
