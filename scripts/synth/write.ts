// scripts/synth/write.ts — escribe los chats SINTÉTICOS de prueba en tmp-e2e/ (carpeta ignorada por git).
// Uso: npm run synth            → los 20 del set de evaluación + formatos extra
//      npm run synth -- --huge  → además el chat enorme (~270 mil mensajes)
// Los chats de iPhone salen también como .zip con _chat.txt adentro, igual que los exporta WhatsApp.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import { EVAL_SET, EXTRA_FORMATS, HUGE, generateChat, type SynthSpec } from "./generate";

async function main() {
  const out = path.join(process.cwd(), "tmp-e2e");
  await mkdir(out, { recursive: true });
  const specs: SynthSpec[] = [...EVAL_SET, ...EXTRA_FORMATS, ...(process.argv.includes("--huge") ? [HUGE] : [])];
  for (const spec of specs) {
    const text = generateChat(spec);
    await writeFile(path.join(out, `${spec.id}.txt`), text, "utf8");
    if (spec.format.startsWith("ios")) {
      const zip = new JSZip();
      zip.file("_chat.txt", text);
      const data = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
      await writeFile(path.join(out, `${spec.id}.zip`), data);
    }
    console.log(`${spec.id}: ${text.split("\n").length.toLocaleString("es-MX")} líneas`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
