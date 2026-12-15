// lib/server/og.tsx — imágenes para compartir (historias 9:16) y para enlaces (OG 1200×630).
// Nunca llevan nombres ni mensajes: solo iniciales, números y el arquetipo.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

const C = {
  noche: "#120C2E",
  noche2: "#1B1345",
  noche3: "#2A1F66",
  papel: "#F6F2FF",
  niebla: "#D9D2F5",
  bruma: "#B3A9D9",
  marca: "#EEFF41",
  lila: "#B79CFF",
};

type FontDef = { name: string; data: Buffer; weight: 400 | 600 | 800; style: "normal" };
let fonts: Promise<FontDef[]> | null = null;

function loadFonts(): Promise<FontDef[]> {
  if (!fonts) {
    const dir = path.join(process.cwd(), "assets", "og-fonts");
    fonts = Promise.all([
      readFile(path.join(dir, "BricolageGrotesque-CondensedExtraBold.ttf")),
      readFile(path.join(dir, "BricolageGrotesque-SemiBold.ttf")),
      readFile(path.join(dir, "BricolageGrotesque-Regular.ttf")),
    ]).then(([cond, semi, regular]) => [
      { name: "BricolageCond", data: cond, weight: 800 as const, style: "normal" as const },
      { name: "Bricolage", data: semi, weight: 600 as const, style: "normal" as const },
      { name: "Bricolage", data: regular, weight: 400 as const, style: "normal" as const },
    ]);
    fonts.catch(() => {
      fonts = null;
    });
  }
  return fonts;
}

export type Field = "noche" | "marca" | "lila" | "papel";

const FIELDS: Record<Field, { bg: string; ink: string; soft: string; a: string; b: string; empty: string; pillBg: string; pillInk: string }> = {
  noche: { bg: C.noche, ink: C.papel, soft: C.niebla, a: C.marca, b: C.lila, empty: C.noche3, pillBg: C.marca, pillInk: C.noche },
  marca: { bg: C.marca, ink: C.noche, soft: C.noche, a: C.noche, b: "rgba(18,12,46,0.38)", empty: "rgba(18,12,46,0.14)", pillBg: C.noche, pillInk: C.marca },
  lila: { bg: C.lila, ink: C.noche, soft: C.noche, a: C.noche, b: "rgba(18,12,46,0.38)", empty: "rgba(18,12,46,0.14)", pillBg: C.noche, pillInk: C.papel },
  papel: { bg: C.papel, ink: C.noche, soft: C.noche2, a: C.noche, b: "#7B5CE0", empty: "rgba(18,12,46,0.12)", pillBg: C.noche, pillInk: C.marca },
};

export interface StripData {
  /** Altura 0–1 por barra. */
  h: number[];
  /** 0 = primera persona, 1 = segunda, -1 = sin mensajes. */
  lead: number[];
}

export interface ShareCard {
  field: Field;
  label: string;
  kicker: string;
  big: string;
  lines: string[];
  score: number | null;
  scoreLabel: string;
  initials: [string, string] | null;
  strip: StripData | null;
  cta: string;
  site: string;
}

function bigSize(text: string, numeric: boolean, base: number): number {
  const n = [...text].length;
  if (numeric) return n <= 4 ? base : n <= 6 ? base * 0.8 : n <= 8 ? base * 0.62 : base * 0.5;
  if (n <= 9) return base * 0.62;
  if (n <= 14) return base * 0.5;
  if (n <= 20) return base * 0.42;
  return base * 0.34;
}

function Bars({ strip, colors, height, gap }: { strip: StripData; colors: { a: string; b: string; empty: string }; height: number; gap: number }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", width: "100%", height, gap }}>
      {strip.h.map((h, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: Math.max(8, Math.round(Math.max(h, 0.04) * height)),
            background: strip.lead[i] === -1 ? colors.empty : strip.lead[i] === 0 ? colors.a : colors.b,
            borderRadius: 4,
          }}
        />
      ))}
    </div>
  );
}

/** Tarjeta 1080×1920 para historias. Deja libres las franjas de arriba y abajo que tapa la app. */
export async function renderShareCard(card: ShareCard): Promise<ImageResponse> {
  const f = FIELDS[card.field];
  const numeric = /^[\d.,:%\s]+(am|pm|h|min|d)?$/i.test(card.big.trim());
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: f.bg,
          color: f.ink,
          padding: "250px 88px 270px",
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontFamily: "BricolageCond", fontWeight: 800, fontSize: 60, letterSpacing: -1 }}>pattern labs</div>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 600, color: f.soft }}>{card.label}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          <div style={{ display: "flex", fontSize: 54, fontWeight: 600, color: f.soft }}>{card.kicker}</div>
          <div
            style={{
              display: "flex",
              fontFamily: "BricolageCond",
              fontWeight: 800,
              fontSize: bigSize(card.big, numeric, 400),
              lineHeight: 0.9,
              letterSpacing: -4,
              marginTop: 24,
              color: card.field === "noche" ? C.marca : f.ink,
            }}
          >
            {card.big}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 36 }}>
            {card.lines.map((line, i) => (
              <div key={i} style={{ display: "flex", fontSize: i === 0 ? 58 : 46, fontWeight: i === 0 ? 600 : 400, lineHeight: 1.2, marginTop: i === 0 ? 0 : 18, color: i === 0 ? f.ink : f.soft }}>
                {line}
              </div>
            ))}
          </div>
          {card.strip && card.strip.h.length > 0 ? (
            <div style={{ display: "flex", marginTop: 72 }}>
              <Bars strip={card.strip} colors={f} height={260} gap={6} />
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {card.initials
              ? card.initials.map((ini, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 104,
                      height: 104,
                      borderRadius: 52,
                      marginLeft: i === 0 ? 0 : -18,
                      // En campos claros la segunda inicial va en contorno para que se lea bien.
                      background: i === 0 ? f.a : card.field === "noche" ? f.b : f.bg,
                      color: card.field === "noche" ? C.noche : i === 0 ? f.bg : f.ink,
                      border: `6px solid ${i === 1 && card.field !== "noche" ? f.ink : f.bg}`,
                      fontFamily: "BricolageCond",
                      fontWeight: 800,
                      fontSize: 56,
                    }}
                  >
                    {ini}
                  </div>
                ))
              : null}
            {card.score !== null ? (
              <div style={{ display: "flex", flexDirection: "column", marginLeft: card.initials ? 28 : 0 }}>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 600, color: f.soft }}>{card.scoreLabel}</div>
                <div style={{ display: "flex", fontFamily: "BricolageCond", fontWeight: 800, fontSize: 92, lineHeight: 0.95 }}>{String(card.score)}</div>
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div
              style={{
                display: "flex",
                background: f.pillBg,
                color: f.pillInk,
                borderRadius: 60,
                padding: "22px 40px",
                fontSize: 42,
                fontWeight: 600,
              }}
            >
              {card.cta}
            </div>
            <div style={{ display: "flex", fontSize: 38, fontWeight: 600, marginTop: 18 }}>{card.site}</div>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1920, fonts: await loadFonts() }
  );
}

/** Barras fijas para la imagen genérica (no salen de ningún chat real). */
const DEFAULT_STRIP: StripData = (() => {
  const h: number[] = [];
  const lead: number[] = [];
  let x = 7;
  for (let i = 0; i < 40; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const r = x / 2147483648;
    h.push(0.35 + 0.6 * Math.abs(Math.sin(i / 5.2)) * (0.6 + r * 0.4));
    lead.push(r > 0.46 ? 0 : 1);
  }
  return { h, lead };
})();

export interface OgCard {
  kicker: string;
  title: string;
  subtitle: string;
  score: number | null;
  scoreLabel: string;
  cta: string;
}

/** Imagen 1200×630 para previsualizar enlaces. */
export async function renderOg(card: OgCard): Promise<ImageResponse> {
  const size = [...card.title].length <= 16 ? 132 : [...card.title].length <= 26 ? 108 : 86;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.noche, color: C.papel, padding: "56px 64px", fontFamily: "Bricolage" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontFamily: "BricolageCond", fontWeight: 800, fontSize: 44, letterSpacing: -1 }}>pattern labs</div>
          {card.score !== null ? (
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <div style={{ display: "flex", fontSize: 28, fontWeight: 600, color: C.bruma, marginRight: 14 }}>{card.scoreLabel}</div>
              <div style={{ display: "flex", fontFamily: "BricolageCond", fontWeight: 800, fontSize: 64, color: C.marca }}>{String(card.score)}</div>
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {card.kicker ? <div style={{ display: "flex", fontSize: 34, fontWeight: 600, color: C.niebla }}>{card.kicker}</div> : null}
          <div style={{ display: "flex", fontFamily: "BricolageCond", fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: -2, color: C.marca, marginTop: 8 }}>{card.title}</div>
          <div style={{ display: "flex", fontSize: 36, fontWeight: 400, color: C.niebla, marginTop: 20 }}>{card.subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", width: 760 }}>
            <Bars strip={DEFAULT_STRIP} colors={{ a: C.marca, b: C.lila, empty: C.noche3 }} height={110} gap={5} />
          </div>
          <div style={{ display: "flex", background: C.marca, color: C.noche, borderRadius: 50, padding: "16px 30px", fontSize: 30, fontWeight: 600 }}>{card.cta}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts() }
  );
}
