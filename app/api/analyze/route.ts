// POST /api/analyze — recibe SOLO el resumen numérico y la muestra anonimizada (nunca el chat
// completo ni nombres reales) y devuelve el reporte redactado por la IA.
import { NextResponse } from "next/server";
import { fakeReportRaw, isFakeAiEnabled } from "@/lib/ai/fake";
import { LlmError } from "@/lib/ai/llm";
import { buildReport, generateReport, PayloadError, validatePayload } from "@/lib/ai/report";
import type { AnalyzeResponse } from "@/lib/report/types";
import { BodyError, fail, readJson } from "@/lib/server/http";
import { chatFingerprint, LedgerBusyError, publicEntitlement, releaseAnalysis, reserveAnalysis, verifyPurchase, withPurchaseLock, type Purchase } from "@/lib/server/purchases";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let purchase = null as Purchase | null;
  let fingerprint = "";
  let reserved = false;

  try {
    const body = await readJson(req, 700_000);
    const tier = body.tier === "full" ? "full" : "demo";
    const payload = validatePayload(body.payload, tier);

    if (tier === "full") {
      // 🔐 El reporte Pro solo existe si Stripe confirma el pago de este session_id.
      fingerprint = chatFingerprint(payload.sample);
      const fp = fingerprint;
      const gate = await withPurchaseLock(body.session_id, async () => {
        const verified = await verifyPurchase(body.session_id);
        if (verified.ok === false) {
          const pending = verified.reason === "pending";
          return fail(402, pending ? "Tu pago aún no se acredita." : "No pudimos confirmar tu pago.", {
            code: pending ? "payment_pending" : "payment_required",
            reason: verified.reason,
          });
        }
        purchase = verified.purchase;
        const slot = await reserveAnalysis(verified.purchase, fp);
        if (slot.ok === false) {
          return fail(402, "Esta compra ya se usó con otro chat.", { code: "entitlement_used", reason: slot.reason });
        }
        return null;
      });
      if (gate) return gate;
      reserved = true;
    } else {
      // Análisis gratis: límite por IP para que nadie nos queme la cuenta de IA.
      const key = clientKey(req);
      const hour = rateLimit(`demo:h:${key}`, 30, 60 * 60_000);
      const day = rateLimit(`demo:d:${key}`, 120, 24 * 60 * 60_000);
      if (!hour.ok || !day.ok) {
        return fail(429, "Límite de análisis gratis alcanzado.", { code: "rate_limited" }, {
          "Retry-After": String(Math.max(hour.retryAfterSec, day.retryAfterSec)),
        });
      }
    }

    const demoTitles = Array.isArray(body.demoTitles) ? body.demoTitles.filter((t): t is string => typeof t === "string") : [];
    const report = isFakeAiEnabled()
      ? buildReport(fakeReportRaw(payload), payload)
      : (await generateReport(payload, { demoTitles })).report;

    // Privacidad: en logs solo van conteos, nunca contenido ni alias.
    console.log("[analyze]", { tier, mode: payload.mode, locale: payload.locale, sampleChars: payload.sample.length, safety: report.safety });

    const out: AnalyzeResponse = { ok: true, report };
    if (purchase) out.entitlement = publicEntitlement(purchase);
    return NextResponse.json(out);
  } catch (err) {
    if (purchase && reserved) await releaseAnalysis(purchase, fingerprint).catch(() => {});
    if (err instanceof LedgerBusyError) return fail(503, "No pudimos registrar tu compra en este momento. Intenta de nuevo.", { code: "busy" });
    if (err instanceof BodyError) return fail(err.status, err.message, { code: "bad_request" });
    if (err instanceof PayloadError) return fail(400, "Los datos del análisis no son válidos.", { code: "bad_payload" });
    const status = err instanceof LlmError ? err.status : 500;
    console.error("[analyze] error", { name: (err as Error)?.name ?? "Error", status });
    return fail(status === 503 ? 503 : 502, "La IA no pudo terminar el análisis.", { code: "ai_failed" });
  }
}
