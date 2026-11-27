"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import { earnDinoLeaves } from "../../lib/dinoBuddy";

const CRISIS_PHRASES = [
  "Estou em sobrecarga sensorial e não consigo falar agora. Por favor, fale baixo e me dê alguns minutos.",
  "Preciso ir para um lugar mais silencioso e com menos luz agora.",
  "Preciso de um copo de água e de um momento sem perguntas.",
  "Sou autista / neurodivergente. Estou bem fisicamente, só preciso respirar e me regular.",
];

export default function SosPage() {
  const [mode, setMode] = useState("respirar"); // respirar | sensorial | cartao
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [selectedCard, setSelectedCard] = useState(CRISIS_PHRASES[0]);
  const [customCard, setCustomCard] = useState("");
  const [fullscreenCard, setFullscreenCard] = useState(false);
  const [calmRewarded, setCalmRewarded] = useState(false);
  const canvasRef = useRef(null);

  const phases = [
    { label: "Inspire devagar pelo nariz", sec: 4, scale: 1.25, color: "#0d9488" },
    { label: "Segure suavemente", sec: 4, scale: 1.25, color: "#1B2D5B" },
    { label: "Solte o ar bem devagar pela boca", sec: 6, scale: 0.82, color: "#C76B4A" },
  ];

  useEffect(() => {
    if (mode !== "respirar") return;
    const t = setTimeout(() => {
      setPhaseIdx((i) => (i + 1) % phases.length);
    }, phases[phaseIdx].sec * 1000);
    return () => clearTimeout(t);
  }, [mode, phaseIdx]);

  // Calming Miracle Modus–inspired gentle sensory canvas
  useEffect(() => {
    if (mode !== "sensorial") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const w = (canvas.width = canvas.offsetWidth || 600);
    const h = (canvas.height = 380);
    const colors = ["rgba(78,201,160,0.38)", "rgba(232,180,168,0.42)", "rgba(147,197,253,0.35)", "rgba(253,230,138,0.32)"];
    const orbs = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 26 + Math.random() * 44,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      color: colors[i % colors.length],
    }));

    function draw() {
      ctx.fillStyle = "#0f1c38";
      ctx.fillRect(0, 0, w, h);
      for (const o of orbs) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < -o.r) o.x = w + o.r;
        if (o.x > w + o.r) o.x = -o.r;
        if (o.y < -o.r) o.y = h + o.r;
        if (o.y > h + o.r) o.y = -o.r;
        const grad = ctx.createRadialGradient(o.x, o.y, 4, o.x, o.y, o.r);
        grad.addColorStop(0, o.color);
        grad.addColorStop(1, "rgba(15,28,56,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    }
    draw();

    const handlePointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * w;
      const py = ((e.clientY - rect.top) / rect.height) * h;
      orbs.push({
        x: px,
        y: py,
        r: 42,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
      if (orbs.length > 28) orbs.shift();
    };
    canvas.addEventListener("pointerdown", handlePointer);
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("pointerdown", handlePointer);
    };
  }, [mode]);

  const activePhase = phases[phaseIdx];
  const cardText = customCard.trim() || selectedCard;

  if (fullscreenCard) {
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 2000, background: "#0f172a", color: "white", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "32px 24px", textAlign: "center", fontFamily: "system-ui" }}>
        <div style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.1em", color: "#E8B4A8", textTransform: "uppercase" }}>
          🆘 CARTÃO DE COMUNICAÇÃO NÃO-VERBAL · CAA NEURO
        </div>
        <div style={{ fontSize: "clamp(26px, 5vw, 44px)", fontWeight: "900", lineHeight: 1.35, maxWidth: "780px", margin: "0 auto" }}>
          {cardText}
        </div>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => setFullscreenCard(false)} style={{ background: "white", color: "#0f172a", border: "none", borderRadius: "14px", padding: "14px 28px", fontWeight: "900", fontSize: "16px", cursor: "pointer" }}>
            Fechar tela cheia
          </button>
          <Link href="/app" style={{ background: "#C76B4A", color: "white", textDecoration: "none", borderRadius: "14px", padding: "14px 24px", fontWeight: "800", fontSize: "15px" }}>
            🧩 Abrir Prancha CAA
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 22px 68px" }}>
        <PageIntro
          badge="🆘 Espaço Seguro · Offline"
          badgeBg="#fef2f2"
          badgeColor="#b91c1c"
          title="SOS Calma & Sobrecarga"
          subtitle="Para momentos de ansiedade, meltdown, shutdown ou sobrecarga sensorial. Respire sem pressa — ninguém vai te apressar aqui."
          steps={[
            "Use Respirar (4-4-6) acompanhando o círculo suave na tela.",
            "Se preferir estímulo visual calmo, abra a Tela Sensorial e toque devagar.",
            "Se não conseguir falar agora, abra Cartão Não-Verbal em tela cheia para mostrar a alguém.",
          ]}
          rightAction={
            <button
              type="button"
              onClick={() => {
                if (!calmRewarded) {
                  earnDinoLeaves(8, "Fez uma pausa de calma no SOS!", "calma");
                  setCalmRewarded(true);
                }
              }}
              style={{
                padding: "9px 14px",
                borderRadius: "12px",
                border: "none",
                background: calmRewarded ? "#16a34a" : "#0d9488",
                color: "white",
                fontWeight: "800",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              {calmRewarded ? "✓ +8 🌿 dados ao Dino!" : "💚 Respirei (+8 🌿 pro Dino)"}
            </button>
          }
        />

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "22px" }}>
          {[
            ["respirar", "🫁 Respirar (4-4-6)"],
            ["sensorial", "✨ Tela Sensorial Calma"],
            ["cartao", "🗣️ Cartão Não-Verbal"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              style={{
                padding: "11px 18px",
                borderRadius: "12px",
                border: "none",
                fontWeight: "800",
                fontSize: "14px",
                cursor: "pointer",
                background: mode === id ? "#1B2D5B" : "white",
                color: mode === id ? "white" : "#374151",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "respirar" && (
          <div style={{ background: "white", borderRadius: "22px", border: "1px solid #e5e7eb", padding: "36px 20px", textAlign: "center" }}>
            <div
              style={{
                width: "170px",
                height: "170px",
                margin: "20px auto 34px",
                borderRadius: "50%",
                background: activePhase.color,
                opacity: 0.88,
                transform: `scale(${activePhase.scale})`,
                transition: `transform ${activePhase.sec}s ease-in-out, background-color 0.8s ease`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "900",
                fontSize: "28px",
                boxShadow: "0 14px 44px rgba(13,148,136,0.28)",
              }}
            >
              {activePhase.sec}s
            </div>
            <h2 style={{ fontSize: "22px", fontWeight: "900", color: "#1B2D5B", margin: "0 0 8px" }}>{activePhase.label}</h2>
            <p style={{ color: "#6b7280", fontSize: "14px", maxWidth: "460px", margin: "0 auto" }}>
              Você está seguro agora. Não precisa explicar nada para ninguém neste segundo.
            </p>
          </div>
        )}

        {mode === "sensorial" && (
          <div style={{ background: "#0f1c38", borderRadius: "22px", padding: "18px", color: "white", textAlign: "center" }}>
            <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#cbd5e1" }}>
              Toque suavemente na tela para criar luzes calmas que flutuam sem piscar forte.
            </p>
            <canvas ref={canvasRef} style={{ width: "100%", height: "380px", borderRadius: "14px", display: "block", cursor: "pointer", touchAction: "none" }} />
          </div>
        )}

        {mode === "cartao" && (
          <div style={{ background: "white", borderRadius: "22px", border: "1px solid #e5e7eb", padding: "24px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#1B2D5B", margin: "0 0 12px" }}>Mostre esta mensagem em tela cheia quando não conseguir falar</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
              {CRISIS_PHRASES.map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setSelectedCard(p);
                    setCustomCard("");
                  }}
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    borderRadius: "12px",
                    border: `2px solid ${selectedCard === p && !customCard ? "#C76B4A" : "#e5e7eb"}`,
                    background: selectedCard === p && !customCard ? "#FFF5F2" : "#fafafa",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#1B2D5B",
                    cursor: "pointer",
                  }}
                >
                  {p}
                </button>
              ))}
            </div>

            <input
              value={customCard}
              onChange={(e) => setCustomCard(e.target.value)}
              placeholder="Ou escreva sua própria frase rápida aqui..."
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #d1d5db", fontSize: "14px", marginBottom: "14px", boxSizing: "border-box" }}
            />

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button onClick={() => setFullscreenCard(true)} style={{ background: "#1B2D5B", color: "white", border: "none", borderRadius: "12px", padding: "13px 22px", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}>
                📱 Abrir em Tela Cheia
              </button>
              <Link href="/diario" style={{ background: "#f3f4f6", color: "#1B2D5B", textDecoration: "none", borderRadius: "12px", padding: "13px 18px", fontWeight: "700", fontSize: "14px" }}>
                🪪 Meu QR Code de Emergência
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
