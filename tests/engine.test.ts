import { describe, expect, it } from "vitest";
import {
  analyzeChat,
  buildPayload,
  buildSample,
  ChatParseError,
  computeStats,
  deanonymize,
  parseChat,
  rederive,
  retrieveForQuestion,
  KIND_DELETED,
  KIND_MEDIA,
  KIND_TEXT,
} from "../lib/chat";
import { chatFingerprint } from "../lib/server/purchases";
import { EVAL_SET, EXTRA_FORMATS, HUGE, generateChat, type SynthSpec } from "../scripts/synth/generate";

const NOW = Date.UTC(2026, 11, 15);
const spec = (id: string): SynthSpec => {
  const s = [...EVAL_SET, ...EXTRA_FORMATS].find((x) => x.id.startsWith(id));
  if (!s) throw new Error("spec no encontrado: " + id);
  return s;
};
const filler = (fmt: (i: number) => string, n = 24) => Array.from({ length: n }, (_, i) => fmt(i)).join("\n");

describe("parser: formatos reales de exportación", () => {
  it("iPhone 24 h con segundos", () => {
    const chat = parseChat(
      "[15/12/24, 19:14:36] Ana: hola\n[15/12/24, 19:15:02] Luis: qué onda\n" +
        filler((i) => `[16/12/24, 10:${String(i).padStart(2, "0")}:00] ${i % 2 ? "Ana" : "Luis"}: mensaje ${i}`)
    );
    expect(chat.participants).toEqual(["Ana", "Luis"]);
    expect(chat.format).toMatchObject({ platform: "ios", clock: "24h", dateOrder: "DMY", seconds: true });
    expect(new Date(chat.ts[0]).toISOString()).toBe("2024-12-15T19:14:36.000Z");
  });

  it("iPhone 12 h en español (p. m. con espacios especiales) — antes partía a cada persona en dos", () => {
    const chat = parseChat(
      "[15/12/24, 7:14:36\u202fp.\u00a0m.] Ana: hola\n[15/12/24, 7:15:02 p. m.] Luis: qué onda\n[16/12/24, 12:05:00 a. m.] Ana: ya es mañana\n" +
        filler((i) => `[16/12/24, 9:${String(i).padStart(2, "0")}:00 a.m.] ${i % 2 ? "Ana" : "Luis"}: mensaje ${i}`)
    );
    expect(chat.participants).toEqual(["Ana", "Luis"]);
    expect(chat.format.clock).toBe("12h");
    expect(new Date(chat.ts[0]).getUTCHours()).toBe(19);
    expect(new Date(chat.ts[2]).getUTCHours()).toBe(0);
  });

  it("Android 12 h en español — antes leía 0 mensajes", () => {
    const chat = parseChat(
      "15/12/2024, 7:14\u202fp.\u00a0m. - Los mensajes y las llamadas están cifrados de extremo a extremo.\n" +
        "15/12/2024, 7:14\u202fp.\u00a0m. - Ana: hola\n15/12/2024, 7:16 p. m. - Luis: qué onda\n" +
        filler((i) => `16/12/2024, 8:${String(i).padStart(2, "0")} a. m. - ${i % 2 ? "Ana" : "Luis"}: mensaje ${i}`)
    );
    expect(chat.participants).toEqual(["Ana", "Luis"]);
    expect(chat.count).toBe(26);
    expect(chat.systemLines).toBe(1);
    expect(chat.format).toMatchObject({ platform: "android", clock: "12h" });
    expect(new Date(chat.ts[0]).getUTCHours()).toBe(19);
  });

  it("Android en inglés de EE. UU.: mes/día/año y AM/PM", () => {
    const chat = parseChat(
      "12/15/24, 7:14 PM - Emma: hi\n12/15/24, 7:16 PM - Noah: hey\n" +
        filler((i) => `12/${16 + (i % 10)}/24, 9:${String(i).padStart(2, "0")} AM - ${i % 2 ? "Emma" : "Noah"}: message ${i}`)
    );
    expect(chat.format.dateOrder).toBe("MDY");
    expect(new Date(chat.ts[0]).toISOString()).toBe("2024-12-15T19:14:00.000Z");
  });

  it("fechas ambiguas (día y mes ≤ 12): elige la lectura en la que el tiempo no retrocede", () => {
    // 1 al 12 de marzo en formato EE. UU.: 3/1, 3/2, … leído como día/mes iría hacia atrás en meses
    const us = Array.from({ length: 24 }, (_, i) => `3/${1 + Math.floor(i / 2)}/25, 9:${String(i).padStart(2, "0")} AM - ${i % 2 ? "A" : "B"}: m ${i}`).join("\n");
    expect(parseChat(us).format.dateOrder).toBe("MDY");
    const mx = Array.from({ length: 24 }, (_, i) => `${1 + Math.floor(i / 2)}/3/25, 09:${String(i).padStart(2, "0")} - ${i % 2 ? "A" : "B"}: m ${i}`).join("\n");
    expect(parseChat(mx).format.dateOrder).toBe("DMY");
  });

  it("Android con puntos (alemán) y brasileño sin coma", () => {
    const de = parseChat(filler((i) => `15.12.24, 19:${String(i).padStart(2, "0")} - ${i % 2 ? "Hanna" : "Jonas"}: hallo ${i}`));
    expect(de.count).toBe(24);
    const br = parseChat(filler((i) => `15/12/2024 19:${String(i).padStart(2, "0")} - ${i % 2 ? "Bia" : "Lucas"}: oi ${i}`));
    expect(br.count).toBe(24);
    expect(br.format.dateOrder).toBe("DMY");
  });

  it("mensajes de varias líneas, multimedia, eliminados, editados y avisos de sistema", () => {
    const chat = parseChat(
      [
        "[1/3/26, 10:00:00] Ana: \u200eLos mensajes y las llamadas están cifrados de extremo a extremo.",
        "[1/3/26, 10:00:05] Ana: primera línea",
        "segunda línea",
        "",
        "cuarta línea: con dos puntos",
        "\u200e[1/3/26, 10:01:00] Luis: \u200eimagen omitida",
        "[1/3/26, 10:02:00] Luis: \u200eaudio omitido",
        "[1/3/26, 10:03:00] Ana: \u200eEliminaste este mensaje.",
        "[1/3/26, 10:04:00] Luis: ya llegué \u200e<Se editó este mensaje.>",
        "[1/3/26, 10:05:00] Ana: 12/05/24 no es un encabezado, es parte del texto",
        filler((i) => `[2/3/26, 11:${String(i).padStart(2, "0")}:00] ${i % 2 ? "Ana" : "Luis"}: relleno ${i}`),
      ].join("\n")
    );
    expect(chat.participants).toEqual(["Ana", "Luis"]);
    expect(chat.systemLines).toBe(1);
    expect(chat.text[0]).toBe("primera línea\nsegunda línea\n\ncuarta línea: con dos puntos");
    expect(chat.kind[1]).toBe(KIND_MEDIA);
    expect(chat.media[1]).toBe(1);
    expect(chat.media[2]).toBe(3);
    expect(chat.kind[3]).toBe(KIND_DELETED);
    expect(chat.text[4]).toBe("ya llegué");
    expect(chat.edited[4]).toBe(1);
    expect(chat.kind[5]).toBe(KIND_TEXT);
  });

  it("Android: <Multimedia omitido>, avisos de grupo y nombres que son teléfonos", () => {
    const chat = parseChat(
      [
        '10/3/26, 09:00 - Carlos creó el grupo "Familia"',
        "10/3/26, 09:00 - Carlos añadió a Mamá",
        "10/3/26, 09:01 - Carlos: <Multimedia omitido>",
        "10/3/26, 09:02 - +52 1 55 1234 5678: hola a todos",
        "10/3/26, 09:03 - Mamá: Se eliminó este mensaje.",
        filler((i) => `11/3/26, 10:${String(i).padStart(2, "0")} - ${["Carlos", "Mamá", "+52 1 55 1234 5678"][i % 3]}: msg ${i}`),
      ].join("\n")
    );
    expect(chat.participants).toEqual(["Carlos", "+52 1 55 1234 5678", "Mamá"]);
    expect(chat.systemLines).toBe(2);
    expect(chat.kind[0]).toBe(KIND_MEDIA);
    expect(chat.kind[2]).toBe(KIND_DELETED);
  });

  it("rechaza archivos que no son un chat y chats demasiado cortos", () => {
    expect(() => parseChat("")).toThrowError(ChatParseError);
    expect(() => parseChat("esto es una lista del súper\nleche\nhuevos\n")).toThrow(/WhatsApp/);
    try {
      parseChat("[1/1/26, 10:00:00] Ana: hola\n[1/1/26, 10:01:00] Luis: hey\n[1/1/26, 10:02:00] Ana: bye");
      throw new Error("debió fallar");
    } catch (e) {
      expect((e as ChatParseError).code).toBe("too_few_messages");
    }
  });
});

describe("estadísticas: números exactos en un chat pequeño hecho a mano", () => {
  const lines = [
    "[1/6/26, 09:00:00] Ana: buenos días ☀️",
    "[1/6/26, 09:02:00] Luis: buen día, cómo dormiste?",
    "[1/6/26, 09:03:00] Ana: bien jajaja",
    "[1/6/26, 09:03:30] Ana: te amo ❤️",
    "[1/6/26, 09:10:00] Luis: yo más ❤️❤️",
    // silencio > 6 h → nueva conversación, la inicia Ana
    "[1/6/26, 18:00:00] Ana: ya saliste?",
    "[1/6/26, 18:30:00] Ana: hola?",
    "[1/6/26, 19:00:00] Luis: perdón, apenas vi",
    // silencio de 4 días; termina con pregunta de Ana sin respuesta
    "[1/6/26, 19:01:00] Ana: nos vemos mañana?",
    "[5/6/26, 12:00:00] Luis: hola, perdón por desaparecer",
    "[5/6/26, 12:05:00] Ana: ok",
    ...Array.from({ length: 12 }, (_, i) => `[6/6/26, 13:${String(i).padStart(2, "0")}:00] ${i % 2 ? "Ana" : "Luis"}: relleno`),
  ];
  const chat = parseChat(lines.join("\n"));
  const s = computeStats(chat);
  const [ana, luis] = s.people;

  it("conteos básicos", () => {
    expect(s.total).toBe(23);
    expect(ana.messages).toBe(13);
    expect(luis.messages).toBe(10);
    expect(s.activeDays).toBe(3);
    expect(s.spanDays).toBe(6);
  });
  it("conversaciones, iniciativas e insistencias", () => {
    expect(s.conversations).toBe(4);
    expect(ana.initiations).toBe(2);
    expect(luis.initiations).toBe(2);
    expect(ana.doubleTexts).toBe(1); // "hola?" 30 min después sin respuesta
    expect(ana.unanswered).toBe(1); // "nos vemos mañana?" quedó sin respuesta
    expect(s.silences).toBe(1);
    expect(s.longestSilence).toMatchObject({ days: 3, brokenBy: 1 });
  });
  it("frases, risas y emojis por persona", () => {
    expect(ana.love).toBe(1);
    expect(luis.love).toBe(0);
    expect(ana.laughs).toBe(1);
    expect(luis.sorry).toBe(2);
    expect(ana.goodMorning).toBe(1);
    expect(luis.goodMorning).toBe(1);
    expect(s.topEmojis[0]).toEqual(["❤️", 3]);
    expect(s.firstLove).toMatchObject({ by: 0 });
  });
  it("tiempos de respuesta (mediana)", () => {
    // Luis respondió en: 120 s, 390 s, 1800 s, y 6×60 s en el relleno → mediana 60–120
    expect(luis.replies).toBeGreaterThanOrEqual(5);
    expect(luis.replyMedianSec).toBeGreaterThanOrEqual(60);
    expect(luis.replyMedianSec).toBeLessThanOrEqual(120);
  });
});

describe("chats sintéticos: el motor reconoce los patrones sembrados", () => {
  const run = (id: string, opts: { mode?: "pareja" | "ex" | "crush" | "amistad" | "grupo"; self?: number } = {}) => {
    const sp = spec(id);
    const text = generateChat(sp);
    return { sp, text, result: analyzeChat(text, { ...opts, now: NOW }) };
  };

  it("todos los formatos del set se leen completos y con los participantes correctos", () => {
    for (const sp of [...EVAL_SET, ...EXTRA_FORMATS]) {
      const text = generateChat(sp);
      const { chat } = analyzeChat(text, { now: NOW });
      const expectedLines = text.split("\n").filter((l) => /^\u200e?\[?\d/.test(l)).length;
      expect([...chat.participants].sort(), sp.id).toEqual([...sp.people].sort());
      // todo lo que tiene encabezado se contó como mensaje o como aviso de sistema
      expect(chat.count + chat.systemLines, sp.id).toBe(expectedLines);
      expect(chat.format.platform, sp.id).toBe(sp.format.startsWith("ios") ? "ios" : "android");
      expect(chat.format.clock, sp.id).toBe(/_12|_en_us/.test(sp.format) ? "12h" : "24h");
      expect(chat.format.dateOrder, sp.id).toBe(sp.format.includes("_en_us") ? "MDY" : "DMY");
    }
  });

  it("bromas y exageraciones cotidianas no disparan alertas", () => {
    const lines = [
      "[1/2/26, 10:00:00] Ana: me quiero morir de la risa",
      "[1/2/26, 10:01:00] Luis: te voy a matar jajaja",
      "[1/2/26, 10:02:00] Ana: me quiero morir, qué oso 😂",
      ...Array.from({ length: 30 }, (_, i) => `[2/2/26, 11:${String(i).padStart(2, "0")}:00] ${i % 2 ? "Ana" : "Luis"}: relleno ${i}`),
    ];
    expect(analyzeChat(lines.join("\n"), { now: NOW }).bundle.safety.level).toBe(0);
  });

  it("sano: balanceado, sin alertas y con score alto", () => {
    const { result } = run("01-");
    const { stats, derived, safety } = result.bundle;
    expect(stats.scope).toBe("year");
    expect(stats.year).toBe(2026);
    expect(safety.level).toBe(0);
    expect(derived.score.value).toBeGreaterThanOrEqual(62);
    expect(derived.investment!.gap).toBeLessThanOrEqual(14);
  });

  it("ansioso-evitativo: una persona busca y la otra tarda; la inversión lo refleja", () => {
    const { sp, result } = run("03-");
    const { stats, derived, participants } = result.bundle;
    const chaser = participants.indexOf(sp.people[0]);
    const a = stats.people[chaser];
    const b = stats.people[1 - chaser];
    expect(a.initiations / (a.initiations + b.initiations)).toBeGreaterThan(0.7);
    expect(b.replyMedianSec!).toBeGreaterThan(a.replyMedianSec! * 5);
    expect(a.doubleTexts).toBeGreaterThan(b.doubleTexts * 3);
    expect(derived.investment!.leader).toBe(chaser);
    expect(derived.investment!.gap).toBeGreaterThanOrEqual(25);
    expect(derived.archetype).toBe("persigue");
    expect(derived.score.value).toBeLessThan(62);
  });

  it("ghosting / enfriando: el ritmo cae al final", () => {
    for (const id of ["05-", "15-"]) {
      const { result } = run(id);
      expect(result.bundle.stats.trend!.change, id).toBeLessThan(-0.3);
    }
    expect(run("15-").result.bundle.derived.archetype).toBe("enfriando");
    expect(run("05-").result.bundle.derived.archetype).toBe("enfriando");
    expect(run("14-").result.bundle.derived.archetype).toBe("persigue");
  });

  it("control: se detectan frases de riesgo y se piden recursos de ayuda", () => {
    for (const id of ["07-", "08-"]) {
      const { result } = run(id);
      expect(result.bundle.safety.level, id).toBe(2);
      expect(result.bundle.safety.control, id).toBeGreaterThan(10);
    }
  });

  it("arquetipos por conducta: intensos, búhos, logística", () => {
    expect(run("16-").result.bundle.derived.archetype).toBe("intensos");
    expect(run("17-").result.bundle.derived.archetype).toBe("buhos");
    expect(run("18-").result.bundle.derived.archetype).toBe("logistica");
  });

  it("crush: interés alto cuando es mutuo, bajo cuando va en un solo sentido", () => {
    const interestOfOther = (id: string) => {
      const sp = spec(id);
      const first = analyzeChat(generateChat(sp), { now: NOW });
      const me = first.bundle.participants.indexOf(sp.people[0]);
      const b = rederive(first, "crush", me);
      expect(b.derived.interest!.of).toBe(1 - me);
      return b.derived.interest!;
    };
    const mutual = interestOfOther("13-");
    const oneWay = interestOfOther("14-");
    expect(mutual.value).toBeGreaterThan(oneWay.value + 20);
    expect(oneWay.level).toBe("bajo");
    expect(mutual.level).not.toBe("bajo");
  });

  it("grupo: modo grupo automático y premios coherentes", () => {
    const { result } = run("11-");
    const { derived, mode, stats } = result.bundle;
    expect(mode).toBe("grupo");
    const award = (id: string) => derived.awards.find((a) => a.id === id);
    const byMessages = [...stats.people].sort((a, b) => b.messages - a.messages);
    expect(award("motor")!.person).toBe(byMessages[0].index);
    expect(award("fantasma")!.person).toBe(byMessages[byMessages.length - 1].index);
    expect(derived.investment).toBeNull();
  });

  it("cambiar de modo o de 'quién soy' no requiere volver a leer el archivo", () => {
    const { result } = run("13-");
    const b = rederive(result, "crush", 1);
    expect(b.mode).toBe("crush");
    expect(b.derived.interest!.of).toBe(0);
    expect(rederive(result, "crush", null).derived.interest).toBeNull();
  });
});

describe("privacidad: lo que sale del dispositivo", () => {
  const sp = spec("03-");
  const text = generateChat(sp);
  const result = analyzeChat(text, { now: NOW });
  const demo = buildPayload(result, result.bundle, { tier: "demo", locale: "es", self: 0 });
  const full = buildPayload(result, result.bundle, { tier: "full", locale: "es", self: 0 });

  it("ni la muestra ni el resumen llevan nombres reales", () => {
    for (const payload of [demo, full]) {
      const wire = JSON.stringify({ ...payload, sampleInfo: undefined });
      for (const name of sp.people) expect(wire.includes(name), name).toBe(false);
      expect(wire).toContain("Persona A");
      expect(payload.sample).toMatch(/^# \d{4}-\d{2}-\d{2} \S+\n\d\d:\d\d [AB]: /);
    }
  });

  it("respeta el presupuesto y el Pro lee mucho más que el demo", () => {
    expect(demo.sample.length).toBeLessThanOrEqual(22_000 * 1.15);
    expect(full.sample.length).toBeLessThanOrEqual(140_000 * 1.15);
    expect(full.sampleInfo.messages).toBeGreaterThan(demo.sampleInfo.messages * 3);
  });

  it("demo y Pro del mismo chat comparten huella (la compra queda ligada a ese chat)", () => {
    expect(chatFingerprint(demo.sample)).toBe(chatFingerprint(full.sample));
    const other = analyzeChat(generateChat(spec("04-")), { now: NOW });
    const otherDemo = buildPayload(other, other.bundle, { tier: "demo", locale: "es", self: null });
    expect(chatFingerprint(otherDemo.sample)).not.toBe(chatFingerprint(demo.sample));
  });

  it("se borran teléfonos, correos y links, y los nombres dentro del texto", () => {
    const chat = parseChat(
      [
        "[1/1/26, 10:00:00] Mariana López: oye Diego, mi cel nuevo es 55 1234 5678",
        "[1/1/26, 10:01:00] Diego: va Mariana, mándalo a diego.perez@example.com o mira https://ejemplo.com/x?y=1",
        ...Array.from({ length: 22 }, (_, i) => `[2/1/26, 11:${String(i).padStart(2, "0")}:00] ${i % 2 ? "Diego" : "Mariana López"}: relleno ${i}`),
      ].join("\n")
    );
    const sample = buildSample(chat, { budget: 5000 }).text;
    expect(sample).not.toMatch(/Mariana|Diego|López|1234|example\.com|ejemplo\.com/);
    expect(sample).toContain("Persona B");
    expect(sample).toContain("[tel]");
    expect(sample).toContain("[correo]");
    expect(sample).toContain("[link]");
  });

  it("la IA habla de 'Persona A/B' y el navegador pone los nombres de vuelta", () => {
    const out = deanonymize("Persona A inicia el 78% de las veces; Persona B tarda más.", ["Valeria Ruiz", "Rodrigo"], null);
    expect(out).toBe("Valeria inicia el 78% de las veces; Rodrigo tarda más.");
    expect(deanonymize("Persona A busca a Persona B", ["Valeria", "Rodrigo"], 0, "tú")).toBe("tú busca a Rodrigo");
  });

  it("búsqueda de pasajes para una pregunta: encuentra contexto y sigue anonimizada", () => {
    const passages = retrieveForQuestion(result.chat, "¿por qué siempre desaparece y no contesta?", 6000);
    expect(passages.length).toBeGreaterThan(200);
    for (const name of sp.people) expect(passages.includes(name)).toBe(false);
  });
});

describe("chat enorme", () => {
  it("lee y analiza cientos de miles de mensajes en segundos", () => {
    const text = generateChat(HUGE);
    const t0 = performance.now();
    const result = analyzeChat(text, { now: NOW });
    const t1 = performance.now();
    const full = buildPayload(result, result.bundle, { tier: "full", locale: "es", self: null });
    const t2 = performance.now();
    console.log(
      `[enorme] ${(text.length / 1e6).toFixed(1)} MB · ${result.chat.count.toLocaleString("en")} mensajes · análisis ${Math.round(t1 - t0)} ms · muestra ${Math.round(t2 - t1)} ms · cobertura IA ${(full.coverage * 100).toFixed(1)}%`
    );
    expect(result.chat.count).toBeGreaterThan(200_000);
    expect(result.bundle.statsAll.total).toBe(result.chat.count);
    expect(result.bundle.stats.scope).toBe("year");
    expect(full.sample.length).toBeLessThanOrEqual(140_000 * 1.15);
    expect(t2 - t0).toBeLessThan(20_000);
  }, 60_000);
});
