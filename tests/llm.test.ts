import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callLlm, modelChain, parseJsonLoose } from "../lib/ai/llm";

type Call = { url: string; body: Record<string, any> };
let calls: Call[] = [];

function mockFetch(handler: (call: Call, n: number) => { status: number; json: unknown }) {
  calls = [];
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    const call = { url, body: JSON.parse(init.body) };
    calls.push(call);
    const out = handler(call, calls.length);
    return { status: out.status, json: async () => out.json };
  });
}

const responsesOk = (text: string) => ({
  status: 200,
  json: { output: [{ type: "reasoning" }, { type: "message", content: [{ type: "output_text", text }] }], usage: { input_tokens: 10, output_tokens: 5 } },
});

beforeEach(() => {
  vi.stubEnv("OPENAI_API_KEY", "sk-test-not-real");
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubEnv("AI_MODEL_DEMO", "");
  vi.stubEnv("AI_MODEL_PRO", "");
  vi.stubEnv("AI_LEGACY_FALLBACK", "");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("capa de IA: migración de modelo con respaldo", () => {
  it("por defecto ya no arranca con gpt-4o-mini (se apaga el 14-ene-2027)", () => {
    expect(modelChain("demo").map((t) => t.model)).toEqual(["gpt-6-luna", "gpt-4o-mini"]);
    expect(modelChain("full").map((t) => t.model)).toEqual(["gpt-6.1-terra", "gpt-6-luna", "gpt-4o-mini"]);
    vi.stubEnv("AI_LEGACY_FALLBACK", "0");
    expect(modelChain("demo").map((t) => t.model)).toEqual(["gpt-6-luna"]);
  });

  it("usa la Responses API sin guardar la respuesta y sin razonamiento facturable", async () => {
    mockFetch(() => responsesOk('{"ok":true}'));
    const r = await callLlm({ purpose: "demo", system: "sys", user: "hola", json: "object", maxOutputTokens: 100 });
    expect(r.text).toBe('{"ok":true}');
    expect(r.model).toBe("gpt-6-luna");
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain("/v1/responses");
    expect(calls[0].body).toMatchObject({ store: false, reasoning: { effort: "none" }, instructions: "sys", input: "hola" });
  });

  it("si el modelo rechaza un parámetro, simplifica la petición antes de rendirse", async () => {
    mockFetch((_c, n) => (n === 1 ? { status: 400, json: { error: { message: "unknown parameter" } } } : responsesOk("{}")));
    const r = await callLlm({
      purpose: "full",
      system: "s",
      user: "u",
      json: { name: "reporte_x", schema: { type: "object", properties: {}, additionalProperties: false } },
      maxOutputTokens: 100,
    });
    expect(r.model).toBe("gpt-6.1-terra");
    expect(calls).toHaveLength(2);
    expect(calls[0].body.text.format.type).toBe("json_schema");
    expect(calls[1].body.text.format.type).toBe("json_object");
  });

  it("si el modelo no existe, pasa al siguiente de la cadena y al final al anterior", async () => {
    mockFetch((c) => {
      if (c.url.includes("/v1/responses")) return { status: 404, json: { error: { code: "model_not_found" } } };
      return { status: 200, json: { choices: [{ message: { content: "respuesta" } }], usage: { prompt_tokens: 3, completion_tokens: 2 } } };
    });
    const r = await callLlm({ purpose: "full", system: "s", user: "u", json: null, maxOutputTokens: 100 });
    expect(r.provider).toBe("openai-chat");
    expect(r.model).toBe("gpt-4o-mini");
    expect(calls.map((c) => c.body.model)).toEqual(["gpt-6.1-terra", "gpt-6-luna", "gpt-4o-mini"]);
  });

  it("con llave inválida no insiste con más modelos del mismo proveedor", async () => {
    mockFetch(() => ({ status: 401, json: { error: {} } }));
    await expect(callLlm({ purpose: "demo", system: "s", user: "u", json: null, maxOutputTokens: 10 })).rejects.toMatchObject({ status: 401 });
    expect(calls).toHaveLength(1);
  });

  it("sin llave configurada avisa claro", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    await expect(callLlm({ purpose: "demo", system: "s", user: "u", json: null, maxOutputTokens: 10 })).rejects.toMatchObject({ status: 503 });
  });

  it("nunca registra el contenido del chat en logs", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    mockFetch(() => responsesOk("ok"));
    await callLlm({ purpose: "question", system: "CHAT SECRETO: Ana dijo te amo", user: "¿me quiere?", json: null, maxOutputTokens: 10, cacheable: true });
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/SECRETO|te amo|me quiere/);
    expect(calls[0].body.prompt_cache_options).toBeUndefined();
  });

  it("parseJsonLoose tolera bloques de código, texto alrededor y comas sobrantes", () => {
    expect(parseJsonLoose('```json\n{"a":1,}\n```')).toEqual({ a: 1 });
    expect(parseJsonLoose('Claro, aquí va: {"a":[1,2,],}  listo')).toEqual({ a: [1, 2] });
    expect(() => parseJsonLoose("sin json")).toThrow();
  });
});
