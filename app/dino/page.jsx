"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import {
  loadDinoState,
  syncDinoFromCloud,
  hatchDino,
  submitDinoCheckin,
  petDino,
  feedDino,
  renameDino,
  equipDinoAccessory,
  toggleRoomItem,
  completeExpedition,
  hasFreeDailyAdventure,
  getDinoStage,
  DAILY_ENERGY_GOAL,
  DINO_TRAITS,
  CHECKIN_MOODS,
  DINO_ACCESSORIES,
  DINO_ROOM_ITEMS,
  DINO_SNACKS,
  DINO_EXPEDITIONS,
  DAILY_QUESTS,
  DINO_STAGES,
} from "../../lib/dinoBuddy";

const DEFAULT_SKY = {
  label: "Ilha Calma",
  sky: "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 65%, #bbf7d0 100%)",
  hillBack: "#86efac",
  hillFront: "#34d399",
  orb: "#f59e0b",
  isNight: false,
};

function computeSkyTheme() {
  const h = new Date().getHours();
  if (h >= 6 && h < 12) {
    return {
      label: "Manhã Dourada",
      sky: "linear-gradient(180deg, #dff5ff 0%, #fef3c7 75%, #dcfce7 100%)",
      hillBack: "#a7f3d0",
      hillFront: "#6ee7b7",
      orb: "#fbbf24",
      isNight: false,
    };
  }
  if (h >= 12 && h < 18) {
    return {
      label: "Tarde Ensolarada",
      sky: "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 65%, #bbf7d0 100%)",
      hillBack: "#86efac",
      hillFront: "#34d399",
      orb: "#f59e0b",
      isNight: false,
    };
  }
  return {
    label: "Noite Estrelada",
    sky: "linear-gradient(180deg, #0f172a 0%, #1e3a5f 68%, #134e4a 100%)",
    hillBack: "#115e59",
    hillFront: "#0f766e",
    orb: "#fde68a",
    isNight: true,
  };
}

class DinoErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {}
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ maxWidth: "560px", margin: "48px auto", padding: "32px 24px", background: "white", borderRadius: "24px", border: "1px solid #e2e8f0", textAlign: "center" }}>
          <div style={{ fontSize: "44px", marginBottom: "10px" }}>🦕</div>
          <h2 style={{ margin: "0 0 8px", color: "#1B2D5B", fontWeight: "900" }}>O Santuário precisou respirar um segundinho</h2>
          <p style={{ margin: "0 0 18px", color: "#64748b", fontSize: "14px" }}>
            Seu progresso do Dino continua salvo com segurança. Toque abaixo para recarregar.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              if (typeof window !== "undefined") window.location.reload();
            }}
            style={{ background: "#0d9488", color: "white", border: "none", borderRadius: "12px", padding: "12px 22px", fontWeight: "800", cursor: "pointer" }}
          >
            Recarregar Mundo do Dino
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function DinoRpgInner() {
  const [dino, setDino] = useState(null);
  const [sky, setSky] = useState(DEFAULT_SKY);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [tab, setTab] = useState("missoes"); // missoes | evolucao | quarto | ganhar
  const [soundOn, setSoundOn] = useState(true);
  const [bubble, setBubble] = useState("");
  const [popId, setPopId] = useState(0);
  const [particles, setParticles] = useState([]);

  // Hatching onboarding (Finch-style, < 20s, skippable)
  const [hatchName, setHatchName] = useState("Dino");
  const [hatchTrait, setHatchTrait] = useState("curiosidade");

  // Rename & Expedition modal
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [activeExp, setActiveExp] = useState(null);
  const [expResult, setExpResult] = useState(null);

  // Refs for leak-free audio, timers, and double-tap protection
  const audioCtxRef = useRef(null);
  const timersRef = useRef(new Set());
  const particleSeq = useRef(0);
  const busyRef = useRef(false);

  useEffect(() => {
    // Client-only sky theme (prevents any SSR hydration mismatch)
    setSky(computeSkyTheme());
    if (typeof window !== "undefined" && window.matchMedia) {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    const st = loadDinoState();
    setDino(st);
    setNameInput(st.name || "Dino");

    let active = true;
    syncDinoFromCloud().then((res) => {
      if (!active) return;
      if (res?.state) {
        setDino(res.state);
        setNameInput(res.state.name || "Dino");
      }
      setCloudSynced(Boolean(res?.synced));
    });

    const syncListener = (e) => setDino(e?.detail || loadDinoState());
    window.addEventListener("caa-dino-updated", syncListener);

    return () => {
      active = false;
      window.removeEventListener("caa-dino-updated", syncListener);
      for (const t of timersRef.current) clearTimeout(t);
      timersRef.current.clear();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Singleton AudioContext — prevents iOS/Safari 6-context crash
  const playSoftTone = useCallback(
    (notes = [523.25, 659.25]) => {
      if (!soundOn || typeof window === "undefined") return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const start = now + idx * 0.085;
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.exponentialRampToValueAtTime(0.08, start + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
          osc.connect(gain).connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.32);
        });
      } catch {}
    },
    [soundOn]
  );

  const spawnParticles = useCallback(
    (emojis = ["💚", "✨", "🌿"]) => {
      if (reducedMotion) return;
      const created = emojis.slice(0, 3).map((em, idx) => ({
        id: ++particleSeq.current,
        emoji: em,
        x: (idx - 1) * 42 + (Math.random() * 14 - 7),
      }));
      setParticles((prev) => [...prev.slice(-3), ...created]);
      const tid = setTimeout(() => {
        timersRef.current.delete(tid);
        setParticles((prev) => prev.filter((p) => !created.some((c) => c.id === p.id)));
      }, 900);
      timersRef.current.add(tid);
    },
    [reducedMotion]
  );

  function withGuard(fn) {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      fn();
    } finally {
      const tid = setTimeout(() => {
        timersRef.current.delete(tid);
        busyRef.current = false;
      }, 220);
      timersRef.current.add(tid);
    }
  }

  function handleHatch(e) {
    e?.preventDefault();
    withGuard(() => {
      const next = hatchDino({ name: hatchName, trait: hatchTrait });
      setDino(next);
      setNameInput(next.name);
      setBubble(next.lastRewardText);
      setPopId((n) => n + 1);
      spawnParticles(["🥚", "🦕", "✨"]);
      playSoftTone([523.25, 659.25, 783.99, 1046.5]);
    });
  }

  function handleCheckin(moodId) {
    withGuard(() => {
      const res = submitDinoCheckin(moodId);
      setDino(res.state);
      setBubble(res.message);
      setPopId((n) => n + 1);
      spawnParticles(["💚", "⚡", "✨"]);
      playSoftTone([523.25, 659.25, 783.99]);
    });
  }

  function handlePet() {
    withGuard(() => {
      const res = petDino();
      setDino(res.state);
      setBubble(res.message);
      setPopId((n) => n + 1);
      spawnParticles(["💚", "✨", "⭐"]);
      playSoftTone([523.25, 659.25, 783.99]);
    });
  }

  function handleFeed(snackId) {
    withGuard(() => {
      const res = feedDino(snackId);
      setDino(res.state);
      setBubble(res.message);
      if (res.ok) {
        setPopId((n) => n + 1);
        spawnParticles(["🍓", "⚡", "💚"]);
        playSoftTone([587.33, 783.99, 880]);
      }
    });
  }

  function handleSaveName(e) {
    e.preventDefault();
    withGuard(() => {
      const updated = renameDino(nameInput);
      setDino(updated);
      setBubble(updated.lastRewardText);
      setEditingName(false);
      playSoftTone([659.25, 880]);
    });
  }

  function handleChoice(choiceIdx) {
    if (!activeExp || expResult) return;
    withGuard(() => {
      const res = completeExpedition(activeExp.id, choiceIdx);
      if (!res.ok) {
        setBubble(res.message || "Junte mais algumas folhinhas ou encha a Energia do Dia!");
        setActiveExp(null);
        return;
      }
      setDino(res.state);
      setExpResult(res);
      setBubble(res.state.lastRewardText);
      spawnParticles([res.relic.icon, "🌟", "✨"]);
      playSoftTone([523.25, 659.25, 783.99, 1046.5]);
    });
  }

  if (!dino) {
    return (
      <div style={{ padding: "64px 24px", textAlign: "center", color: "#64748b" }}>
        Carregando Santuário do Dino...
      </div>
    );
  }

  // ── MICRO-ONBOARDING FINCH-STYLE (CHOCAR O OVO EM < 20 SEGUNDOS, 100% PULÁVEL) ──
  if (!dino.hatched) {
    return (
      <div style={{ maxWidth: "680px", margin: "0 auto", padding: "36px 22px 72px" }}>
        <div
          style={{
            background: "white",
            borderRadius: "28px",
            border: "1.5px solid rgba(13,148,136,0.22)",
            padding: "34px 26px",
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(27,45,91,0.08)",
          }}
        >
          <motion.div
            animate={reducedMotion ? {} : { rotate: [-4, 4, -4], y: [0, -6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ fontSize: "78px", marginBottom: "10px", display: "inline-block" }}
          >
            🥚
          </motion.div>

          <div style={{ fontSize: "12px", fontWeight: "800", color: "#0d9488", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>
            Seu Companheiro Zero-Culpa
          </div>
          <h1 style={{ margin: "0 0 10px", fontSize: "clamp(24px, 4vw, 30px)", fontWeight: "900", color: "#1B2D5B" }}>
            Choque o ovo do seu Dinossauro!
          </h1>
          <p style={{ margin: "0 auto 24px", fontSize: "15px", color: "#475569", maxWidth: "46ch", lineHeight: 1.6 }}>
            Ele evolui conforme você usa a Prancha, Rotina, Foco ou SOS. <strong>Ele nunca morre e nunca fica bravo se você descansar.</strong>
          </p>

          <form onSubmit={handleHatch} style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "800", color: "#1B2D5B", marginBottom: "6px" }}>
                1. Como você quer chamar seu Dino?
              </label>
              <input
                value={hatchName}
                onChange={(e) => setHatchName(e.target.value)}
                maxLength={20}
                placeholder="Ex: Dino, Pipoca, Téo, Luna..."
                style={{ width: "100%", padding: "12px 14px", borderRadius: "14px", border: "1.5px solid #cbd5e1", fontSize: "15px", fontWeight: "700", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <div style={{ fontSize: "13px", fontWeight: "800", color: "#1B2D5B", marginBottom: "8px" }}>
                2. Escolha a personalidade inicial dele:
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: "10px" }}>
                {DINO_TRAITS.map((tr) => {
                  const sel = hatchTrait === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setHatchTrait(tr.id)}
                      style={{
                        textAlign: "left",
                        padding: "12px",
                        borderRadius: "14px",
                        border: `2px solid ${sel ? "#0d9488" : "#e2e8f0"}`,
                        background: sel ? "#f0fdfa" : "#fafafa",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: "800", fontSize: "14px", color: "#1B2D5B" }}>
                        {tr.icon} {tr.label}
                      </div>
                      <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "3px" }}>{tr.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "4px" }}>
              <button
                type="submit"
                style={{ flex: "1 1 200px", background: "#0d9488", color: "white", border: "none", borderRadius: "14px", padding: "14px 20px", fontWeight: "900", fontSize: "15.5px", cursor: "pointer" }}
              >
                ✨ Chocar ovo agora (+10 🌿)
              </button>
              <button
                type="button"
                onClick={() => handleHatch()}
                style={{ background: "#f1f5f9", color: "#475569", border: "none", borderRadius: "14px", padding: "14px 18px", fontWeight: "700", fontSize: "13.5px", cursor: "pointer" }}
              >
                Pular →
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const { active: stage, nextStage } = getDinoStage(dino.xp);
  const equippedAcc = DINO_ACCESSORIES.find((a) => a.id === dino.equipped) || DINO_ACCESSORIES[0];
  const traitMeta = DINO_TRAITS.find((t) => t.id === dino.trait) || DINO_TRAITS[0];
  const pct = nextStage
    ? Math.min(100, Math.round(((dino.xp - stage.min) / Math.max(1, nextStage.min - stage.min)) * 100))
    : 100;
  const energyPct = Math.min(100, Math.round(((dino.dailyEnergy || 0) / DAILY_ENERGY_GOAL) * 100));
  const freeAdvReady = hasFreeDailyAdventure(dino);
  const activeRoomObjs = DINO_ROOM_ITEMS.filter((i) => (dino.activeRoomItems || []).includes(i.id));

  const ROOM_POSITIONS = {
    top: { top: "18px", left: "50%", transform: "translateX(-50%)" },
    left: { bottom: "26px", left: "12%" },
    right: { bottom: "24px", right: "12%" },
    floor: { bottom: "10px", left: "50%", transform: "translateX(-50%)" },
    "back-left": { top: "24%", left: "8%" },
    "back-right": { top: "24%", right: "8%" },
  };

  return (
    <div style={{ maxWidth: "1020px", margin: "0 auto", padding: "32px 22px 72px" }}>
      <PageIntro
        badge={`🦕 RPG Zero-Culpa · ${traitMeta.icon} ${traitMeta.label}`}
        badgeBg="#ecfdf5"
        badgeColor="#0f766e"
        title={`Mundo do ${dino.name}`}
        subtitle="Cuide do seu Dino com pequenas ações reais do seu dia. Encha a Energia do Dia para liberar uma Expedição grátis — nunca morre e nunca pune!"
        steps={[
          "Faça seu check-in rápido abaixo para ganhar Energia ⚡ e Folhinhas 🌿 já na chegada.",
          "Usar a Prancha, Rotina, Timer de Foco ou SOS enche a barra de Energia do Dia (30⚡) automaticamente.",
          "Com 30⚡ (ou usando Folhinhas 🌿), envie seu Dino em Expedições narrativas para colecionar Relíquias e decorar o Santuário!",
        ]}
        rightAction={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <span
              style={{
                padding: "7px 11px",
                borderRadius: "10px",
                background: cloudSynced ? "#f0fdf4" : "#f8fafc",
                color: cloudSynced ? "#15803d" : "#64748b",
                border: `1px solid ${cloudSynced ? "#bbf7d0" : "#e2e8f0"}`,
                fontSize: "12px",
                fontWeight: "700",
              }}
            >
              {cloudSynced ? "☁️ Salvo na nuvem" : "📱 Salvo no aparelho"}
            </span>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              style={{
                padding: "9px 14px",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                background: soundOn ? "#ecfdf5" : "#ffffff",
                color: soundOn ? "#0f766e" : "#64748b",
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              {soundOn ? "🔔 Som: ON" : "🔇 Mudo"}
            </button>
          </div>
        }
      />

      {/* ── CHECK-IN GENTIL DO DIA (FINCH-STYLE, SOME APÓS RESPONDER) ── */}
      {!dino.moodToday && (
        <section
          style={{
            background: "white",
            borderRadius: "22px",
            border: "1.5px solid #cbd5e1",
            padding: "20px 22px",
            marginBottom: "24px",
            boxShadow: "0 6px 20px rgba(27,45,91,0.04)",
          }}
        >
          <div style={{ fontWeight: "900", fontSize: "15.5px", color: "#1B2D5B", marginBottom: "4px" }}>
            💛 Como você está chegando hoje?
          </div>
          <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "14px" }}>
            Responda em 1 toque — {dino.name} acolhe seu ritmo e já te dá Energia ⚡ de presente!
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
            {CHECKIN_MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleCheckin(m.id)}
                style={{
                  padding: "12px 14px",
                  borderRadius: "14px",
                  border: "1.5px solid #e2e8f0",
                  background: "#f8fafc",
                  color: "#1B2D5B",
                  fontWeight: "800",
                  fontSize: "13.5px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "6px",
                }}
              >
                <span>{m.icon} {m.label}</span>
                <span style={{ fontSize: "11px", color: "#0f766e" }}>+{m.bonusEnergy}⚡</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── PALCO VIVO DO SANTUÁRIO (INTERATIVO) ── */}
      <section
        style={{
          borderRadius: "28px",
          overflow: "hidden",
          border: "1.5px solid rgba(27,45,91,0.12)",
          background: "white",
          boxShadow: "0 16px 40px rgba(27,45,91,0.07)",
          marginBottom: "28px",
        }}
      >
        <div
          style={{
            position: "relative",
            minHeight: "290px",
            background: sky.sky,
            padding: "24px 20px 28px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            overflow: "hidden",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "20px",
              right: "28px",
              width: "46px",
              height: "46px",
              borderRadius: "50%",
              background: sky.orb,
              boxShadow: `0 0 36px ${sky.orb}`,
              opacity: 0.9,
            }}
          />

          <svg
            aria-hidden="true"
            viewBox="0 0 1000 180"
            preserveAspectRatio="none"
            style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "125px", pointerEvents: "none" }}
          >
            <path d="M0,95 Q250,20 520,85 T1000,70 L1000,180 L0,180 Z" fill={sky.hillBack} opacity="0.85" />
            <path d="M0,125 Q300,65 620,115 T1000,95 L1000,180 L0,180 Z" fill={sky.hillFront} />
          </svg>

          {activeRoomObjs.map((item) => (
            <motion.div
              key={item.id}
              initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              title={item.label}
              style={{
                position: "absolute",
                fontSize: "34px",
                zIndex: 2,
                filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.14))",
                ...(ROOM_POSITIONS[item.slot] || { bottom: "20px", left: "14%" }),
              }}
            >
              {item.icon}
            </motion.div>
          ))}

          {/* HUD superior limpo */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span style={{ background: "rgba(255,255,255,0.94)", color: "#1B2D5B", padding: "6px 13px", borderRadius: "999px", fontSize: "12.5px", fontWeight: "800" }}>
                🌿 {dino.leaves} folhinhas
              </span>
              <span style={{ background: "rgba(255,255,255,0.94)", color: "#0f766e", padding: "6px 13px", borderRadius: "999px", fontSize: "12.5px", fontWeight: "800" }}>
                ⭐ {stage.badge} · {dino.xp} XP
              </span>
              <span style={{ background: "rgba(255,255,255,0.94)", color: "#b45309", padding: "6px 13px", borderRadius: "999px", fontSize: "12.5px", fontWeight: "800" }}>
                ☀️ {(dino.careDays || []).length || 1} dia{(dino.careDays || []).length === 1 ? "" : "s"} de cuidado
              </span>
            </div>
            <span style={{ fontSize: "12px", fontWeight: "700", color: sky.isNight ? "#e2e8f0" : "#1B2D5B", opacity: 0.85 }}>
              {sky.label}
            </span>
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 3,
              marginTop: "14px",
              background: "rgba(255,255,255,0.95)",
              color: "#1B2D5B",
              padding: "10px 18px",
              borderRadius: "18px",
              fontSize: "14px",
              fontWeight: "700",
              maxWidth: "520px",
              textAlign: "center",
              boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
            }}
          >
            {bubble || dino.lastRewardText || stage.msg}
          </div>

          <div style={{ position: "relative", zIndex: 3, marginTop: "14px" }}>
            <AnimatePresence>
              {particles.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 1, y: 0, x: p.x, scale: 0.7 }}
                  animate={{ opacity: 0, y: -74, x: p.x, scale: 1.35 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "50%",
                    fontSize: "24px",
                    pointerEvents: "none",
                    zIndex: 5,
                  }}
                >
                  {p.emoji}
                </motion.span>
              ))}
            </AnimatePresence>

            <button
              type="button"
              onClick={handlePet}
              aria-label={`Fazer carinho no ${dino.name}`}
              style={{
                position: "relative",
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
              }}
            >
              <motion.img
                key={popId}
                src="/dino-mascot.png"
                alt={dino.name}
                animate={reducedMotion ? {} : { y: [0, -10, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                style={{
                  width: "136px",
                  height: "136px",
                  borderRadius: "32px",
                  border: "4px solid rgba(255,255,255,0.92)",
                  boxShadow: "0 16px 36px rgba(15,23,42,0.2)",
                  display: "block",
                }}
              />
              {equippedAcc.id !== "none" && (
                <span
                  style={{
                    position: "absolute",
                    top: "-10px",
                    right: "-10px",
                    width: "42px",
                    height: "42px",
                    borderRadius: "50%",
                    background: "white",
                    border: `2.5px solid ${stage.aura}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "22px",
                    boxShadow: "0 6px 14px rgba(0,0,0,0.14)",
                  }}
                >
                  {equippedAcc.icon}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Painel de Energia Diária (Finch-style) + XP + Ações */}
        <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px" }}>
            {/* Energia Diária para Expedição Grátis */}
            <div style={{ background: freeAdvReady ? "#ecfdf5" : "#f8fafc", border: `1.5px solid ${freeAdvReady ? "#6ee7b7" : "#e2e8f0"}`, borderRadius: "16px", padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "800", color: "#1B2D5B", marginBottom: "6px" }}>
                <span>⚡ Energia da Aventura de Hoje</span>
                <span style={{ color: freeAdvReady ? "#059669" : "#d97706" }}>
                  {dino.dailyEnergy || 0}/{DAILY_ENERGY_GOAL}⚡
                </span>
              </div>
              <div style={{ height: "10px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden", marginBottom: "6px" }}>
                <div style={{ width: `${energyPct}%`, height: "100%", background: freeAdvReady ? "#10b981" : "#f59e0b", borderRadius: "999px", transition: "width 0.4s ease" }} />
              </div>
              <div style={{ fontSize: "12px", color: "#475569", fontWeight: "600" }}>
                {freeAdvReady
                  ? "🎉 Pronto! Sua próxima Expedição abaixo sai GRÁTIS (0 🌿)!"
                  : dino.dailyAdventureUsed
                  ? "✅ Aventura grátis de hoje já feita! Você ainda pode explorar usando Folhinhas."
                  : `Faltam ${Math.max(0, DAILY_ENERGY_GOAL - (dino.dailyEnergy || 0))}⚡ para liberar 1 Expedição GRÁTIS hoje!`}
              </div>
            </div>

            {/* Evolução & Nome */}
            <div style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: "16px", padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                {editingName ? (
                  <form onSubmit={handleSaveName} style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={20}
                      autoFocus
                      style={{ padding: "5px 9px", borderRadius: "8px", border: "1.5px solid #0d9488", fontSize: "13.5px", fontWeight: "700", width: "130px" }}
                    />
                    <button type="submit" style={{ background: "#0d9488", color: "white", border: "none", borderRadius: "8px", padding: "6px 10px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
                      Salvar
                    </button>
                  </form>
                ) : (
                  <>
                    <strong style={{ fontSize: "14px", color: "#1B2D5B" }}>{dino.name} · {stage.name}</strong>
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      style={{ background: "white", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "3px 8px", fontSize: "11px", color: "#64748b", fontWeight: "700", cursor: "pointer" }}
                    >
                      ✏️ Nome
                    </button>
                  </>
                )}
              </div>
              <div style={{ height: "10px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden", marginBottom: "6px" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: stage.aura, borderRadius: "999px", transition: "width 0.45s ease" }} />
              </div>
              <div style={{ fontSize: "12px", color: "#64748b" }}>
                {nextStage
                  ? `Faltam ${Math.max(0, nextStage.min - dino.xp)} XP para ${nextStage.name}`
                  : "Evolução máxima atingida!"}
              </div>
            </div>
          </div>

          {/* Botões táteis de cuidado imediato */}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handlePet}
              style={{ background: "#0d9488", color: "white", border: "none", borderRadius: "12px", padding: "11px 18px", fontWeight: "800", fontSize: "13.5px", cursor: "pointer" }}
            >
              💚 Fazer carinho (+3⚡)
            </button>
            {DINO_SNACKS.map((sn) => (
              <button
                key={sn.id}
                type="button"
                onClick={() => handleFeed(sn.id)}
                style={{
                  background: "#fff7ed",
                  color: "#9a3412",
                  border: "1px solid #fed7aa",
                  borderRadius: "12px",
                  padding: "10px 14px",
                  fontWeight: "800",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {sn.icon} {sn.label} ({sn.cost}🌿 → +{sn.energy}⚡)
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── NAVEGAÇÃO LIMPA EM 4 ABAS ESPAÇOSAS ── */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "24px" }}>
        {[
          ["missoes", "🧭 Missões & Expedições"],
          ["evolucao", "📊 Atributos & Relíquias"],
          ["quarto", "🎒 Acessórios & Santuário"],
          ["ganhar", "🌿 Como ganhar Energia"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            style={{
              padding: "12px 18px",
              borderRadius: "14px",
              border: `1.5px solid ${tab === id ? "#1B2D5B" : "#e2e8f0"}`,
              background: tab === id ? "#1B2D5B" : "white",
              color: tab === id ? "white" : "#334155",
              fontWeight: "800",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── ABA 1: MISSÕES DIÁRIAS + EXPEDIÇÕES INTERATIVAS ── */}
      {tab === "missoes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <section>
            <h2 style={{ fontSize: "18px", fontWeight: "900", color: "#1B2D5B", margin: "0 0 6px" }}>
              🏆 Missões Suaves de Hoje
            </h2>
            <p style={{ margin: "0 0 16px", fontSize: "13.5px", color: "#64748b" }}>
              Elas completam sozinhas quando você usa o app. Faça apenas o que couber na sua energia!
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
              {DAILY_QUESTS.map((q) => {
                const done = (dino.dailyQuestsDone || []).includes(q.id);
                return (
                  <div
                    key={q.id}
                    style={{
                      background: done ? "#f0fdf4" : "white",
                      border: `1.5px solid ${done ? "#86efac" : "#e2e8f0"}`,
                      borderRadius: "18px",
                      padding: "18px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "10px",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <span style={{ fontSize: "24px" }}>{q.icon}</span>
                        <span
                          style={{
                            fontSize: "11.5px",
                            fontWeight: "800",
                            padding: "4px 10px",
                            borderRadius: "999px",
                            background: done ? "#16a34a" : "#ecfdf5",
                            color: done ? "white" : "#0f766e",
                          }}
                        >
                          {done ? "✓ Concluída" : `+${q.reward}🌿 · +${q.energy}⚡`}
                        </span>
                      </div>
                      <div style={{ fontWeight: "800", fontSize: "15px", color: "#1B2D5B", marginBottom: "4px" }}>
                        {q.title}
                      </div>
                      <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.48 }}>{q.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 style={{ fontSize: "18px", fontWeight: "900", color: "#1B2D5B", margin: "0 0 6px" }}>
              🗺️ Expedições da Ilha Calma (Aventuras RPG)
            </h2>
            <p style={{ margin: "0 0 16px", fontSize: "13.5px", color: "#64748b" }}>
              {freeAdvReady
                ? `🎉 Sua Energia do Dia está cheia! Escolha qualquer bioma abaixo GRÁTIS (0 🌿) para ${dino.name} explorar!`
                : `Envie ${dino.name} para explorar biomas acolhedores, escolher o rumo da história e colecionar Relíquias raras!`}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(275px, 1fr))", gap: "18px" }}>
              {DINO_EXPEDITIONS.map((exp) => {
                const hasRelic = (dino.relics || []).includes(exp.relic.id);
                const canAfford = freeAdvReady || dino.leaves >= exp.cost;
                return (
                  <div
                    key={exp.id}
                    style={{
                      background: exp.bg,
                      borderRadius: "22px",
                      border: `1.5px solid ${exp.accent}33`,
                      padding: "22px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "14px",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ fontSize: "34px" }}>{exp.icon}</span>
                        <span style={{ background: "white", color: exp.accent, padding: "4px 11px", borderRadius: "999px", fontSize: "12px", fontWeight: "800" }}>
                          {hasRelic ? `✓ ${exp.relic.icon} Descoberta` : `Relíquia: ${exp.relic.icon}`}
                        </span>
                      </div>
                      <h3 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "900", color: "#1B2D5B" }}>
                        {exp.title}
                      </h3>
                      <p style={{ margin: 0, fontSize: "13.5px", color: "#334155", lineHeight: 1.5 }}>
                        Treina <strong style={{ textTransform: "capitalize" }}>{exp.stat}</strong> · Prêmio: {exp.relic.name}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        setExpResult(null);
                        setActiveExp(exp);
                      }}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "13px",
                        border: "none",
                        background: canAfford ? exp.accent : "#cbd5e1",
                        color: "white",
                        fontWeight: "800",
                        fontSize: "14px",
                        cursor: canAfford ? "pointer" : "not-allowed",
                      }}
                    >
                      {freeAdvReady
                        ? "✨ Explorar GRÁTIS (Energia 30/30)"
                        : canAfford
                        ? `🧭 Explorar (${exp.cost} 🌿)`
                        : `Precisa de ${exp.cost} 🌿 ou 30⚡`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ── ABA 2: ATRIBUTOS RPG & RELÍQUIAS ── */}
      {tab === "evolucao" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: "22px" }}>
          <div style={{ background: "white", borderRadius: "22px", border: "1px solid #e2e8f0", padding: "24px" }}>
            <h2 style={{ margin: "0 0 16px", fontSize: "18px", fontWeight: "900", color: "#1B2D5B" }}>
              ⚡ Atributos do {dino.name}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {[
                { key: "voz", icon: "💬", label: "Voz & Comunicação", color: "#2563eb", hint: "Sobe usando a Prancha CAA e Jogos" },
                { key: "foco", icon: "🎯", label: "Foco Calmo", color: "#c76b4a", hint: "Sobe no Timer de Foco e Ruído Marrom" },
                { key: "ritmo", icon: "🗓️", label: "Ritmo & Rotina", color: "#0d9488", hint: "Sobe concluindo tarefas na Rotina Visual" },
                { key: "calma", icon: "🌿", label: "Calma & Cuidado", color: "#16a34a", hint: "Sobe no SOS, Bem-estar e carinho no Dino" },
              ].map((s) => {
                const val = dino.stats?.[s.key] || 1;
                const bar = Math.min(100, val * 8);
                return (
                  <div key={s.key}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "800", color: "#1B2D5B", marginBottom: "5px" }}>
                      <span>{s.icon} {s.label}</span>
                      <span style={{ color: s.color }}>Nível {val}</span>
                    </div>
                    <div style={{ height: "10px", background: "#f1f5f9", borderRadius: "999px", overflow: "hidden", marginBottom: "4px" }}>
                      <div style={{ width: `${bar}%`, height: "100%", background: s.color, borderRadius: "999px" }} />
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>{s.hint}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: "22px", paddingTop: "16px", borderTop: "1px solid #eef2f7" }}>
              <div style={{ fontSize: "13px", fontWeight: "800", color: "#1B2D5B", marginBottom: "10px" }}>
                Trilha de Evolução
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {DINO_STAGES.map((st) => {
                  const reached = dino.xp >= st.min;
                  return (
                    <span
                      key={st.level}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: "800",
                        background: reached ? "#ecfdf5" : "#f8fafc",
                        color: reached ? "#0f766e" : "#94a3b8",
                        border: `1px solid ${reached ? "#86efac" : "#e2e8f0"}`,
                      }}
                    >
                      {reached ? "✓ " : ""}{st.name} ({st.min} XP)
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ background: "white", borderRadius: "22px", border: "1px solid #e2e8f0", padding: "24px" }}>
            <h2 style={{ margin: "0 0 8px", fontSize: "18px", fontWeight: "900", color: "#1B2D5B" }}>
              🏺 Estante de Relíquias ({(dino.relics || []).length}/{DINO_EXPEDITIONS.length})
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: "13px", color: "#64748b" }}>
              Complete Expedições na aba anterior para preencher sua coleção!
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "12px" }}>
              {DINO_EXPEDITIONS.map((exp) => {
                const found = (dino.relics || []).includes(exp.relic.id);
                return (
                  <div
                    key={exp.relic.id}
                    style={{
                      borderRadius: "16px",
                      padding: "16px 12px",
                      textAlign: "center",
                      background: found ? "#fffbeb" : "#f8fafc",
                      border: `1.5px solid ${found ? "#fde68a" : "#e2e8f0"}`,
                      opacity: found ? 1 : 0.6,
                    }}
                  >
                    <div style={{ fontSize: "34px", marginBottom: "6px", filter: found ? "none" : "grayscale(1)" }}>
                      {found ? exp.relic.icon : "❔"}
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: "#1B2D5B" }}>
                      {found ? exp.relic.name : "Relíquia oculta"}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginTop: "3px" }}>{exp.title}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 3: ACESSÓRIOS & DECORAÇÃO DO SANTUÁRIO ── */}
      {tab === "quarto" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
          <section style={{ background: "white", borderRadius: "22px", border: "1px solid #e2e8f0", padding: "24px" }}>
            <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "900", color: "#1B2D5B" }}>
              🎒 Acessórios do {dino.name}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: "13.5px", color: "#64748b" }}>
              Desbloqueiam grátis conforme seu XP sobe — ou antes usando Folhinhas 🌿!
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
              {DINO_ACCESSORIES.map((acc) => {
                const owned = (dino.ownedAccessories || []).includes(acc.id);
                const canUnlock = owned || dino.xp >= acc.cost || dino.leaves >= acc.cost;
                const equipped = dino.equipped === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={!canUnlock}
                    onClick={() =>
                      withGuard(() => {
                        setDino(equipDinoAccessory(acc.id));
                        playSoftTone([659.25, 880]);
                      })
                    }
                    style={{
                      textAlign: "left",
                      padding: "16px",
                      borderRadius: "16px",
                      border: `2px solid ${equipped ? "#0d9488" : canUnlock ? "#cbd5e1" : "#e2e8f0"}`,
                      background: equipped ? "#f0fdfa" : "white",
                      cursor: canUnlock ? "pointer" : "not-allowed",
                      opacity: canUnlock ? 1 : 0.6,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ fontSize: "28px" }}>{acc.icon}</span>
                      <span style={{ fontSize: "11.5px", fontWeight: "800", color: equipped ? "#0f766e" : "#64748b" }}>
                        {equipped ? "✓ Equipado" : owned ? "Usar" : `${acc.cost} XP / 🌿`}
                      </span>
                    </div>
                    <div style={{ fontWeight: "800", fontSize: "15px", color: "#1B2D5B" }}>{acc.label}</div>
                    <div style={{ fontSize: "12.5px", color: "#64748b", marginTop: "3px" }}>{acc.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section style={{ background: "white", borderRadius: "22px", border: "1px solid #e2e8f0", padding: "24px" }}>
            <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "900", color: "#1B2D5B" }}>
              🏡 Decoração do Santuário (aparece lá em cima!)
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: "13.5px", color: "#64748b" }}>
              Troque Folhinhas 🌿 por itens calmos que ficam visíveis no cenário do {dino.name}.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
              {DINO_ROOM_ITEMS.map((item) => {
                const owned = (dino.ownedRoomItems || []).includes(item.id);
                const active = (dino.activeRoomItems || []).includes(item.id);
                const canBuy = owned || dino.leaves >= item.cost;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!canBuy}
                    onClick={() =>
                      withGuard(() => {
                        const res = toggleRoomItem(item.id);
                        setDino(res.state);
                        if (res.ok) {
                          setBubble(res.state.lastRewardText);
                          playSoftTone([523.25, 783.99]);
                        }
                      })
                    }
                    style={{
                      textAlign: "left",
                      padding: "16px",
                      borderRadius: "16px",
                      border: `2px solid ${active ? "#c76b4a" : canBuy ? "#cbd5e1" : "#e2e8f0"}`,
                      background: active ? "#fff5f2" : "white",
                      cursor: canBuy ? "pointer" : "not-allowed",
                      opacity: canBuy ? 1 : 0.6,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ fontSize: "28px" }}>{item.icon}</span>
                      <span style={{ fontSize: "11.5px", fontWeight: "800", color: active ? "#c76b4a" : "#0f766e" }}>
                        {active ? "✓ No cenário" : owned ? "Colocar" : `${item.cost} 🌿`}
                      </span>
                    </div>
                    <div style={{ fontWeight: "800", fontSize: "15px", color: "#1B2D5B" }}>{item.label}</div>
                    <div style={{ fontSize: "12.5px", color: "#64748b", marginTop: "3px" }}>{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ── ABA 4: COMO GANHAR ENERGIA & FOLHINHAS NO APP REAL ── */}
      {tab === "ganhar" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
          {[
            { href: "/app", icon: "🧩", title: "Falar na Prancha CAA", gain: "+5 🌿 + Voz", desc: "Monte e fale qualquer frase natural ou com seus cartões." },
            { href: "/rotina", icon: "🗓️", title: "Concluir tarefa na Rotina", gain: "+10 🌿 + Ritmo", desc: "Cada tarefa concluída alimenta o ritmo do seu Dino." },
            { href: "/foco", icon: "🎧", title: "Bloco de Foco Calmo", gain: "+15 🌿 + Foco", desc: "Termine um timer de 5 a 45 min com Ruído Marrom." },
            { href: "/atividades", icon: "🎯", title: "Jogos Terapêuticos", gain: "+12 🌿 + Voz", desc: "Associação, Pareamento, Sequência ou Categorização." },
            { href: "/bem-estar", icon: "💊", title: "Check-in de Bem-estar", gain: "+8 🌿 + Calma", desc: "Registre sua medicação ou como está se sentindo." },
            { href: "/sos", icon: "🆘", title: "Pausa de Respiração SOS", gain: "+8 🌿 + Calma", desc: "Respirar e se cuidar em momentos difíceis também conta!" },
          ].map((way) => (
            <Link
              key={way.href}
              href={way.href}
              style={{
                textDecoration: "none",
                background: "white",
                border: "1.5px solid #e2e8f0",
                borderRadius: "20px",
                padding: "22px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "28px" }}>{way.icon}</span>
                <span style={{ background: "#ecfdf5", color: "#0f766e", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "800" }}>
                  {way.gain}
                </span>
              </div>
              <div style={{ fontWeight: "900", fontSize: "16px", color: "#1B2D5B" }}>{way.title}</div>
              <div style={{ fontSize: "13.5px", color: "#475569", lineHeight: 1.5 }}>{way.desc}</div>
            </Link>
          ))}
        </div>
      )}

      {/* ── MODAL INTERATIVO DE EXPEDIÇÃO RPG ── */}
      {activeExp && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1200,
            background: "rgba(15,23,42,0.72)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <motion.div
            initial={reducedMotion ? false : { scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              background: "white",
              borderRadius: "26px",
              maxWidth: "520px",
              width: "100%",
              padding: "28px 24px",
              boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <div style={{ fontSize: "48px", marginBottom: "6px" }}>{activeExp.icon}</div>
              <div style={{ fontSize: "12px", fontWeight: "800", color: activeExp.accent, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Expedição da Ilha Calma
              </div>
              <h3 style={{ margin: "4px 0 0", fontSize: "22px", fontWeight: "900", color: "#1B2D5B" }}>
                {activeExp.title}
              </h3>
            </div>

            {!expResult ? (
              <>
                <p style={{ fontSize: "15px", color: "#334155", lineHeight: 1.65, background: "#f8fafc", padding: "16px", borderRadius: "16px", margin: "0 0 18px" }}>
                  {activeExp.story}
                </p>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#1B2D5B", marginBottom: "10px" }}>
                  O que {dino.name} deve fazer?
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
                  {activeExp.choices.map((ch, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChoice(idx)}
                      style={{
                        textAlign: "left",
                        padding: "14px 16px",
                        borderRadius: "14px",
                        border: `2px solid ${activeExp.accent}`,
                        background: "white",
                        color: "#1B2D5B",
                        fontWeight: "800",
                        fontSize: "14.5px",
                        cursor: "pointer",
                      }}
                    >
                      ✨ {ch.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveExp(null)}
                  style={{ width: "100%", background: "#f1f5f9", color: "#475569", border: "none", borderRadius: "12px", padding: "11px", fontWeight: "700", cursor: "pointer" }}
                >
                  Voltar
                </button>
              </>
            ) : (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "56px", marginBottom: "8px" }}>{expResult.relic.icon}</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#0f766e", marginBottom: "8px" }}>
                  {expResult.newRelic
                    ? `NOVA RELÍQUIA: ${expResult.relic.name}!`
                    : `Aventura concluída · +${expResult.bonusXp} XP & +6 🌿`}
                </div>
                <p style={{ fontSize: "15px", color: "#334155", lineHeight: 1.6, background: "#f0fdf4", padding: "16px", borderRadius: "16px", margin: "0 0 20px" }}>
                  {expResult.outcome}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveExp(null);
                    setExpResult(null);
                  }}
                  style={{ width: "100%", background: "#0d9488", color: "white", border: "none", borderRadius: "14px", padding: "14px", fontWeight: "900", fontSize: "15px", cursor: "pointer" }}
                >
                  🎉 Guardar no Santuário
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default function DinoRpgPage() {
  return (
    <AppShell>
      <DinoErrorBoundary>
        <DinoRpgInner />
      </DinoErrorBoundary>
    </AppShell>
  );
}
