// lib/client/store.ts
// Guarda en ESTE navegador (IndexedDB) el chat y el resultado, para no pedir el archivo otra vez
// al volver del pago o al recargar. Nada de esto se sube: vive en el dispositivo, caduca a los
// 7 días y se borra con un toque. Si el navegador no deja guardar, todo sigue en memoria.
import type { ChatMode, Locale } from "@/lib/chat";
import type { Report } from "@/lib/report/types";

const DB = "patternlabs";
const STORE = "kv";
const TTL_MS = 7 * 86_400_000;

export interface SavedState {
  createdAt: number;
  mode: ChatMode;
  self: number | null;
  locale: Locale;
  demo: Report | null;
  pro: Report | null;
  questions: Array<{ q: string; a: string }>;
  /** En qué slide iba (para volver ahí después del pago). */
  slide: number;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  try {
    const db = await open();
    return await new Promise<T>((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const r = fn(t.objectStore(STORE));
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      t.oncomplete = () => db.close();
      t.onabort = () => reject(t.error);
    });
  } catch {
    return undefined;
  }
}

export async function saveRaw(text: string): Promise<boolean> {
  const ok = await tx("readwrite", (s) => s.put(text, "raw"));
  return ok !== undefined;
}

export async function loadRaw(): Promise<string | null> {
  const v = await tx<string>("readonly", (s) => s.get("raw") as IDBRequest<string>);
  return typeof v === "string" && v.length > 0 ? v : null;
}

export async function saveState(state: SavedState): Promise<void> {
  await tx("readwrite", (s) => s.put(state, "state"));
}

export async function loadState(): Promise<SavedState | null> {
  const v = await tx<SavedState>("readonly", (s) => s.get("state") as IDBRequest<SavedState>);
  if (!v || typeof v !== "object" || typeof v.createdAt !== "number") return null;
  if (Date.now() - v.createdAt > TTL_MS) {
    // Caduca el chat guardado, no la compra.
    await clearAll({ keepPurchase: true });
    return null;
  }
  return v;
}

/** Borra el chat y el resultado de este dispositivo. La compra se olvida salvo que se pida conservarla. */
export async function clearAll(opts: { keepPurchase?: boolean } = {}): Promise<void> {
  await tx("readwrite", (s) => s.clear());
  if (opts.keepPurchase) return;
  try {
    window.localStorage.removeItem(PURCHASE_KEY);
    window.localStorage.removeItem("patternlabs_purchase");
  } catch {
    // sin acceso a localStorage no hay nada que borrar
  }
}

/* La compra se recuerda solo por su id; el acceso siempre se confirma en el servidor. */
const PURCHASE_KEY = "pl_purchase";

export function savePurchaseId(id: string): void {
  try {
    window.localStorage.setItem(PURCHASE_KEY, id);
  } catch {
    // modo privado
  }
}

export function loadPurchaseId(): string | null {
  try {
    const v = window.localStorage.getItem(PURCHASE_KEY) ?? window.localStorage.getItem("patternlabs_purchase");
    return v && /^cs_(test|live)_[A-Za-z0-9]{8,250}$/.test(v) ? v : null;
  } catch {
    return null;
  }
}

export function forgetPurchaseId(): void {
  try {
    window.localStorage.removeItem(PURCHASE_KEY);
    window.localStorage.removeItem("patternlabs_purchase");
  } catch {
    // modo privado
  }
}

/** Limpia lo que guardaba la versión anterior del sitio (incluía el chat completo en localStorage). */
export function purgeLegacy(): void {
  try {
    for (const k of ["patternlabs_access", "patternlabs_result", "patternlabs_chat_history"]) window.localStorage.removeItem(k);
  } catch {
    // modo privado
  }
}
