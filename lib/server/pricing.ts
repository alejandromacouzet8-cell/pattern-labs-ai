// lib/server/pricing.ts
// Precios por región y plan. HOY se cobra un solo precio (STRIPE_PRICE_SINGLE, MX$149).
// La escalera y los precios por país solo se usan con PRICING_V2=1 (decisión de Alejandro).
import type { PlanId } from "./purchases";
import { getStripe } from "./stripe";

export type Region = "MX" | "US" | "EU" | "LATAM" | "BR" | "ROW";

type RegionPrices = { currency: "mxn" | "usd" | "eur" | "brl"; amounts: Record<PlanId, number> };

/** Montos en la unidad mínima de la moneda (centavos). */
export const REGION_PRICES: Record<Region, RegionPrices> = {
  MX: { currency: "mxn", amounts: { pro: 14900, coach: 22900, pack3: 34900 } },
  US: { currency: "usd", amounts: { pro: 999, coach: 1499, pack3: 2499 } },
  EU: { currency: "eur", amounts: { pro: 899, coach: 1299, pack3: 2199 } },
  LATAM: { currency: "usd", amounts: { pro: 699, coach: 999, pack3: 1699 } },
  BR: { currency: "brl", amounts: { pro: 2490, coach: 3990, pack3: 6990 } },
  ROW: { currency: "usd", amounts: { pro: 999, coach: 1499, pack3: 2499 } },
};

const EUROZONE = new Set(["ES", "DE", "FR", "IT", "PT", "NL", "BE", "AT", "IE", "FI", "GR", "LU", "MT", "CY", "EE", "LV", "LT", "SK", "SI", "HR", "AD", "MC", "SM", "VA"]);
const LATAM = new Set(["AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "SV", "GT", "HN", "NI", "PA", "PY", "PE", "PR", "UY", "VE"]);

export function regionForCountry(country: string | null | undefined): Region {
  const c = (country ?? "").toUpperCase();
  if (c === "MX" || c === "") return "MX";
  if (c === "US" || c === "CA") return "US";
  if (c === "BR") return "BR";
  if (EUROZONE.has(c)) return "EU";
  if (LATAM.has(c)) return "LATAM";
  return "ROW";
}

export function pricingV2Enabled(): boolean {
  return process.env.PRICING_V2 === "1";
}

export function formatMoney(amountMinor: number, currency: string): string {
  const major = amountMinor / 100;
  const whole = Number.isInteger(major);
  switch (currency.toLowerCase()) {
    case "mxn":
      return `MX$${whole ? major.toFixed(0) : major.toFixed(2)}`;
    case "usd":
      return `US$${whole ? major.toFixed(0) : major.toFixed(2)}`;
    case "eur":
      return `€${whole ? major.toFixed(0) : major.toFixed(2)}`;
    case "brl":
      return `R$${whole ? major.toFixed(0) : major.toFixed(2).replace(".", ",")}`;
    default:
      return `${major.toFixed(2)} ${currency.toUpperCase()}`;
  }
}

export interface PlanOffer {
  id: PlanId;
  amount: number;
  currency: string;
  display: string;
  popular: boolean;
}

export interface Offer {
  v2: boolean;
  region: Region;
  plans: PlanOffer[];
}

// Precio vigente (el que ya cobra Stripe hoy), leído de Stripe para mostrar siempre lo que se cobra.
let legacyCache: { at: number; amount: number; currency: string } | null = null;

async function legacyPrice(): Promise<{ amount: number; currency: string }> {
  const fallback = { amount: 14900, currency: "mxn" };
  const priceId = process.env.STRIPE_PRICE_SINGLE;
  if (!priceId) return fallback;
  if (legacyCache && Date.now() - legacyCache.at < 10 * 60_000) return legacyCache;
  try {
    const price = await getStripe().prices.retrieve(priceId);
    if (typeof price.unit_amount === "number") {
      legacyCache = { at: Date.now(), amount: price.unit_amount, currency: price.currency };
      return legacyCache;
    }
  } catch {
    // si Stripe no responde, se muestra el precio conocido
  }
  return fallback;
}

export async function getOffer(country: string | null | undefined): Promise<Offer> {
  if (!pricingV2Enabled()) {
    const p = await legacyPrice();
    return {
      v2: false,
      region: "MX",
      plans: [{ id: "pro", amount: p.amount, currency: p.currency, display: formatMoney(p.amount, p.currency), popular: false }],
    };
  }
  const region = regionForCountry(country);
  const cfg = REGION_PRICES[region];
  const ids: PlanId[] = ["pro", "coach", "pack3"];
  return {
    v2: true,
    region,
    plans: ids.map((id) => ({
      id,
      amount: cfg.amounts[id],
      currency: cfg.currency,
      display: formatMoney(cfg.amounts[id], cfg.currency),
      popular: id === "coach",
    })),
  };
}

export const PLAN_PRODUCT_NAME: Record<PlanId, string> = {
  pro: "Pattern Labs AI · Reporte Pro (1 chat)",
  coach: "Pattern Labs AI · Pro + Coach 7 días (1 chat)",
  pack3: "Pattern Labs AI · Pack 3 chats con Coach",
};
