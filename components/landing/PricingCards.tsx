"use client";

import { useEffect, useState } from "react";
import { getOffer, type Offer } from "@/lib/client/api";

export interface PricingLabels {
  freePlan: string;
  freePlanPrice: string;
  freePlanBody: string;
  popular: string;
  terms: string;
  plans: Record<"pro" | "coach" | "pack3", { name: string; body: string }>;
}

/** Precios según lo que hoy cobra el servidor para el país del visitante. */
export function PricingCards({ labels }: { labels: PricingLabels }) {
  // Se pinta con el precio vigente conocido y se corrige con lo que diga el servidor.
  const [offer, setOffer] = useState<Offer | null>(null);
  useEffect(() => {
    let alive = true;
    getOffer()
      .then((o) => alive && setOffer(o))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const plans = offer?.plans ?? [{ id: "pro" as const, display: "MX$149", popular: false, amount: 14900, currency: "mxn" }];
  const names = labels.plans;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="rounded-[26px] border-[1.5px] border-linea p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="display m-0 text-[30px]">{labels.freePlan}</h3>
          <span className="numero text-[40px]">{labels.freePlanPrice}</span>
        </div>
        <p className="mb-0 mt-3 text-[16px] text-niebla">{labels.freePlanBody}</p>
      </div>
      {plans.map((p) => (
        <div key={p.id} className={`rounded-[26px] p-6 ${p.popular ? "border-[2.5px] border-marca bg-noche-2" : "border-[1.5px] border-linea bg-noche-2"}`}>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="display m-0 text-[30px]">{names[p.id].name}</h3>
            <span className="numero text-[40px] text-marca">{p.display}</span>
          </div>
          <p className="mb-0 mt-3 text-[16px] text-niebla">{names[p.id].body}</p>
          {p.popular && <p className="mb-0 mt-3 inline-block rounded-full bg-marca px-3 py-1 text-[13px] font-extrabold text-noche">{labels.popular}</p>}
        </div>
      ))}
      <p className="m-0 text-[14px] text-bruma md:col-span-2">{labels.terms}</p>
    </div>
  );
}
