"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  loadDinoState,
  petDino,
  equipDinoAccessory,
  getDinoStage,
  DINO_ACCESSORIES,
  DAILY_QUESTS,
} from "../../lib/dinoBuddy";

export default function DinoCompanionCard({ compact = false }) {
  const [dino, setDino] = useState(null);
  const [bubble, setBubble] = useState("");
  const [heartPop, setHeartPop] = useState(0);

  useEffect(() => {
    setDino(loadDinoState());
    const sync = (e) => setDino(e?.detail || loadDinoState());
    window.addEventListener("caa-dino-updated", sync);
    return () => window.removeEventListener("caa-dino-updated", sync);
  }, []);

  if (!dino) return null;

  const progressScore = dino.xp ?? dino.leaves ?? 0;
  const { active, nextStage } = getDinoStage(progressScore);
  const equippedAcc = DINO_ACCESSORIES.find((a) => a.id === dino.equipped) || DINO_ACCESSORIES[0];
  const pct = nextStage
    ? Math.min(100, Math.round(((progressScore - active.min) / Math.max(1, nextStage.min - active.min)) * 100))
    : 100;
  const questsDoneCount = (dino.dailyQuestsDone || []).length;

  function handlePet() {
    const res = petDino();
    setDino(res.state);
    setBubble(res.message);
    setHeartPop((n) => n + 1);
  }

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #FFF9F4 0%, #F0FDFA 100%)",
        borderRadius: "24px",
        border: "1.5px solid rgba(13,148,136,0.22)",
        padding: compact ? "20px" : "26px",
        boxShadow: "0 10px 30px rgba(27,45,91,0.06)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
        {/* Dinossauro clicável com acessório equipado */}
        <button
          type="button"
          onClick={handlePet}
          title="Toque no Dino para fazer carinho!"
          style={{
            position: "relative",
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <motion.img
            key={heartPop}
            src="/dino-mascot.png"
            alt={`Seu companheiro ${dino.name}`}
            animate={{ y: [0, -8, 0], rotate: [0, -3, 3, 0] }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            style={{
              width: compact ? "86px" : "104px",
              height: compact ? "86px" : "104px",
              borderRadius: "24px",
              boxShadow: "0 10px 24px rgba(13,148,136,0.18)",
              display: "block",
            }}
          />
          {equippedAcc.id !== "none" && (
            <span
              style={{
                position: "absolute",
                top: "-8px",
                right: "-8px",
                background: "white",
                border: "2px solid #0D9488",
                borderRadius: "999px",
                width: "34px",
                height: "34px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
              }}
            >
              {equippedAcc.icon}
            </span>
          )}
        </button>

        {/* Informações e progresso sem culpa */}
        <div style={{ flex: 1, minWidth: "230px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
            <span style={{ background: "#0D9488", color: "white", padding: "3px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "800" }}>
              {active.badge}
            </span>
            <span style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F766E" }}>
              🌿 {dino.leaves} folhinhas
            </span>
            <span style={{ fontSize: "12px", fontWeight: "700", color: "#475569" }}>
              · 🏆 {questsDoneCount}/{DAILY_QUESTS.length} missões hoje
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "6px" }}>
            <h3 style={{ margin: 0, fontSize: "20px", fontWeight: "900", color: "#1B2D5B" }}>
              {dino.name} · {active.name}
            </h3>
            <Link
              href="/dino"
              style={{
                background: "#1B2D5B",
                color: "white",
                textDecoration: "none",
                padding: "9px 16px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: "800",
                whiteSpace: "nowrap",
              }}
            >
              🦕 Abrir Mundo do Dino →
            </Link>
          </div>

          <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#405074", lineHeight: 1.5 }}>
            {bubble || dino.lastRewardText || active.msg}
          </p>

          {/* Barra de evolução */}
          <div style={{ height: "9px", background: "rgba(13,148,136,0.14)", borderRadius: "999px", overflow: "hidden", marginBottom: "6px" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: "#0D9488", borderRadius: "999px", transition: "width 0.4s ease" }} />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", fontSize: "11.5px", color: "#64748b" }}>
            <span>
              {nextStage
                ? `Faltam ${Math.max(0, nextStage.min - progressScore)} XP para ${nextStage.name}`
                : "Nível máximo alcançado!"}
            </span>
            <span>
              💬 Voz {dino.stats?.voz || 1} · 🎯 Foco {dino.stats?.foco || 1} · 🗓️ Ritmo {dino.stats?.ritmo || 1} · 🌿 Calma {dino.stats?.calma || 1}
            </span>
          </div>
        </div>
      </div>

      {/* Acessórios rápidos quando expandido */}
      {!compact && (
        <div style={{ marginTop: "18px", paddingTop: "16px", borderTop: "1px solid rgba(27,45,91,0.08)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
            <div style={{ fontSize: "12px", fontWeight: "800", color: "#405074" }}>
              Acessórios do {dino.name} (desbloqueiam grátis usando o app):
            </div>
            <Link href="/dino" style={{ fontSize: "12px", fontWeight: "800", color: "#0D9488", textDecoration: "none" }}>
              Ver Expedições, Relíquias e Quarto →
            </Link>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {DINO_ACCESSORIES.map((acc) => {
              const unlocked = dino.ownedAccessories?.includes(acc.id) || progressScore >= acc.cost || dino.leaves >= acc.cost;
              const isEquipped = dino.equipped === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setDino(equipDinoAccessory(acc.id))}
                  style={{
                    padding: "7px 13px",
                    borderRadius: "999px",
                    border: `1.5px solid ${isEquipped ? "#0D9488" : unlocked ? "#cbd5e1" : "#e2e8f0"}`,
                    background: isEquipped ? "#0D9488" : unlocked ? "white" : "#f8fafc",
                    color: isEquipped ? "white" : unlocked ? "#1B2D5B" : "#94a3b8",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    cursor: unlocked ? "pointer" : "not-allowed",
                  }}
                >
                  {acc.icon} {acc.label}
                  {!unlocked ? ` (${acc.cost} XP)` : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
