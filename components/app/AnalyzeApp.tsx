"use client";

// Orquesta toda la experiencia: archivo → lectura en el navegador → Wrapped → pago → reporte.
// El chat nunca sale del dispositivo; al servidor solo va una muestra sin nombres.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnalysisBundle, ChatMode, Locale, PatternStrip } from "@/lib/chat";
import { deanonymize } from "@/lib/chat";
import { fill, isMode, SITE_URL, type Dict } from "@/lib/i18n";
import { ApiFailure, askQuestion, confirmPurchase, getOffer, requestReport } from "@/lib/client/api";
import { detectInApp, detectOs, type InApp, type Os } from "@/lib/client/device";
import { createEngine, EngineError, type Engine } from "@/lib/client/engine";
import { makeFormatter } from "@/lib/client/format";
import { clearAll, forgetPurchaseId, loadPurchaseId, loadRaw, loadState, purgeLegacy, savePurchaseId, saveRaw, saveState } from "@/lib/client/store";
import { captureAttribution, track } from "@/lib/client/track";
import type { Entitlement, Report } from "@/lib/report/types";
import { guessCountry } from "@/lib/safety/resources";
import { Button } from "@/components/ui/Button";
import { AskBox, PaywallPanel, SafetyCard, ShareSheet } from "./panels";
import { ReportView } from "./ReportView";
import { FIELD, Notice, finalScore, localizeReport, makePeople, type CardSpec, type SlideCtx } from "./shared";
import { SlideView, buildSlides, cardFor, fieldFor } from "./slides";
import { ConfirmStep, ExportStep, ReadingStep } from "./steps";
import { Story } from "./Story";

type Phase = "boot" | "export" | "reading" | "confirm" | "story" | "report";
type Ai = "idle" | "loading" | "ready" | "failed" | "rate";
type NoticeState = { tone: "ok" | "info" | "error"; text: string; retry?: "pro" } | null;

const SESSION_RE = /^cs_(test|live)_[A-Za-z0-9]{8,250}$/;
const MAX_FILE_BYTES = 150 * 1024 * 1024;

export function AnalyzeApp({ locale, dict }: { locale: Locale; dict: Dict }) {
  const t = dict.app;
  const fmt = useMemo(() => makeFormatter(locale, dict), [locale, dict]);

  const engineRef = useRef<Engine | null>(null);
  const getEngine = useCallback(() => (engineRef.current ??= createEngine()), []);

  // Arranca en "export" para que el primer pintado ya sea la pantalla útil (no un cargador).
  const [phase, setPhase] = useState<Phase>("export");
  const [os, setOs] = useState<Os>("desktop");
  const [inApp, setInApp] = useState<InApp>(null);
  const [zip, setZip] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);

  const [bundle, setBundle] = useState<AnalysisBundle | null>(null);
  const [strip, setStrip] = useState<PatternStrip | null>(null);
  const [self, setSelf] = useState<number | null>(null);
  const [mode, setMode] = useState<ChatMode>("pareja");
  const [sample, setSample] = useState(false);

  const [demo, setDemo] = useState<Report | null>(null);
  const [pro, setPro] = useState<Report | null>(null);
  const [ai, setAi] = useState<Ai>("idle");
  const [proStatus, setProStatus] = useState<"idle" | "building" | "failed">("idle");

  const [purchaseId, setPurchaseId] = useState<string | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [canceled, setCanceled] = useState(false);

  const [slide, setSlide] = useState(0);
  const [questions, setQuestions] = useState<Array<{ q: string; a: string }>>([]);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [shareCard, setShareCard] = useState<CardSpec | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  /** Valores al día para el código asíncrono. */
  const live = useRef({ self, mode, demo, pro, purchaseId, sample, questions, slide });
  live.current = { self, mode, demo, pro, purchaseId, sample, questions, slide };
  const urlMode = useRef<ChatMode>("pareja");
  const savedAt = useRef(0);
  /** Pagó y todavía no tenemos su chat: al elegirlo va directo al reporte Pro. */
  const paidWaitingFile = useRef(false);
  const wantPaywall = useRef(false);
  const completed = useRef(false);

  /* ---------------------------------------------------------------- IA */

  const runDemo = useCallback(async () => {
    setAi("loading");
    try {
      const payload = await getEngine().payload("demo", locale, live.current.self);
      const res = await requestReport(payload);
      setDemo(res.report);
      setAi("ready");
      track("demo_ready", { mode: payload.mode, locale });
    } catch (err) {
      setAi(err instanceof ApiFailure && err.status === 429 ? "rate" : "failed");
      track("demo_failed", { mode: live.current.mode, locale });
    }
  }, [getEngine, locale]);

  const buildPro = useCallback(
    async (sessionId: string) => {
      setProStatus("building");
      setNotice(null);
      if (!live.current.demo) setAi("loading");
      try {
        const payload = await getEngine().payload("full", locale, live.current.self);
        const res = await requestReport(payload, { sessionId, demoTitles: live.current.demo?.patterns.map((p) => p.title) });
        setPro(res.report);
        setAi("ready");
        if (res.entitlement) setEntitlement(res.entitlement);
        setProStatus("idle");
        setNotice({ tone: "ok", text: t.payment.ready });
        track("pro_ready", { mode: payload.mode, locale });
      } catch (err) {
        setProStatus("failed");
        if (!live.current.demo) setAi("failed");
        const f = err instanceof ApiFailure ? err : null;
        if (f?.code === "payment_pending") setNotice({ tone: "info", text: t.payment.pending });
        else if (f?.code === "entitlement_used") setNotice({ tone: "error", text: f.reason === "retries_exhausted" ? t.payment.retries : t.payment.used });
        else if (f?.code === "payment_required") setNotice({ tone: "error", text: t.payment.failed });
        else setNotice({ tone: "error", text: f?.status === 0 ? t.errors.network : t.payment.proFailed, retry: "pro" });
      }
    },
    [getEngine, locale, t]
  );

  /* ---------------------------------------------------------------- arranque */

  useEffect(() => {
    let alive = true;
    purgeLegacy();
    captureAttribution();
    setOs(detectOs());
    setInApp(detectInApp());

    const params = new URLSearchParams(window.location.search);
    const sid = params.get("session_id");
    const wasCanceled = params.get("pago") === "cancelado";
    const m = params.get("m") ?? params.get("mode");
    if (m && isMode(m) && m !== "grupo") {
      urlMode.current = m;
      setMode(m);
    }
    if (sid || wasCanceled) {
      // el id del pago no se queda en la barra de direcciones ni en el historial
      window.history.replaceState(null, "", window.location.pathname);
    }

    const languages = typeof navigator !== "undefined" ? navigator.languages : [];
    getOffer()
      .then((o) => alive && setCountry(guessCountry(o.country, languages)))
      .catch(() => alive && setCountry(guessCountry(null, languages)));

    (async () => {
      const returned = sid && SESSION_RE.test(sid) ? sid : null;
      const pid = returned ?? loadPurchaseId();
      let paid = false;
      if (pid) {
        if (returned) {
          setPhase("boot");
          setNotice({ tone: "info", text: t.payment.confirming });
        }
        const res = await confirmPurchase(pid);
        if (!alive) return;
        if (res.ok) {
          paid = true;
          savePurchaseId(pid);
          setPurchaseId(pid);
          setEntitlement(res.entitlement);
          if (returned) track("purchase", { locale });
        } else if (res.reason === "pending") {
          // pago en proceso (por ejemplo, en efectivo): se vuelve a revisar al abrir la página
          savePurchaseId(pid);
          if (returned) setNotice({ tone: "info", text: t.payment.pending });
        } else if (returned) {
          setNotice({ tone: "error", text: t.payment.failed });
        } else if (res.reason !== "network" && res.reason !== "stripe_error") {
          forgetPurchaseId();
        }
      }

      const [state, raw] = await Promise.all([loadState(), loadRaw()]);
      if (!alive) return;
      if (state && raw) {
        try {
          setPhase("reading");
          const out = await getEngine().analyze(raw, { mode: state.mode, self: state.self });
          if (!alive) return;
          savedAt.current = state.createdAt;
          setBundle(out.bundle);
          setStrip(out.strip);
          setSelf(state.self);
          setMode(out.bundle.mode);
          setDemo(state.demo);
          setPro(state.pro);
          setQuestions(Array.isArray(state.questions) ? state.questions : []);
          setAi(state.demo || state.pro ? "ready" : "idle");
          live.current = { ...live.current, self: state.self, mode: out.bundle.mode, demo: state.demo, pro: state.pro };
          if (state.pro) {
            if (returned && paid) setNotice(null);
            setPhase("report");
          } else if (paid && returned) {
            setPhase("report");
            void buildPro(pid!);
          } else if (returned) {
            // Pago pendiente o no confirmado: el aviso se ve en el reporte, no dentro de las slides.
            setPhase("report");
            if (!state.demo) void runDemo();
          } else {
            setSlide(state.slide || 0);
            if (wasCanceled) {
              wantPaywall.current = true;
              setCanceled(true);
            }
            setPhase("story");
            if (!state.demo) void runDemo();
          }
          return;
        } catch {
          await clearAll({ keepPurchase: true });
        }
      }
      if (paid && returned) {
        paidWaitingFile.current = true;
        setNotice({ tone: "ok", text: t.payment.needFile });
      }
      setPhase("export");
    })();

    return () => {
      alive = false;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // Solo al montar: lee la URL y lo guardado en este dispositivo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------------------------------------------- guardar en el dispositivo */

  useEffect(() => {
    if (!bundle || sample || (phase !== "story" && phase !== "report")) return;
    void saveState({ createdAt: savedAt.current || Date.now(), mode, self, locale, demo, pro, questions, slide });
  }, [bundle, sample, phase, mode, self, locale, demo, pro, questions, slide]);

  const persistNow = useCallback(async () => {
    const L = live.current;
    if (L.sample) return;
    await saveState({ createdAt: savedAt.current || Date.now(), mode: L.mode, self: L.self, locale, demo: L.demo, pro: L.pro, questions: L.questions, slide: L.slide });
  }, [locale]);

  /* ---------------------------------------------------------------- archivo */

  const ingest = useCallback(
    async (text: string, isSample: boolean) => {
      setPhase("reading");
      try {
        const wanted = live.current.mode === "grupo" ? urlMode.current : live.current.mode;
        const out = await getEngine().analyze(text, { mode: wanted, self: null });
        savedAt.current = Date.now();
        setBundle(out.bundle);
        setStrip(out.strip);
        setSelf(null);
        setMode(out.bundle.mode);
        setSample(isSample);
        setDemo(null);
        setPro(null);
        setQuestions([]);
        setAi("idle");
        setProStatus("idle");
        setSlide(0);
        completed.current = false;
        track("parse_ok", { mode: out.bundle.mode, locale });
        if (!isSample) void saveRaw(text);
        setPhase("confirm");
      } catch (err) {
        const code = err instanceof EngineError ? err.code : "generic";
        track("parse_error", { locale });
        setError((t.errors as Record<string, string>)[code] ?? t.errors.generic);
        setPhase("export");
      }
    },
    [getEngine, locale, t]
  );

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setDeleted(false);
      track("file_selected", { locale });
      if (file.size > MAX_FILE_BYTES) return setError(t.errors.tooBig);
      if (file.size === 0) return setError(t.errors.empty);
      if (/^(image|video|audio)\//.test(file.type)) return setError(t.errors.type);
      let text: string;
      try {
        const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
        const isZip = head[0] === 0x50 && head[1] === 0x4b;
        setZip(isZip);
        setPhase("reading");
        if (isZip) {
          const JSZip = (await import("jszip")).default;
          const archive = await JSZip.loadAsync(await file.arrayBuffer());
          const entries = Object.values(archive.files).filter((f) => !f.dir && /\.txt$/i.test(f.name) && !f.name.startsWith("__MACOSX/"));
          if (entries.length === 0) {
            setPhase("export");
            return setError(t.errors.zipNoTxt);
          }
          const chosen = entries.find((f) => /_chat\.txt$/i.test(f.name)) ?? entries[0];
          text = await chosen.async("string");
        } else {
          text = await file.text();
        }
      } catch {
        setPhase("export");
        return setError(t.errors.generic);
      }
      await ingest(text, false);
    },
    [ingest, locale, t]
  );

  const loadSample = useCallback(async () => {
    setError(null);
    setZip(false);
    setPhase("reading");
    try {
      const { sampleChatText } = await import("@/lib/sample-chat");
      await ingest(sampleChatText(), true);
    } catch {
      setPhase("export");
      setError(t.errors.generic);
    }
  }, [ingest, t]);

  /* ---------------------------------------------------------------- flujo */

  const start = useCallback(async () => {
    const L = live.current;
    try {
      setBundle(await getEngine().rederive(L.mode, L.self));
    } catch {
      // si falla, seguimos con lo ya calculado
    }
    setSlide(0);
    setPhase("story");
    track("wrapped_start", { mode: L.mode, locale });
    if (L.sample) return;
    if (paidWaitingFile.current && L.purchaseId) {
      paidWaitingFile.current = false;
      void buildPro(L.purchaseId);
    } else {
      void runDemo();
    }
  }, [buildPro, getEngine, locale, runDemo]);

  const reset = useCallback(
    async (wipe: boolean) => {
      await clearAll({ keepPurchase: !wipe });
      engineRef.current?.dispose();
      engineRef.current = null;
      setBundle(null);
      setStrip(null);
      setSelf(null);
      setMode(urlMode.current);
      setSample(false);
      setDemo(null);
      setPro(null);
      setQuestions([]);
      setAi("idle");
      setProStatus("idle");
      setNotice(null);
      setError(null);
      setCanceled(false);
      setSlide(0);
      if (wipe) {
        setPurchaseId(null);
        setEntitlement(null);
      }
      setDeleted(wipe);
      setPhase("export");
    },
    []
  );

  const ask = useCallback(
    async (question: string) => {
      const L = live.current;
      if (!L.purchaseId) return;
      setAsking(true);
      setAskError(null);
      try {
        const engine = getEngine();
        // Los nombres de los participantes se cambian por alias antes de salir del dispositivo.
        const clean = await engine.scrub(question);
        const [payload, passages] = await Promise.all([engine.payload("full", locale, L.self), engine.retrieve(question)]);
        const res = await askQuestion({
          sessionId: L.purchaseId,
          question: clean,
          payload,
          passages,
          reportTitles: (L.pro?.patterns ?? []).map((p) => p.title).slice(0, 8),
          history: L.questions.slice(-2),
        });
        setQuestions((prev) => [...prev, { q: clean, a: res.answer }]);
        setEntitlement(res.entitlement);
        track("question", { mode: L.mode, locale });
      } catch (err) {
        const f = err instanceof ApiFailure ? err : null;
        if (f?.entitlement) setEntitlement(f.entitlement);
        setAskError(f?.code === "no_questions_left" ? t.chat.none : f?.code === "wrong_chat" ? t.payment.wrongChat : f?.status === 0 ? t.errors.network : t.chat.error);
      } finally {
        setAsking(false);
      }
    },
    [getEngine, locale, t]
  );

  /* ---------------------------------------------------------------- datos para pintar */

  const people = useMemo(() => (bundle ? makePeople(bundle, self, dict) : null), [bundle, self, dict]);
  const rawReport = pro ?? demo;
  const report = useMemo(
    () => (rawReport && bundle ? localizeReport(rawReport, bundle.participants, self, dict.common.you) : null),
    [rawReport, bundle, self, dict]
  );
  const safetyLevel = Math.max(bundle?.safety.level ?? 0, demo?.safety ?? 0, pro?.safety ?? 0) as 0 | 1 | 2;
  const sober = safetyLevel >= 2;
  const label = bundle && bundle.stats.scope === "year" && bundle.stats.year ? fill(t.wrapped, { year: bundle.stats.year }) : t.wrappedAll;

  const ctx: SlideCtx | null = useMemo(
    () =>
      bundle && strip && people
        ? { bundle, strip, people, dict, fmt, locale, report, pro: !!pro, ai, sample, sober, label }
        : null,
    [bundle, strip, people, dict, fmt, locale, report, pro, ai, sample, sober, label]
  );
  const slides = useMemo(() => (ctx ? buildSlides(ctx) : []), [ctx]);
  const index = Math.max(0, Math.min(slide, slides.length - 1));
  const current = slides[index];

  useEffect(() => {
    if (!wantPaywall.current || slides.length === 0) return;
    wantPaywall.current = false;
    const i = slides.findIndex((s) => s.id === "paywall");
    if (i >= 0) setSlide(i);
  }, [slides]);

  useEffect(() => {
    if (phase === "story" && current?.id === "final" && !completed.current) {
      completed.current = true;
      track("story_complete", { mode, locale });
    }
  }, [phase, current, mode, locale]);

  const shareLink = useMemo(() => {
    if (!bundle) return SITE_URL;
    const prefix = locale === "es" ? "" : `/${locale}`;
    return `${SITE_URL}${prefix}/w/${bundle.derived.archetype}?s=${finalScore(bundle, rawReport)}&utm_source=share&utm_medium=tarjeta`;
  }, [bundle, locale, rawReport]);

  const goUnlock = useCallback(() => {
    const i = slides.findIndex((s) => s.id === "paywall");
    if (i >= 0) {
      setSlide(i);
      setPhase("story");
    } else {
      setPhase("report");
    }
  }, [slides]);

  // Con una compra confirmada siempre se ofrece usarla: el servidor decide si cubre este chat
  // (análisis disponibles, o el mismo chat que ya se pagó).
  const useExisting =
    purchaseId && entitlement && !pro
      ? () => {
          setPhase("report");
          void buildPro(purchaseId);
        }
      : null;

  const noticeNode = notice ? (
    <Notice
      tone={notice.tone}
      action={
        notice.retry === "pro" && purchaseId ? (
          <Button variant="secondary" size="sm" onClick={() => void buildPro(purchaseId)}>
            {dict.common.retry}
          </Button>
        ) : undefined
      }
    >
      {notice.text}
    </Notice>
  ) : null;

  /* ---------------------------------------------------------------- pantallas */

  if (phase === "boot") return <ReadingStep dict={dict} locale={locale} zip={false} title={notice?.text} />;
  if (phase === "reading") return <ReadingStep dict={dict} locale={locale} zip={zip} />;

  if (phase === "export" || !ctx || !bundle || !strip || !people) {
    return (
      <ExportStep
        dict={dict}
        locale={locale}
        os={os}
        inApp={inApp}
        error={error}
        notice={deleted ? <Notice tone="ok">{t.deleted}</Notice> : noticeNode}
        onFile={handleFile}
        onSample={loadSample}
      />
    );
  }

  if (phase === "confirm") {
    return (
      <ConfirmStep
        dict={dict}
        locale={locale}
        fmt={fmt}
        bundle={bundle}
        strip={strip}
        self={self}
        setSelf={setSelf}
        mode={mode}
        setMode={setMode}
        onStart={start}
        onBack={() => void reset(false)}
        notice={noticeNode}
        sample={sample}
      />
    );
  }

  const safetyNode = safetyLevel >= 1 ? <SafetyCard dict={dict} locale={locale} level={safetyLevel === 2 ? 2 : 1} country={country} onCountry={setCountry} /> : null;
  const shareable = !sober && !sample;
  const openShare = (card: CardSpec | null) => {
    if (card) setShareCard(card);
  };
  const finalCard = shareable ? cardFor({ id: "final", locked: false }, ctx) : null;

  const sheet = shareCard ? (
    <ShareSheet
      card={shareCard}
      link={shareLink}
      dict={dict}
      onClose={() => setShareCard(null)}
      onShared={() => track("share", { mode, locale })}
    />
  ) : null;

  if (phase === "story" && current) {
    const field = fieldFor(current, ctx);
    const card = cardFor(current, ctx);
    return (
      <>
        <Story
          count={slides.length}
          index={index}
          onIndex={setSlide}
          onClose={() => setPhase("report")}
          onShare={card ? () => openShare(card) : null}
          dark={FIELD[field].dark}
          label={label}
          labels={{ close: dict.common.close, next: dict.common.next, previous: dict.common.previous, share: dict.common.share }}
          hint={index === 0 ? t.tapHint : null}
          slideKey={`${current.id}-${current.locked ? "l" : "o"}`}
        >
          <SlideView
            spec={current}
            ctx={ctx}
            h={{
              onUnlock: goUnlock,
              onShare: () => openShare(finalCard),
              onReport: () => setPhase("report"),
              onRetry: () => void runDemo(),
              onRestart: () => void reset(false),
              safety: safetyNode,
              paywall: (
                <PaywallPanel
                  dict={dict}
                  locale={locale}
                  mode={mode}
                  entitlement={entitlement}
                  onUseExisting={useExisting}
                  onBeforeCheckout={persistNow}
                  onKeepFree={() => setSlide(index + 1)}
                  canceled={canceled}
                />
              ),
            }}
          />
        </Story>
        {sheet}
      </>
    );
  }

  const shownQuestions = questions.map((item) => ({
    q: deanonymize(item.q, bundle.participants, null),
    a: deanonymize(item.a, bundle.participants, self, dict.common.you),
  }));

  return (
    <>
      <ReportView
        ctx={ctx}
        proStatus={proStatus}
        notice={noticeNode}
        paywall={
          sample ? null : (
            <PaywallPanel
              dict={dict}
              locale={locale}
              mode={mode}
              entitlement={entitlement}
              onUseExisting={useExisting}
              onBeforeCheckout={persistNow}
              onKeepFree={null}
              canceled={false}
            />
          )
        }
        ask={
          pro && purchaseId ? (
            <AskBox dict={dict} mode={mode} fmt={fmt} entitlement={entitlement} questions={shownQuestions} busy={asking} error={askError} onAsk={(q) => void ask(q)} />
          ) : null
        }
        safety={safetyNode}
        onStory={() => {
          setSlide(0);
          setPhase("story");
        }}
        onShare={finalCard ? () => openShare(finalCard) : null}
        onNew={() => void reset(false)}
        onDelete={() => void reset(true)}
        onRetryAi={() => void runDemo()}
        deleted={false}
      />
      {sheet}
    </>
  );
}
