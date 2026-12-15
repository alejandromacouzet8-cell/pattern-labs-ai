// Lo que sale del dispositivo no debe llevar nombres de participantes, teléfonos, correos ni enlaces.
import { describe, expect, it } from "vitest";
import { buildScrubber, deanonymize, displayName, parseChat } from "@/lib/chat";

describe("anonimización de la muestra", () => {
  const s = buildScrubber(["María José Pérez", "Sofía", "Ana", "Leo"]);

  it("cambia nombres sin importar acentos ni mayúsculas", () => {
    for (const t of ["maria", "MARIA JOSE", "perez", "María", "sofia", "SOFÍA", "ana", "ANA", "Leo"]) {
      expect(s.scrub(`oye ${t}, ven`)).not.toMatch(new RegExp(t, "i"));
    }
  });

  it("no rompe palabras comunes que coinciden con un nombre corto", () => {
    expect(s.scrub("ya leo el libro")).toBe("ya leo el libro");
    expect(s.scrub("mañana te veo")).toBe("mañana te veo");
  });

  it("tapa teléfonos con espacios, guiones o prefijo", () => {
    for (const t of ["55 12 34 56 78", "55-12-34-56-78", "+52 55 12 34 56 78", "998 123 45 67", "55551234", "(55) 1234-5678"]) {
      const out = s.scrub(`mi cel es ${t} ok`);
      expect(out).toContain("[tel]");
      expect(out.replace(/\D/g, "").length).toBeLessThan(4);
    }
  });

  it("no toma por teléfono horas, fechas cortas ni cantidades chicas", () => {
    expect(s.scrub("nos vemos 10:30 el 12/05")).toBe("nos vemos 10:30 el 12/05");
    expect(s.scrub("son 1500 pesos")).toBe("son 1500 pesos");
  });

  it("tapa enlaces sin http, correos y usuarios", () => {
    expect(s.scrub("mira instagram.com/usuario.x y bit.ly/3abc")).toBe("mira [link] y [link]");
    expect(s.scrub("escríbeme a ana.lopez@correo.com")).toContain("[correo]");
    expect(s.scrub("sígueme: @usuario_99")).toBe("sígueme: [usuario]");
  });
});

describe("nombres en pantalla", () => {
  it("no deja adornos ni abreviaturas como nombre", () => {
    expect(displayName("Mi Amor")).toBe("Mi Amor");
    expect(displayName("💛 Beto")).toBe("Beto");
    expect(displayName("Dr. Luis")).toBe("Dr. Luis");
    expect(displayName("~ Carlos")).toBe("Carlos");
    expect(displayName("Mariana López")).toBe("Mariana");
  });

  it("solo toma por alias la forma con mayúscula", () => {
    const people = Array.from({ length: 10 }, (_, i) => `Nombre${i}`);
    expect(deanonymize("the person I would call", people)).toBe("the person I would call");
    expect(deanonymize("Person B replied", people)).toBe("Nombre1 replied");
  });
});

describe("lectura del archivo", () => {
  const line = (d: number, who: string, text: string) => `${d}/11/26, 22:${String(d).padStart(2, "0")} - ${who}: ${text}`;

  it("un mensaje pegado con formato de WhatsApp no convierte la pareja en grupo", () => {
    const rows: string[] = [];
    for (let d = 1; d <= 28; d++) {
      rows.push(line(d, "Ana", "hola, cómo vas?"), line(d, "Luis", "bien, y tú?"));
      if (d === 3) rows.push("3/11/26, 22:00 - Carla Trabajo: mañana junta a las 9");
    }
    const chat = parseChat(rows.join("\n"));
    expect(chat.participants).toEqual(["Ana", "Luis"]);
    expect(chat.count).toBe(56);
    expect(chat.text.some((t) => t.includes("Carla Trabajo: mañana junta"))).toBe(true);
  });

  it("un chat donde solo escribe una persona se rechaza con su propio mensaje", () => {
    const rows = Array.from({ length: 40 }, (_, i) => line((i % 28) + 1, "Ana", `nota ${i}`));
    expect(() => parseChat(rows.join("\n"))).toThrowError(/una persona/);
  });
});
