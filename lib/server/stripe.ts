// lib/server/stripe.ts
// Cliente de Stripe (solo servidor). Nunca se imprime la llave ni parte de ella.
import Stripe from "stripe";
import { fakeStripe, isFakeStripeEnabled } from "./dev/fake-stripe";

let _stripe: Stripe | null = null;

export class StripeConfigError extends Error {}

/** true si la llave configurada es de modo live. */
export function isLiveStripeKey(key = process.env.STRIPE_SECRET_KEY ?? ""): boolean {
  return key.startsWith("sk_live_") || key.startsWith("rk_live_");
}

/** Ambiente de Vercel: "production" | "preview" | "development" | undefined (local). */
export function vercelEnv(): string | undefined {
  return process.env.VERCEL_ENV;
}

export function getStripe(): Stripe {
  // Pruebas locales sin llaves (STRIPE_FAKE=1). Imposible de activar en Vercel.
  if (!_stripe && isFakeStripeEnabled()) {
    _stripe = fakeStripe as unknown as Stripe;
  }
  if (!_stripe) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new StripeConfigError("STRIPE_SECRET_KEY no está configurada");
    }
    _stripe = new Stripe(secretKey);
  }
  return _stripe;
}

/**
 * Protege contra cobros reales desde un Preview Deploy o desde local:
 * fuera de producción solo se permite crear sesiones de pago con llaves de modo test.
 * (Se puede forzar con ALLOW_LIVE_STRIPE_OUTSIDE_PROD=1, no recomendado.)
 */
export function assertCanCreateCheckout(): void {
  const env = vercelEnv();
  const isProd = env === "production";
  if (isFakeStripeEnabled()) return;
  if (!isProd && isLiveStripeKey() && process.env.ALLOW_LIVE_STRIPE_OUTSIDE_PROD !== "1") {
    throw new StripeConfigError(
      "Este ambiente no es producción y tiene una llave LIVE de Stripe. " +
        "Configura STRIPE_SECRET_KEY de modo test para Preview/Development."
    );
  }
}

/** Solo para pruebas: permite inyectar un cliente falso. */
export function __setStripeForTests(fake: unknown): void {
  _stripe = fake as Stripe | null;
}
