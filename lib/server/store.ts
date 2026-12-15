// lib/server/store.ts
// Registro OPCIONAL de compras y eventos del embudo en Supabase (vía REST, sin SDK).
// Si SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY no están, todo esto no hace nada y el sitio
// funciona igual: el acceso de pago nunca depende de esta base de datos.
const url = () => process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY;

export function storeEnabled(): boolean {
  return !!url() && !!key();
}

async function insert(table: string, row: Record<string, unknown>, upsertOn?: string): Promise<boolean> {
  if (!storeEnabled()) return false;
  try {
    const res = await fetch(`${url()}/rest/v1/${table}${upsertOn ? `?on_conflict=${upsertOn}` : ""}`, {
      method: "POST",
      headers: {
        apikey: key()!,
        authorization: `Bearer ${key()}`,
        "content-type": "application/json",
        prefer: upsertOn ? "resolution=merge-duplicates,return=minimal" : "return=minimal",
      },
      body: JSON.stringify(row),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface PurchaseRow {
  session_id: string;
  status: "paid" | "pending" | "refunded" | "failed";
  plan: string;
  amount: number | null;
  currency: string | null;
  country: string | null;
  livemode: boolean;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  ref?: string | null;
}

export function recordPurchase(row: PurchaseRow): Promise<boolean> {
  return insert("purchases", { ...row, updated_at: new Date().toISOString() }, "session_id");
}

export interface FunnelEventRow {
  event: string;
  mode?: string | null;
  locale?: string | null;
  country?: string | null;
  source?: string | null;
  campaign?: string | null;
  content?: string | null;
  ref?: string | null;
  /** id anónimo de la visita (aleatorio, vive en sessionStorage; no identifica a la persona) */
  visit?: string | null;
}

export function recordEvent(row: FunnelEventRow): Promise<boolean> {
  return insert("funnel_events", { ...row });
}
