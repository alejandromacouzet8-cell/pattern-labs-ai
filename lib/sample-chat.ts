// lib/sample-chat.ts — chat de ejemplo para "Probar con un chat de ejemplo".
// Es SINTÉTICO: lo inventa un generador, no sale de ninguna conversación real.
import { EVAL_SET, generateChat } from "@/scripts/synth/generate";

export function sampleChatText(): string {
  const spec = EVAL_SET.find((s) => s.id.startsWith("01-")) ?? EVAL_SET[0];
  return generateChat(spec);
}
