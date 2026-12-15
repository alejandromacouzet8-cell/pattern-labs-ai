// lib/example.ts — datos del "chat de ejemplo" que se muestran en la landing.
// Salen de correr el motor real sobre un chat SINTÉTICO (inventado) en tiempo de build.
import { analyzeChat, buildStrip, type AnalysisBundle, type PatternStrip } from "@/lib/chat";
import { EVAL_SET, generateChat } from "@/scripts/synth/generate";

export interface ExampleData {
  bundle: AnalysisBundle;
  strip: PatternStrip;
}

let cache: ExampleData | null = null;

export function getExample(): ExampleData {
  if (!cache) {
    const spec = EVAL_SET.find((s) => s.id.startsWith("01-"))!;
    const result = analyzeChat(generateChat(spec), { now: Date.UTC(2026, 11, 15), mode: "pareja", self: null });
    cache = { bundle: result.bundle, strip: buildStrip(result.chat, result.win) };
  }
  return cache;
}
