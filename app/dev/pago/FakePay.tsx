"use client";

import { useState } from "react";

const OUTCOMES: Array<[string, string]> = [
  ["paid", "Pagar (prueba)"],
  ["pending", "Dejar el pago pendiente"],
  ["cancel", "Cancelar"],
];

export function FakePay({ sessionId }: { sessionId: string }) {
  const [error, setError] = useState("");
  const go = async (outcome: string) => {
    setError("");
    const res = await fetch("/api/dev/pay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session_id: sessionId, outcome }) });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (data.url) window.location.assign(data.url);
    else setError(data.error ?? "No se pudo simular el pago");
  };
  return (
    <main style={{ maxWidth: 420, margin: "0 auto", padding: "48px 20px" }}>
      <h1 style={{ fontSize: 28, margin: 0 }}>Pago de prueba</h1>
      <p style={{ opacity: 0.8 }}>Esta pantalla solo existe en tu computadora. No se cobra nada.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
        {OUTCOMES.map(([id, label]) => (
          <button key={id} type="button" data-outcome={id} onClick={() => void go(id)} style={{ minHeight: 52, borderRadius: 26, border: 0, fontSize: 17, fontWeight: 800, background: id === "paid" ? "#eeff41" : "#2a1f66", color: id === "paid" ? "#120c2e" : "#f6f2ff", cursor: "pointer" }}>
            {label}
          </button>
        ))}
      </div>
      {error ? <p role="alert">{error}</p> : null}
    </main>
  );
}
