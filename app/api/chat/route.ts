// POST /api/chat — preguntas a la IA sobre el chat. Cada pregunta se valida y se descuenta
// en el servidor contra la compra en Stripe.
import { NextResponse } from "next/server";
import { fakeAnswer, isFakeAiEnabled } from "@/lib/ai/fake";
import { callLlm, LlmError } from "@/lib/ai/llm";
import { cleanAnswer, PayloadError, questionPrompts, validatePayload } from "@/lib/ai/report";
import { BodyError, fail, readJson } from "@/lib/server/http";
import {
  chatBelongsToPurchase,
  chatFingerprint,
  publicEntitlement,
  releaseQuestion,
  LedgerBusyError,
  withPurchaseLock,
  reserveQuestion,
  verifyPurchase,
  type Purchase,
} from "@/lib/server/purchases";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 90;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let purchase = null as Purchase | null;
  let reserved = false;
  try {
    const limited = rateLimit(`chat:${clientKey(req)}`, 30, 10 * 60_000);
    if (!limited.ok) return fail(429, "Demasiadas preguntas seguidas. Espera un momento.", { code: "rate_limited" });

    const body = await readJson(req, 800_000);
    const question = typeof body.question === "string" ? body.question.replace(/\s+/g, " ").trim().slice(0, 500) : "";
    if (question.length < 3) return fail(400, "Escribe tu pregunta.", { code: "bad_request" });
    const payload = validatePayload(body.payload, "full");

    const fp = chatFingerprint(payload.sample);
    const gate = await withPurchaseLock(body.session_id, async () => {
      const verified = await verifyPurchase(body.session_id);
      if (verified.ok === false) return fail(402, "Las preguntas a la IA son parte del reporte Pro.", { code: "payment_required", reason: verified.reason });
      purchase = verified.purchase;
      if (!chatBelongsToPurchase(verified.purchase, fp)) {
        return fail(403, "Tus preguntas aplican al chat que analizaste con tu compra.", { code: "wrong_chat" });
      }
      if (!(await reserveQuestion(verified.purchase))) {
        return NextResponse.json({ error: "Ya usaste todas tus preguntas.", code: "no_questions_left", entitlement: publicEntitlement(verified.purchase) }, { status: 402 });
      }
      return null;
    });
    if (gate) return gate;
    reserved = true;

    const history = Array.isArray(body.history)
      ? body.history
          .filter((h): h is { q: string; a: string } => !!h && typeof (h as any).q === "string" && typeof (h as any).a === "string")
          .slice(-2)
      : [];
    const reportTitles = Array.isArray(body.reportTitles) ? body.reportTitles.filter((t): t is string => typeof t === "string").slice(0, 8) : [];
    const passages = typeof body.passages === "string" ? body.passages : "";

    let answer: string;
    if (isFakeAiEnabled()) {
      answer = fakeAnswer(question, payload);
    } else {
      const { system, user } = questionPrompts({ payload, question, passages, reportTitles, history });
      const llm = await callLlm({ purpose: "question", system, user, json: null, maxOutputTokens: 1400, cacheable: true });
      answer = cleanAnswer(llm.text);
    }
    return NextResponse.json({ answer, entitlement: purchase ? publicEntitlement(purchase) : undefined });
  } catch (err) {
    // Si falló algo nuestro, la pregunta no se cobra.
    if (purchase && reserved) await releaseQuestion(purchase).catch(() => {});
    if (err instanceof LedgerBusyError) return fail(503, "No pudimos registrar tu pregunta en este momento. Intenta de nuevo.", { code: "busy" });
    if (err instanceof BodyError) return fail(err.status, err.message, { code: "bad_request" });
    if (err instanceof PayloadError) return fail(400, "Los datos del chat no son válidos.", { code: "bad_payload" });
    console.error("[chat] error", { name: (err as Error)?.name ?? "Error", status: err instanceof LlmError ? err.status : 500 });
    return fail(502, "No se pudo responder la pregunta.", { code: "ai_failed" });
  }
}
