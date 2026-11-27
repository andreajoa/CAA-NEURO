"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AppShell from "../components/AppShell";

const PRESETS = [
  { label: "5 min · Só começar", min: 5, color: "#0d9488" },
  { label: "15 min · Bloco curto", min: 15, color: "#1B2D5B" },
  { label: "25 min · Foco clássico", min: 25, color: "#C76B4A" },
  { label: "45 min · Profundo", min: 45, color: "#2563eb" },
  { label: "5 min · Pausa", min: 5, color: "#059669" },
];

const SOUNDS = [
  { id: "brown", icon: "🟤", label: "Ruído Marrom", desc: "Acalma pensamentos acelerados (favorito TDAH)" },
  { id: "pink", icon: "🩷", label: "Ruído Rosa", desc: "Suave e constante para leitura e estudo" },
  { id: "rain", icon: "🌧️", label: "Chuva Calma", desc: "Som filtrado de chuva leve (100% offline)" },
  { id: "waves", icon: "🌊", label: "Ondas Lentas", desc: "Pulso respiratório suave de mar" },
];

const COMPANION_KEY = "caa_ninho_companion_v1";

function getCompanionStage(points) {
  if (points >= 200) return { emoji: "🌳", name: "Árvore Serena", msg: "Olha quanto cuidado você já cultivou no seu tempo!" };
  if (points >= 90) return { emoji: "🌿", name: "Folha Forte", msg: "Você aparece quando consegue — e isso é mais que suficiente." };
  if (points >= 30) return { emoji: "🌱", name: "Broto Calmo", msg: "Cada 5 minutinhos já regam o seu Ninho. Zero culpa por pausas!" };
  return { emoji: "🫘", name: "Semente Ninho", msg: "Bem-vindo! Seu Ninho nunca morre nem zera se você descansar." };
}

function FocoInner() {
  const params = useSearchParams();
  const initialTask = params.get("task") || "";
  const initialMin = Math.min(90, Math.max(1, Number(params.get("min")) || 15));

  const [taskName, setTaskName] = useState(initialTask);
  const [totalSec, setTotalSec] = useState(initialMin * 60);
  const [leftSec, setLeftSec] = useState(initialMin * 60);
  const [running, setRunning] = useState(false);
  const [doneBanner, setDoneBanner] = useState(false);

  // Offline Web Audio synthesizer state
  const [soundType, setSoundType] = useState("brown");
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.32);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const lfoNodeRef = useRef(null);

  // Zero-guilt companion points (never decays!)
  const [points, setPoints] = useState(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(COMPANION_KEY) || 0);
      if (Number.isFinite(saved) && saved >= 0) setPoints(saved);
    } catch {}
    return () => stopAudio();
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeftSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDoneBanner(true);
          const earned = Math.max(5, Math.round(totalSec / 60));
          setPoints((p) => {
            const next = p + earned;
            try {
              localStorage.setItem(COMPANION_KEY, String(next));
            } catch {}
            return next;
          });
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, totalSec]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume * 0.45;
    }
  }, [volume]);

  function playGentleChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.45);
    } catch {}
  }

  function stopAudio() {
    try {
      sourceNodeRef.current?.stop();
    } catch {}
    try {
      lfoNodeRef.current?.stop();
    } catch {}
    try {
      audioCtxRef.current?.close();
    } catch {}
    sourceNodeRef.current = null;
    lfoNodeRef.current = null;
    gainNodeRef.current = null;
    audioCtxRef.current = null;
    setSoundOn(false);
  }

  function startAudio(type = soundType) {
    stopAudio();
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      if (type === "brown" || type === "waves") {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.2;
        }
      } else if (type === "pink") {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
      } else {
        // Soft rain (filtered white noise)
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.35;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      if (type === "rain") {
        filter.type = "bandpass";
        filter.frequency.value = 950;
        filter.Q.value = 0.65;
      } else if (type === "waves") {
        filter.type = "lowpass";
        filter.frequency.value = 420;
      } else {
        filter.type = "lowpass";
        filter.frequency.value = type === "brown" ? 360 : 1800;
      }

      const gain = ctx.createGain();
      gain.gain.value = volume * 0.45;

      if (type === "waves") {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.12;
        lfoGain.gain.value = volume * 0.2;
        lfo.connect(lfoGain).connect(gain.gain);
        lfo.start();
        lfoNodeRef.current = lfo;
      }

      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start();

      audioCtxRef.current = ctx;
      sourceNodeRef.current = source;
      gainNodeRef.current = gain;
      setSoundType(type);
      setSoundOn(true);
    } catch {}
  }

  function selectPreset(minutes) {
    setRunning(false);
    setDoneBanner(false);
    setTotalSec(minutes * 60);
    setLeftSec(minutes * 60);
  }

  const mins = String(Math.floor(leftSec / 60)).padStart(2, "0");
  const secs = String(leftSec % 60).padStart(2, "0");
  const ratio = totalSec > 0 ? leftSec / totalSec : 0;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const stage = getCompanionStage(points);

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "24px 18px 48px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: "900", color: "#1B2D5B", margin: "0 0 6px" }}>🎧 Foco Calmo & Sons Offline</h1>
      <p style={{ margin: "0 0 22px", color: "#4b5563", fontSize: "14px" }}>
        Timer visual contra cegueira temporal + ruído marrom/chuva sem precisar de internet + companheiro sem culpa.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px", alignItems: "start" }}>
        {/* Timer Visual */}
        <div style={{ background: "white", borderRadius: "20px", border: "1px solid #e5e7eb", padding: "24px", textAlign: "center", boxShadow: "0 4px 16px rgba(27,45,91,0.05)" }}>
          <input
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="No que você vai focar agora? (opcional)"
            style={{ width: "100%", padding: "10px 14px", borderRadius: "10px", border: "1.5px solid #e2e8f0", fontSize: "14px", textAlign: "center", fontWeight: "700", color: "#1B2D5B", marginBottom: "18px", boxSizing: "border-box" }}
          />

          <div style={{ position: "relative", width: "220px", height: "220px", margin: "0 auto 18px" }}>
            <svg width="220" height="220" viewBox="0 0 220 220" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="110" cy="110" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="16" />
              <circle
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={running ? "#0d9488" : "#C76B4A"}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset 0.8s linear" }}
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: "42px", fontWeight: "900", color: "#1B2D5B", fontVariantNumeric: "tabular-nums" }}>
                {mins}:{secs}
              </div>
              <div style={{ fontSize: "12px", color: "#6b7280", fontWeight: "600" }}>
                {running ? "Respire e siga no seu ritmo" : doneBanner ? "✨ Bloco concluído!" : "Pronto quando você estiver"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "18px" }}>
            <button
              onClick={() => {
                setDoneBanner(false);
                setRunning((r) => !r);
              }}
              style={{ background: running ? "#1B2D5B" : "#C76B4A", color: "white", border: "none", borderRadius: "12px", padding: "13px 28px", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}
            >
              {running ? "⏸️ Pausar" : "▶️ Começar"}
            </button>
            <button
              onClick={() => selectPreset(Math.round(totalSec / 60) || 15)}
              style={{ background: "#f3f4f6", color: "#374151", border: "none", borderRadius: "12px", padding: "13px 18px", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}
            >
              🔄 Reiniciar
            </button>
          </div>

          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => selectPreset(p.min)}
                style={{
                  background: totalSec === p.min * 60 ? "#1B2D5B" : "#f8fafc",
                  color: totalSec === p.min * 60 ? "white" : "#374151",
                  border: "1px solid #d1d5db",
                  borderRadius: "999px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Coluna Direita: Sons Offline + Companheiro Anti-Streak */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ background: "white", borderRadius: "20px", border: "1px solid #e5e7eb", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#1B2D5B" }}>🔊 Sons de Foco (100% Offline)</h2>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>Gerados no seu aparelho sem gastar dados</div>
              </div>
              {soundOn && (
                <button onClick={stopAudio} style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "8px", padding: "6px 12px", fontWeight: "700", fontSize: "12px", cursor: "pointer" }}>
                  ⏹️ Silenciar
                </button>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "14px" }}>
              {SOUNDS.map((s) => {
                const active = soundOn && soundType === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => (active ? stopAudio() : startAudio(s.id))}
                    style={{
                      textAlign: "left",
                      padding: "11px 12px",
                      borderRadius: "12px",
                      border: `2px solid ${active ? "#0d9488" : "#e5e7eb"}`,
                      background: active ? "#f0fdfa" : "#fafafa",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontWeight: "800", fontSize: "13px", color: "#1B2D5B" }}>
                      {s.icon} {s.label}
                    </div>
                    <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px", lineHeight: 1.35 }}>{s.desc}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#374151" }}>Volume</span>
              <input type="range" min={0.05} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} style={{ flex: 1, accentColor: "#0d9488" }} />
              <span style={{ fontSize: "12px", color: "#6b7280", width: "36px" }}>{Math.round(volume * 100)}%</span>
            </div>
          </div>

          {/* Companheiro Zero-Culpa */}
          <div style={{ background: "linear-gradient(135deg,#1B2D5B,#263f78)", borderRadius: "20px", padding: "20px", color: "white" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ fontSize: "48px", background: "rgba(255,255,255,0.12)", width: "70px", height: "70px", borderRadius: "18px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {stage.emoji}
              </div>
              <div>
                <div style={{ fontSize: "11px", fontWeight: "800", letterSpacing: "0.08em", color: "#E8B4A8", textTransform: "uppercase" }}>
                  COMPANHEIRO ANTI-STREAK (ZERO CULPA)
                </div>
                <div style={{ fontSize: "18px", fontWeight: "900", marginTop: "2px" }}>
                  {stage.name} · {points} min cuidados
                </div>
                <p style={{ margin: "6px 0 0", fontSize: "13px", color: "rgba(255,255,255,0.8)", lineHeight: 1.45 }}>
                  {stage.msg}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FocoPage() {
  return (
    <AppShell>
      <Suspense fallback={<div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>Carregando Foco...</div>}>
        <FocoInner />
      </Suspense>
    </AppShell>
  );
}
