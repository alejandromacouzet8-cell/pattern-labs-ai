// lib/ai/fake.ts
// "IA" de mentiras y determinista para probar el flujo completo en local sin llaves (AI_FAKE=1).
// Produce la MISMA forma que devuelve el modelo real, usando los números del resumen y citas
// tomadas de la muestra. Nunca se activa en Vercel.
import type { AnalysisPayload } from "@/lib/chat";

export function isFakeAiEnabled(): boolean {
  return process.env.AI_FAKE === "1" && !process.env.VERCEL;
}

function pickQuotes(sample: string, n: number): string[] {
  const out: string[] = [];
  const lines = sample.split("\n");
  const step = Math.max(1, Math.floor(lines.length / (n * 3)));
  for (let i = 3; i < lines.length && out.length < n; i += step) {
    const m = /^\d\d:\d\d (?:[A-Z]|P\d{1,3}): (.{14,80})$/.exec(lines[i]);
    if (m && !m[1].startsWith("[")) out.push(m[1]);
  }
  return out;
}

export function fakeReportRaw(p: AnalysisPayload): Record<string, unknown> {
  const d = p.digest;
  const [a, b] = d.people;
  const lead = a && b ? (a.initiations >= b.initiations ? a : b) : a;
  const other = a && b ? (lead === a ? b : a) : a;
  const self = p.self ? `Persona ${p.self}` : null;
  const who = (alias: string) => (self && alias === self ? "tú" : alias);
  const risk = d.safetyHints.level >= 2;
  const quotes = pickQuotes(p.sample, 8);
  const share = lead ? Math.round((lead.initiations / Math.max(1, lead.initiations + (other?.initiations ?? 0))) * 100) : 50;
  const full = p.tier === "full";

  const titles: Array<[string, string, string]> = [
    [`${share}% de las conversaciones empiezan del mismo lado`, "dinamica", lead ? lead.alias.replace("Persona ", "") : "ambos"],
    [`Las risas aparecen en ${Math.round(d.laughShare * 100)}% de los mensajes`, "fortaleza", "ambos"],
    [`La hora pico es a las ${d.peakHour}:00`, "emocion", "ambos"],
    [`Una racha de ${d.longestStreakDays} días sin dejar de hablar`, "fortaleza", "ambos"],
    [`${other ? other.unanswered : 0} preguntas se quedaron sin respuesta`, risk ? "riesgo" : "dinamica", other ? other.alias.replace("Persona ", "") : "ambos"],
    [`${d.silences} silencios de tres días o más`, d.silences > 3 ? "riesgo" : "dinamica", "ambos"],
    ["El cariño se dice más de un lado que del otro", "emocion", lead ? lead.alias.replace("Persona ", "") : "ambos"],
    ["Los mensajes largos llegan después de los silencios", "dinamica", "ambos"],
  ];

  const patterns = titles.map(([title, category, about], i) => ({
    title,
    category: risk && i === 0 ? "riesgo" : category,
    about,
    body:
      full || i < 3
        ? `${lead ? who(lead.alias) : "Una persona"} inicia ${lead?.initiations ?? 0} conversaciones y ${other ? who(other.alias) : "la otra"} ${other?.initiations ?? 0}. En total hay ${d.total} mensajes en ${d.activeDays} días activos.`
        : "",
    evidence: full ? (quotes[i] ?? "") : "",
  }));

  const lines: Record<string, string> = {
    intro: `Son ${d.perActiveDay} mensajes por día activo: este chat no descansa.`,
    balance: a ? `${who(a.alias)} pone ${Math.round(a.share * 100)}% de los mensajes y eso marca el ritmo.` : "",
    hours: `A las ${d.peakHour}:00 es cuando más se buscan.`,
    affection: a && b ? `El cariño aparece ${a.love + b.love} veces, y no siempre del mismo lado.` : "",
    streak: `${d.longestStreakDays} días seguidos: hablar ya es costumbre.`,
    emoji: d.topEmojis[0] ? `El ${d.topEmojis[0][0]} resume bastante bien el tono de este chat.` : "Aquí se habla con palabras, no con emojis.",
  };
  if (full) {
    Object.assign(lines, {
      initiative: lead ? `${who(lead.alias)} casi siempre da el primer paso.` : "",
      response: other ? `${who(other.alias)} se toma su tiempo, pero contesta.` : "",
      ghost: "Las preguntas sin respuesta se concentran después de las discusiones.",
      investment: d.derived.investment ? `La diferencia de inversión es de ${d.derived.investment.gap} puntos.` : "",
      evolution: d.trend ? `El ritmo cambió ${Math.round(d.trend.change * 100)}% del inicio al final.` : "El ritmo se mantuvo estable.",
    });
  }

  const raw: Record<string, unknown> = {
    safety: { level: risk ? "risk" : d.safetyHints.level === 1 ? "sensitive" : "none" },
    relationship: p.mode,
    score_adjust: risk ? 0 : 2,
    headline: risk ? "Hay mensajes aquí que vale la pena mirar con calma." : "Un chat con ritmo propio y mucho que decir.",
    archetype_line: `Con ${d.perActiveDay} mensajes por día activo y ${d.longestStreakDays} días de racha, este chat se gana su arquetipo.`,
    lines,
    patterns,
  };
  if (full) {
    Object.assign(raw, {
      summary: [
        `Este chat tiene ${d.total} mensajes en el periodo analizado.`,
        lead ? `${who(lead.alias)} inicia la mayoría de las conversaciones.` : "Las conversaciones se reparten.",
        "Hay fortalezas claras y un par de dinámicas que conviene platicar.",
      ],
      strengths: ["Se ríen seguido, y de los dos lados.", `Mantuvieron una racha de ${d.longestStreakDays} días.`],
      watch: ["Quién empieza las conversaciones está cargado de un lado.", "Algunas preguntas se quedan sin respuesta."],
      advice: [
        "Platiquen quién busca a quién: a veces basta con decirlo.",
        "Si una pregunta importa, vuelve a hacerla en persona.",
        "Cuiden la costumbre que ya tienen de hablar a diario.",
      ],
      verdict: "Respuesta de prueba generada sin IA real: sirve para revisar el flujo completo en un ambiente local.",
    });
  }
  return raw;
}

export function fakeAnswer(question: string, p: AnalysisPayload): string {
  return `Respuesta de prueba (sin IA real) a: “${question.slice(0, 80)}”. Este chat tiene ${p.digest.total} mensajes en ${p.digest.activeDays} días activos, y su hora pico es a las ${p.digest.peakHour}:00.`;
}
