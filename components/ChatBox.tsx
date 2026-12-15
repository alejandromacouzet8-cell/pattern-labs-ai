'use client';

import React, { useState } from 'react';

type Props = {
  /** Archivo del chat que se acaba de analizar (vive solo en memoria de esta pestaña). */
  file: File | null;
  /** Id de la compra en Stripe: el servidor valida y descuenta cada pregunta. */
  sessionId: string | null;
  /** Resumen del reporte para darle contexto a la IA. */
  analysis: string;
  chatStats?: unknown;
  questionsLeft: number;
  onQuestionsLeft: (n: number) => void;
};

type Turn = { q: string; a: string };

const SUGGESTIONS = [
  '¿Quién está más invertido en la relación?',
  '¿Cómo manejamos los conflictos?',
  '¿Qué podríamos mejorar?',
];

export default function ChatBox({ file, sessionId, analysis, chatStats, questionsLeft, onQuestionsLeft }: Props) {
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAsk = !!file && !!sessionId && questionsLeft > 0 && !loading;

  const ask = async (text?: string) => {
    const q = (text ?? question).trim();
    if (!q || !file || !sessionId || loading) return;
    setLoading(true);
    setError(null);
    try {
      const fullChat = await file.text();
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, question: q, fullChat, analysis, chatStats }),
      });
      const data = await res.json();
      if (data.entitlement && typeof data.entitlement.questionsLeft === 'number') {
        onQuestionsLeft(data.entitlement.questionsLeft);
      }
      if (!res.ok) {
        setError(data.error || 'No se pudo responder tu pregunta. Intenta de nuevo.');
        return;
      }
      setTurns((prev) => [...prev, { q, a: data.answer }]);
      setQuestion('');
    } catch {
      setError('Error de red. Tu pregunta no se descontó; intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-purple-500/40 bg-gradient-to-br from-purple-950/50 to-slate-900/80 p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-white">Pregúntale a la IA sobre tu chat</p>
        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          {questionsLeft} {questionsLeft === 1 ? 'pregunta disponible' : 'preguntas disponibles'}
        </span>
      </div>

      {turns.map((t, i) => (
        <div key={i} className="mb-4 space-y-2">
          <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
            {t.q}
          </p>
          <p className="max-w-[95%] whitespace-pre-wrap rounded-2xl rounded-bl-sm border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm leading-relaxed text-slate-200">
            {t.a}
          </p>
        </div>
      ))}

      {!file && (
        <p className="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          Por privacidad no guardamos tu chat. Para hacer tus preguntas, vuelve a subir el mismo archivo con “Nuevo análisis”.
        </p>
      )}

      {file && questionsLeft > 0 && turns.length === 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={!canAsk}
              onClick={() => ask(s)}
              className="rounded-full border border-purple-500/40 bg-purple-500/10 px-3 py-2 text-xs text-purple-200 transition hover:bg-purple-500/20 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {questionsLeft > 0 ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={question}
            maxLength={600}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && canAsk && ask()}
            placeholder="Escribe tu pregunta aquí..."
            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-400"
          />
          <button
            type="button"
            onClick={() => ask()}
            disabled={!canAsk || !question.trim()}
            className="rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Pensando…' : 'Preguntar'}
          </button>
        </div>
      ) : (
        <p className="text-xs text-slate-400">Ya usaste las preguntas incluidas en tu análisis Pro.</p>
      )}

      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
      <p className="mt-3 text-[11px] text-slate-500">
        La IA interpreta tu conversación; no es terapia ni un diagnóstico.
      </p>
    </div>
  );
}
