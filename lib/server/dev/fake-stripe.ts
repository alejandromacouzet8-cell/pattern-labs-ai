// lib/server/dev/fake-stripe.ts
// Stripe de mentiras EN MEMORIA para pruebas automáticas y para probar el flujo completo en local
// sin llaves. Nunca se activa en Vercel (ver isFakeStripeEnabled).
type Meta = Record<string, string>;

type FakeCharge = { id: string; refunded: boolean; disputed: boolean };
type FakePI = { id: string; metadata: Meta; latest_charge: FakeCharge };
type FakeSession = {
  id: string;
  object: "checkout.session";
  mode: string;
  status: "open" | "complete" | "expired";
  payment_status: "paid" | "unpaid" | "no_payment_required";
  metadata: Meta;
  livemode: boolean;
  created: number;
  amount_total: number | null;
  currency: string | null;
  url: string | null;
  success_url: string;
  cancel_url: string;
  payment_intent: string | null;
  customer_details: { address: { country: string | null } } | null;
};

type Store = { sessions: Map<string, FakeSession>; intents: Map<string, FakePI>; seq: number };

function store(): Store {
  const g = globalThis as unknown as { __plFakeStripe?: Store };
  if (!g.__plFakeStripe) g.__plFakeStripe = { sessions: new Map(), intents: new Map(), seq: 0 };
  return g.__plFakeStripe;
}

function notFound(): never {
  const err = new Error("No such resource") as Error & { statusCode: number; code: string };
  err.statusCode = 404;
  err.code = "resource_missing";
  throw err;
}

function mergeMeta(target: Meta, patch: Record<string, string | null | undefined> | undefined) {
  if (!patch) return;
  for (const [k, v] of Object.entries(patch)) {
    if (v === "" || v === null || v === undefined) delete target[k];
    else target[k] = String(v);
  }
}

function rand(n: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function isFakeStripeEnabled(): boolean {
  return process.env.STRIPE_FAKE === "1" && !process.env.VERCEL;
}

export const fakeStripe = {
  checkout: {
    sessions: {
      async create(params: {
        mode?: string;
        metadata?: Meta;
        success_url?: string;
        cancel_url?: string;
        line_items?: Array<{ price?: string; price_data?: { currency?: string; unit_amount?: number }; quantity?: number }>;
        [key: string]: unknown;
      }) {
        const s = store();
        const id = `cs_test_fake${rand(40)}`;
        const item = params.line_items?.[0]?.price_data;
        const session: FakeSession = {
          id,
          object: "checkout.session",
          mode: params.mode ?? "payment",
          status: "open",
          payment_status: "unpaid",
          metadata: { ...(params.metadata ?? {}) },
          livemode: false,
          created: Math.floor(Date.now() / 1000),
          amount_total: item?.unit_amount ?? 14900,
          currency: item?.currency ?? "mxn",
          url: null,
          success_url: params.success_url ?? "",
          cancel_url: params.cancel_url ?? "",
          payment_intent: null,
          customer_details: null,
        };
        try {
          const origin = new URL(session.success_url).origin;
          session.url = `${origin}/dev/pago?session_id=${id}`;
        } catch {
          session.url = `/dev/pago?session_id=${id}`;
        }
        s.sessions.set(id, session);
        return { ...session };
      },
      async retrieve(id: string, opts?: { expand?: string[] }) {
        const s = store();
        const session = s.sessions.get(id);
        if (!session) notFound();
        const out: Record<string, unknown> = { ...session, metadata: { ...session.metadata } };
        if (session.payment_intent && opts?.expand?.some((e) => e.startsWith("payment_intent"))) {
          const pi = s.intents.get(session.payment_intent)!;
          out.payment_intent = { ...pi, metadata: { ...pi.metadata }, latest_charge: { ...pi.latest_charge } };
        }
        return out;
      },
      async update(id: string, params: { metadata?: Record<string, string | null> }) {
        const session = store().sessions.get(id);
        if (!session) notFound();
        mergeMeta(session.metadata, params.metadata);
        return { ...session };
      },
      async list(params: { payment_intent?: string }) {
        const data = [...store().sessions.values()].filter((s) => s.payment_intent === params.payment_intent);
        return { data };
      },
    },
  },
  prices: {
    async retrieve(_id: string) {
      return { id: _id, unit_amount: 14900, currency: "mxn" };
    },
  },
  paymentIntents: {
    async retrieve(id: string) {
      const pi = store().intents.get(id);
      if (!pi) notFound();
      return { ...pi, metadata: { ...pi.metadata } };
    },
    async update(id: string, params: { metadata?: Record<string, string | null> }) {
      const pi = store().intents.get(id);
      if (!pi) notFound();
      mergeMeta(pi.metadata, params.metadata);
      return { ...pi, metadata: { ...pi.metadata } };
    },
  },

  // ---- ayudas solo para pruebas / flujo local ----
  __pay(id: string, opts: { free?: boolean; country?: string } = {}) {
    const s = store();
    const session = s.sessions.get(id);
    if (!session) notFound();
    session.status = "complete";
    session.customer_details = { address: { country: opts.country ?? "MX" } };
    if (opts.free) {
      session.payment_status = "no_payment_required";
      session.amount_total = 0;
      return;
    }
    session.payment_status = "paid";
    const piId = `pi_fake${rand(20)}`;
    s.intents.set(piId, { id: piId, metadata: {}, latest_charge: { id: `ch_fake${rand(12)}`, refunded: false, disputed: false } });
    session.payment_intent = piId;
  },
  __completeUnpaid(id: string) {
    const session = store().sessions.get(id);
    if (!session) notFound();
    session.status = "complete";
    session.payment_status = "unpaid";
  },
  __refund(id: string) {
    const s = store();
    const session = s.sessions.get(id);
    if (!session || !session.payment_intent) notFound();
    s.intents.get(session.payment_intent)!.latest_charge.refunded = true;
  },
  __expire(id: string) {
    const session = store().sessions.get(id);
    if (!session) notFound();
    session.status = "expired";
  },
  __reset() {
    const s = store();
    s.sessions.clear();
    s.intents.clear();
  },
};

export type FakeStripe = typeof fakeStripe;
