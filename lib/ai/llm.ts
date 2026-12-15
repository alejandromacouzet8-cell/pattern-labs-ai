// lib/ai/llm.ts
// Capa única para llamar al modelo de IA, con cadena de respaldo.
//
// Por qué existe: `gpt-4o-mini` (el modelo que usaba la app) se apaga el 14-ene-2027.
// El reemplazo oficial es `gpt-6-luna`, que se usa con la Responses API. Para que un cambio
// de modelo nunca tumbe el producto, cada llamada intenta en orden:
//   1) el modelo configurado, 2) variantes más simples de la misma petición,
//   3) el siguiente modelo de la cadena.
// Nunca se registra contenido del chat: solo modelo, tokens y duración.

export type LlmPurpose = "demo" | "full" | "question";

export interface LlmRequest {
  purpose: LlmPurpose;
  system: string;
  user: string;
  /** Esquema JSON estricto, "object" para JSON libre, o null para texto. */
  json?: { name: string; schema: Record<string, unknown> } | "object" | null;
  maxOutputTokens: number;
  /** true cuando el mismo contexto se repite entre llamadas (preguntas): deja activa la caché de prompt. */
  cacheable?: boolean;
  timeoutMs?: number;
}

export interface LlmResult {
  text: string;
  provider: string;
  model: string;
  usage: { input: number; output: number; cached: number };
  ms: number;
}

export class LlmError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

type Target = { provider: "openai" | "openai-chat" | "anthropic"; model: string };

const DEFAULTS: Record<LlmPurpose, string> = {
  demo: "openai:gpt-6-luna",
  full: "openai:gpt-6.1-terra",
  question: "openai:gpt-6-luna",
};

function parseTarget(spec: string): Target | null {
  const idx = spec.indexOf(":");
  if (idx === -1) return { provider: "openai", model: spec.trim() };
  const provider = spec.slice(0, idx).trim();
  const model = spec.slice(idx + 1).trim();
  if (!model) return null;
  if (provider === "openai" || provider === "openai-chat" || provider === "anthropic") return { provider, model };
  return null;
}

/** Cadena de modelos para un propósito: env → default → respaldo barato → modelo anterior. */
export function modelChain(purpose: LlmPurpose): Target[] {
  const envKey = purpose === "demo" ? "AI_MODEL_DEMO" : purpose === "full" ? "AI_MODEL_PRO" : "AI_MODEL_QUESTION";
  const specs = [
    process.env[envKey],
    // Con llave de Anthropic, Claude va primero (Sonnet para el reporte Pro, Haiku para lo demás)
    // y Haiku queda de respaldo antes de OpenAI.
    process.env.ANTHROPIC_API_KEY && purpose === "full" ? "anthropic:claude-sonnet-5-5" : undefined,
    process.env.ANTHROPIC_API_KEY ? "anthropic:claude-haiku-5-5" : undefined,
    DEFAULTS[purpose],
    "openai:gpt-6-luna",
    // Respaldo temporal: deja de existir el 14-ene-2027. Se puede apagar con AI_LEGACY_FALLBACK=0.
    process.env.AI_LEGACY_FALLBACK === "0" ? undefined : "openai-chat:gpt-4o-mini",
  ];
  const seen = new Set<string>();
  const chain: Target[] = [];
  for (const spec of specs) {
    if (!spec) continue;
    const t = parseTarget(spec);
    if (!t) continue;
    if (t.provider === "anthropic" && !process.env.ANTHROPIC_API_KEY) continue;
    if (t.provider !== "anthropic" && !process.env.OPENAI_API_KEY) continue;
    const key = `${t.provider}:${t.model}`;
    if (seen.has(key)) continue;
    seen.add(key);
    chain.push(t);
  }
  return chain;
}

// Variante de petición que ya funcionó para cada modelo (evita repetir intentos fallidos).
const workingVariant = new Map<string, number>();

async function postJson(url: string, headers: Record<string, string>, body: unknown, timeoutMs: number) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { status: res.status, data: data as Record<string, any> | null };
  } finally {
    clearTimeout(timer);
  }
}

function openAiReasoning(model: string): Record<string, unknown> {
  // Luna y Terra aceptan "none"; los modelos mayores exigen al menos "low".
  const none = /luna|terra|mini|nano/i.test(model);
  return { effort: none ? "none" : "low" };
}

async function callOpenAiResponses(t: Target, req: LlmRequest, timeoutMs: number): Promise<LlmResult> {
  const base: Record<string, unknown> = {
    model: t.model,
    instructions: req.system,
    input: req.user,
    max_output_tokens: req.maxOutputTokens,
    store: false,
  };
  const schemaFormat =
    req.json && req.json !== "object"
      ? { format: { type: "json_schema", name: req.json.name, schema: req.json.schema, strict: true } }
      : null;
  const objectFormat = req.json ? { format: { type: "json_object" } } : null;
  // De la petición más completa a la más simple.
  const variants: Array<Record<string, unknown>> = [];
  const cache = req.cacheable ? {} : { prompt_cache_options: { mode: "explicit" } };
  if (schemaFormat) variants.push({ ...base, reasoning: openAiReasoning(t.model), text: schemaFormat, ...cache });
  if (objectFormat) variants.push({ ...base, reasoning: openAiReasoning(t.model), text: objectFormat });
  variants.push(objectFormat ? { ...base, text: objectFormat } : { ...base, reasoning: openAiReasoning(t.model) });
  variants.push({ ...base });

  const key = `${t.provider}:${t.model}:${req.json && req.json !== "object" ? "schema" : req.json ? "object" : "text"}`;
  const startAt = workingVariant.get(key) ?? 0;
  let lastStatus = 500;
  for (let v = startAt; v < variants.length; v++) {
    const started = Date.now();
    const { status, data } = await postJson(
      "https://api.openai.com/v1/responses",
      { authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      variants[v],
      timeoutMs
    );
    lastStatus = status;
    if (status !== 200) {
      // Solo el tipo y mensaje de error de Anthropic; nunca el contenido del chat.
      console.error("[llm] anthropic error", { model: t.model, status, type: data?.error?.type, msg: String(data?.error?.message ?? "").slice(0, 200) });
    }
    if (status === 200 && data) {
      let text = "";
      for (const item of (data.output as Array<Record<string, any>>) ?? []) {
        if (item.type !== "message") continue;
        for (const part of item.content ?? []) {
          if (part.type === "output_text" && typeof part.text === "string") text += part.text;
        }
      }
      if (!text && typeof data.output_text === "string") text = data.output_text;
      if (!text) {
        console.error("[llm] anthropic sin texto", {
          model: t.model,
          stop: data.stop_reason,
          parts: ((data.content as Array<Record<string, any>>) ?? []).map((p) => p.type),
          out: data.usage?.output_tokens,
        });
        // negativa del modelo o respuesta truncada: se intenta con el siguiente modelo
        throw new LlmError("respuesta vacía del modelo", 502);
      }
      workingVariant.set(key, v);
      const usage = data.usage ?? {};
      return {
        text,
        provider: t.provider,
        model: t.model,
        usage: {
          input: usage.input_tokens ?? 0,
          output: usage.output_tokens ?? 0,
          cached: usage.input_tokens_details?.cached_tokens ?? 0,
        },
        ms: Date.now() - started,
      };
    }
    // 400/404/422: parámetro o modelo no aceptado → siguiente variante. Lo demás no se arregla simplificando.
    if (status !== 400 && status !== 404 && status !== 422) break;
    if (status === 404) break;
  }
  throw new LlmError(`OpenAI respondió ${lastStatus}`, lastStatus);
}

async function callOpenAiChat(t: Target, req: LlmRequest, timeoutMs: number): Promise<LlmResult> {
  const started = Date.now();
  const body: Record<string, unknown> = {
    model: t.model,
    messages: [
      { role: "system", content: req.system },
      { role: "user", content: req.user },
    ],
    max_tokens: Math.min(req.maxOutputTokens, 16000),
    temperature: 0.3,
  };
  if (req.json) body.response_format = { type: "json_object" };
  const { status, data } = await postJson(
    "https://api.openai.com/v1/chat/completions",
    { authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body,
    timeoutMs
  );
  const text = data?.choices?.[0]?.message?.content;
  if (status !== 200 || typeof text !== "string" || !text) throw new LlmError(`OpenAI (chat) respondió ${status}`, status);
  return {
    text,
    provider: t.provider,
    model: t.model,
    usage: {
      input: data?.usage?.prompt_tokens ?? 0,
      output: data?.usage?.completion_tokens ?? 0,
      cached: data?.usage?.prompt_tokens_details?.cached_tokens ?? 0,
    },
    ms: Date.now() - started,
  };
}

async function callAnthropic(t: Target, req: LlmRequest, timeoutMs: number): Promise<LlmResult> {
  const started = Date.now();
  const base: Record<string, unknown> = {
    model: t.model,
    max_tokens: req.maxOutputTokens,
    system: req.cacheable ? [{ type: "text", text: req.system }] : req.system,
    messages: [{ role: "user", content: req.user }],
  };
  if (req.cacheable) base.cache_control = { type: "ephemeral" };
  // Sin razonamiento extendido: si no, el modelo puede gastar todo el límite pensando y no escribir texto.
  const withThinkingOff = { thinking: { type: "disabled" } };
  const variants: Array<Record<string, unknown>> = [];
  if (req.json && req.json !== "object") {
    variants.push({ ...base, ...withThinkingOff, output_config: { format: { type: "json_schema", schema: req.json.schema } } });
  }
  variants.push({ ...base, ...withThinkingOff });
  // Sonnet 5.5 no acepta "disabled": para apagar el razonamiento pide "between_tools".
  variants.push({ ...base, thinking: { type: "between_tools" } });
  variants.push({ ...base });
  let lastStatus = 500;
  for (const body of variants) {
    const { status, data } = await postJson(
      "https://api.anthropic.com/v1/messages",
      { "x-api-key": process.env.ANTHROPIC_API_KEY ?? "", "anthropic-version": "2023-06-01" },
      body,
      timeoutMs
    );
    lastStatus = status;
    if (status !== 200) {
      // Solo el tipo y mensaje de error de Anthropic; nunca el contenido del chat.
      console.error("[llm] anthropic error", { model: t.model, status, type: data?.error?.type, msg: String(data?.error?.message ?? "").slice(0, 200) });
    }
    if (status === 200 && data) {
      let text = "";
      for (const part of (data.content as Array<Record<string, any>>) ?? []) {
        if (part.type === "text" && typeof part.text === "string") text += part.text;
      }
      if (!text) {
        console.error("[llm] anthropic sin texto", {
          model: t.model,
          stop: data.stop_reason,
          parts: ((data.content as Array<Record<string, any>>) ?? []).map((p) => p.type),
          out: data.usage?.output_tokens,
        });
        // Respuesta vacía (por ejemplo, se acabó el límite razonando): se intenta la siguiente variante.
        lastStatus = 502;
        continue;
      }
      const usage = data.usage ?? {};
      return {
        text,
        provider: t.provider,
        model: t.model,
        usage: {
          input: (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0),
          output: usage.output_tokens ?? 0,
          cached: usage.cache_read_input_tokens ?? 0,
        },
        ms: Date.now() - started,
      };
    }
    if (status !== 400 && status !== 422 && status !== 200) break;
  }
  throw new LlmError(`Anthropic respondió ${lastStatus}`, lastStatus);
}

export async function callLlm(req: LlmRequest): Promise<LlmResult> {
  const chain = modelChain(req.purpose);
  if (chain.length === 0) throw new LlmError("No hay proveedor de IA configurado (falta OPENAI_API_KEY)", 503);
  const timeoutMs = req.timeoutMs ?? 50_000;
  let lastError: LlmError | null = null;
  for (let i = 0; i < chain.length; i++) {
    const t = chain[i];
    try {
      const result =
        t.provider === "anthropic"
          ? await callAnthropic(t, req, timeoutMs)
          : t.provider === "openai-chat"
            ? await callOpenAiChat(t, req, timeoutMs)
            : await callOpenAiResponses(t, req, timeoutMs);
      console.log("[llm]", {
        purpose: req.purpose,
        model: `${result.provider}:${result.model}`,
        fallback: i,
        in: result.usage.input,
        cached: result.usage.cached,
        out: result.usage.output,
        ms: result.ms,
      });
      return result;
    } catch (err) {
      const status = err instanceof LlmError ? err.status : (err as Error)?.name === "AbortError" ? 504 : 500;
      lastError = err instanceof LlmError ? err : new LlmError((err as Error)?.name ?? "error", status);
      console.error("[llm] falló", { purpose: req.purpose, model: `${t.provider}:${t.model}`, status });
      // Llave inválida o sin permiso: ningún otro modelo del mismo proveedor va a funcionar.
      if (status === 401 || status === 403) {
        const next = chain.slice(i + 1).findIndex((n) => (n.provider === "anthropic") !== (t.provider === "anthropic"));
        if (next === -1) break;
      }
    }
  }
  throw lastError ?? new LlmError("La IA no respondió", 502);
}

/** Convierte la salida del modelo a JSON tolerando texto alrededor o comas sobrantes. */
export function parseJsonLoose<T = unknown>(text: string): T {
  const clean = (s: string) => s.replace(/,(\s*[}\]])/g, "$1").replace(/,,+/g, ",");
  const fenced = text.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "");
  try {
    return JSON.parse(clean(fenced)) as T;
  } catch {
    const match = fenced.match(/\{[\s\S]*\}/);
    if (!match) throw new LlmError("La IA devolvió una respuesta inválida.", 502);
    try {
      return JSON.parse(clean(match[0])) as T;
    } catch {
      throw new LlmError("La IA devolvió una respuesta inválida.", 502);
    }
  }
}
