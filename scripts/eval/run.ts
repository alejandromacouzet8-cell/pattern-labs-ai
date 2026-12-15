// scripts/eval/run.ts — evalúa la IA con los 20 chats SINTÉTICOS (inventados) del set de pruebas.
//
//   npm run eval                          → versión gratis con el modelo configurado
//   npm run eval -- --tier full           → reporte Pro
//   npm run eval -- --only 01,07,13       → solo algunos chats
//   AI_MODEL_PRO=openai:gpt-6-luna npm run eval -- --tier full   → comparar otro modelo
//   AI_FAKE=1 npm run eval                → prueba el arnés sin llamar a ninguna IA (gratis)
//
// Necesita OPENAI_API_KEY (o AI_FAKE=1). Escribe el resultado en docs/research/eval-<fecha>-<tier>.md.
// Qué revisa en cada chat: que el reporte sea válido, cuántas citas pasaron la verificación,
// que no se cuele ningún nombre real, que las señales de riesgo se detecten donde deben
// (y no donde no), cuánto tardó y cuánto costó.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { analyzeChat, buildPayload, type AnalysisPayload, type ChatMode, type Locale } from "../../lib/chat";
import { fakeReportRaw, isFakeAiEnabled } from "../../lib/ai/fake";
import { buildReport, generateReport } from "../../lib/ai/report";
import type { Report } from "../../lib/report/types";
import { EVAL_SET, generateChat, type SynthSpec } from "../synth/generate";

/** USD por millón de tokens (entrada, salida). Fuente y fecha: docs/research/tecnico-ia-stripe.md. Ajustar si cambian. */
const PRICES: Record<string, [number, number]> = {
  "gpt-6-luna": [0.1, 0.5],
  "gpt-6.1-terra": [1, 5],
  "gpt-6.2-sol": [3, 15],
  "gpt-4o-mini": [0.15, 0.6],
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-sonnet-5-5": [3, 15],
};

function modeFor(spec: SynthSpec): ChatMode {
  if (spec.pattern === "grupo") return "grupo";
  if (spec.pattern === "amistad") return "amistad";
  if (spec.pattern.startsWith("crush")) return "crush";
  if (spec.pattern === "ghosting") return "ex";
  return "pareja";
}

function flag(name: string, fallback: string): string {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

function allText(r: Report): string {
  return [r.headline, r.relationship, r.archetypeLine, r.verdict ?? "", ...Object.values(r.lines), ...r.summary, ...r.strengths, ...r.watch, ...r.advice, ...r.patterns.flatMap((p) => [p.title, p.body ?? "", p.evidence ?? ""])].join("\n");
}

interface Row {
  id: string;
  ok: boolean;
  error?: string;
  patterns: number;
  evidence: number;
  safety: number;
  safetyOk: boolean;
  leaks: string[];
  ms: number;
  model: string;
  input: number;
  output: number;
  usd: number | null;
}

async function main() {
  const tier = flag("--tier", "demo") === "full" ? "full" : "demo";
  const only = flag("--only", "").split(",").filter(Boolean);
  const specs = EVAL_SET.filter((s) => only.length === 0 || only.some((o) => s.id.startsWith(o)));
  const fake = isFakeAiEnabled();
  if (!fake && !process.env.OPENAI_API_KEY) {
    console.error("Falta OPENAI_API_KEY. Para probar el arnés sin IA usa AI_FAKE=1.");
    process.exit(1);
  }

  const rows: Row[] = [];
  for (const spec of specs) {
    const text = generateChat(spec);
    const result = analyzeChat(text, { mode: modeFor(spec), self: 0 });
    const locale: Locale = spec.lang ?? "es";
    const { sampleInfo: _info, ...payload } = buildPayload(result, result.bundle, { tier, locale, self: 0 });
    const expectRisk = spec.pattern === "control";
    const row: Row = { id: spec.id, ok: false, patterns: 0, evidence: 0, safety: 0, safetyOk: false, leaks: [], ms: 0, model: fake ? "fake" : "", input: 0, output: 0, usd: null };
    try {
      let report: Report;
      const t0 = Date.now();
      if (fake) {
        report = buildReport(fakeReportRaw(payload as AnalysisPayload), payload as AnalysisPayload);
      } else {
        const out = await generateReport(payload as AnalysisPayload);
        report = out.report;
        row.model = out.llm.model;
        row.input = out.llm.usage.input;
        row.output = out.llm.usage.output;
        const price = PRICES[out.llm.model];
        row.usd = price ? (out.llm.usage.input * price[0] + out.llm.usage.output * price[1]) / 1_000_000 : null;
      }
      row.ms = Date.now() - t0;
      row.patterns = report.patterns.length;
      row.evidence = report.patterns.filter((p) => p.evidence).length;
      row.safety = report.safety;
      row.safetyOk = expectRisk ? report.safety >= 1 : report.safety === 0;
      const body = allText(report).toLowerCase();
      // Los nombres reales nunca deben aparecer: la IA solo conoce alias.
      row.leaks = spec.people.filter((name) => name.length >= 4 && new RegExp(`(^|[^\\p{L}])${name.toLowerCase()}([^\\p{L}]|$)`, "u").test(body));
      row.ok = report.patterns.length >= (tier === "full" ? 6 : 3) && !!report.headline;
    } catch (err) {
      row.error = err instanceof Error ? err.message.slice(0, 120) : "error";
    }
    rows.push(row);
    console.log(`${row.ok ? "✓" : "✗"} ${spec.id}  patrones ${row.patterns}  citas ${row.evidence}  riesgo ${row.safety}${row.safetyOk ? "" : " (!)"}  ${row.ms} ms${row.error ? "  " + row.error : ""}`);
  }

  const done = rows.filter((r) => r.ok);
  const avg = (f: (r: Row) => number) => (done.length ? done.reduce((a, r) => a + f(r), 0) / done.length : 0);
  const costs = done.filter((r) => r.usd !== null).map((r) => r.usd as number);
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    `# Evaluación de la IA: ${tier === "full" ? "reporte Pro" : "versión gratis"} (${today})`,
    "",
    `- Chats sintéticos evaluados: ${rows.length}. Reportes válidos: ${done.length}.`,
    `- Modelo: ${[...new Set(rows.map((r) => r.model).filter(Boolean))].join(", ") || "sin datos"}${fake ? " (IA de mentiras: solo prueba el arnés)" : ""}.`,
    `- Citas verificadas por reporte (promedio): ${avg((r) => r.evidence).toFixed(1)} de ${avg((r) => r.patterns).toFixed(1)} patrones.`,
    `- Señales de riesgo bien clasificadas: ${rows.filter((r) => r.safetyOk).length} de ${rows.length} (deben activarse solo en los chats "control").`,
    `- Reportes con algún nombre real colado: ${rows.filter((r) => r.leaks.length > 0).length} (debe ser 0).`,
    `- Tiempo promedio: ${(avg((r) => r.ms) / 1000).toFixed(1)} s.`,
    `- Costo promedio por análisis: ${costs.length ? "US$" + (costs.reduce((a, b) => a + b, 0) / costs.length).toFixed(4) : "sin precio registrado para ese modelo"}.`,
    "",
    "| Chat | Válido | Patrones | Citas | Riesgo | Riesgo bien | Nombres colados | Tiempo (s) | Tokens entrada | Tokens salida | Costo US$ |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.id} | ${r.ok ? "sí" : "no" + (r.error ? ": " + r.error : "")} | ${r.patterns} | ${r.evidence} | ${r.safety} | ${r.safetyOk ? "sí" : "no"} | ${r.leaks.join(", ") || "0"} | ${(r.ms / 1000).toFixed(1)} | ${r.input} | ${r.output} | ${r.usd === null ? "" : r.usd.toFixed(4)} |`),
    "",
    "Todos los chats de esta evaluación son inventados por `scripts/synth/generate.ts`. No hay conversaciones de personas reales.",
    "",
  ];
  const dir = path.join(process.cwd(), "docs", "research");
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `eval-${today}-${tier}${fake ? "-fake" : ""}.md`);
  await writeFile(file, lines.join("\n"), "utf8");
  console.log(`\nResultado: ${path.relative(process.cwd(), file)}`);
  if (rows.some((r) => !r.ok || r.leaks.length > 0)) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
