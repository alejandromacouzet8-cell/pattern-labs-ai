/// <reference lib="webworker" />
// Web Worker: lee y analiza el chat fuera del hilo principal para que la pantalla no se trabe
// ni con chats de cientos de miles de mensajes. Nada de esto sale del dispositivo.
import { createCore, EngineError, type EngineRequest } from "./engine-core";

const core = createCore();

self.onmessage = (ev: MessageEvent<{ id: number; req: EngineRequest }>) => {
  const { id, req } = ev.data;
  try {
    const result = core.handle(req);
    (self as unknown as Worker).postMessage({ id, ok: true, result });
  } catch (err) {
    const e = err instanceof EngineError ? err : new EngineError("generic", "error");
    (self as unknown as Worker).postMessage({ id, ok: false, code: e.code, message: e.message });
  }
};
