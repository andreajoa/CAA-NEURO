"use client";

import { useState, useEffect, useCallback, useRef } from "react";

// Código de cores padrão Fitzgerald Key para organização visual em CAA
export const FITZGERALD_COLORS = {
  core:         { border: "#eab308", bg: "#fefce8", label: "Essenciais (Amarelo)" },
  acoes:        { border: "#16a34a", bg: "#f0fdf4", label: "Ações / Verbos (Verde)" },
  necessidades: { border: "#f97316", bg: "#fff7ed", label: "Necessidades / Objetos (Laranja)" },
  lugares:      { border: "#ea580c", bg: "#fff7ed", label: "Lugares (Laranja)" },
  emocoes:      { border: "#2563eb", bg: "#eff6ff", label: "Emoções / Sentimentos (Azul)" },
  sentimentos:  { border: "#2563eb", bg: "#eff6ff", label: "Sentimentos (Azul)" },
  social:       { border: "#ec4899", bg: "#fdf2f8", label: "Social / Pessoas (Rosa)" },
  pessoas:      { border: "#ec4899", bg: "#fdf2f8", label: "Pessoas (Rosa)" },
  saude:        { border: "#dc2626", bg: "#fef2f2", label: "Saúde / Dor (Vermelho)" },
  emergencia:   { border: "#b91c1c", bg: "#fef2f2", label: "Emergência (Vermelho)" },
  ajuda:        { border: "#dc2626", bg: "#fef2f2", label: "Ajuda (Vermelho)" },
  rotina:       { border: "#7c3aed", bg: "#f5f3ff", label: "Rotina (Roxo)" },
  escola:       { border: "#0891b2", bg: "#ecfeff", label: "Escola (Azul Claro)" },
  atividades:   { border: "#16a34a", bg: "#f0fdf4", label: "Atividades (Verde)" },
  pedidos:      { border: "#eab308", bg: "#fefce8", label: "Pedidos (Amarelo)" },
  comunicacao:  { border: "#eab308", bg: "#fefce8", label: "Comunicação (Amarelo)" },
};

export function getFitzgeraldStyle(cat) {
  return FITZGERALD_COLORS[cat] || { border: "#cbd5e1", bg: "#ffffff", label: "Geral" };
}

export const DIAGNOSTICO_PROFILES = {
  tea: {
    label: "Autismo (TEA)",
    icon: "🧩",
    dwellMs: 0,
    touchTolerance: 20,
    minPressDuration: 80,
    debounceMs: 600,
    positionLocked: true,
    highContrast: false,
    largeFontScale: 1.0,
    scanningDefault: false,
  },
  tdah: {
    label: "TDAH / AuDHD",
    icon: "⚡",
    dwellMs: 0,
    touchTolerance: 15,
    minPressDuration: 50,
    debounceMs: 450,
    positionLocked: true,
    highContrast: false,
    largeFontScale: 1.05,
    scanningDefault: false,
  },
  paralisia_cerebral: {
    label: "Paralisia Cerebral",
    icon: "♿",
    dwellMs: 1500,
    touchTolerance: 40,
    minPressDuration: 0,
    debounceMs: 1200,
    positionLocked: true,
    highContrast: false,
    largeFontScale: 1.2,
    scanningDefault: true,
  },
  ela: {
    label: "ELA / ALS",
    icon: "🧠",
    dwellMs: 2000,
    touchTolerance: 50,
    minPressDuration: 0,
    debounceMs: 2000,
    positionLocked: true,
    highContrast: false,
    largeFontScale: 1.3,
    scanningDefault: true,
  },
  avc: {
    label: "AVC / Afasia",
    icon: "🫀",
    dwellMs: 800,
    touchTolerance: 30,
    minPressDuration: 100,
    debounceMs: 800,
    positionLocked: true,
    highContrast: false,
    largeFontScale: 1.15,
    scanningDefault: false,
  },
  down: {
    label: "Síndrome de Down",
    icon: "💛",
    dwellMs: 0,
    touchTolerance: 25,
    minPressDuration: 100,
    debounceMs: 700,
    positionLocked: true,
    highContrast: false,
    largeFontScale: 1.1,
    scanningDefault: false,
  },
  baixa_visao: {
    label: "Baixa Visão",
    icon: "👁️",
    dwellMs: 0,
    touchTolerance: 15,
    minPressDuration: 80,
    debounceMs: 500,
    positionLocked: false,
    highContrast: true,
    largeFontScale: 1.4,
    scanningDefault: false,
  },
  padrao: {
    label: "Padrão",
    icon: "⚙️",
    dwellMs: 0,
    touchTolerance: 0,
    minPressDuration: 0,
    debounceMs: 300,
    positionLocked: false,
    highContrast: false,
    largeFontScale: 1.0,
    scanningDefault: false,
  },
};

const OVERRIDES_KEY = "caa_a11y_overrides_v2";

export function useAccessibility(diagnosticoKey = "padrao") {
  const base = DIAGNOSTICO_PROFILES[diagnosticoKey] || DIAGNOSTICO_PROFILES.padrao;
  const [overrides, setOverridesState] = useState({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(OVERRIDES_KEY);
      if (saved) setOverridesState(JSON.parse(saved));
    } catch {}
  }, []);

  const setOverrides = useCallback((updater) => {
    setOverridesState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try {
        localStorage.setItem(OVERRIDES_KEY, JSON.stringify(next || {}));
      } catch {}
      return next || {};
    });
  }, []);

  const config = { ...base, ...overrides };
  const lastTouchRef = useRef(0);

  const applyAdaptiveTouch = useCallback(
    (fn) => {
      return (...args) => {
        const now = Date.now();
        if (now - lastTouchRef.current < config.debounceMs) return;
        lastTouchRef.current = now;
        fn(...args);
      };
    },
    [config.debounceMs]
  );

  const contrastFilter = config.highContrast ? "grayscale(1) contrast(2) brightness(1.1)" : "none";
  const fontScale = config.largeFontScale || 1.0;

  return {
    config,
    overrides,
    setOverrides,
    applyAdaptiveTouch,
    contrastFilter,
    fontScale,
    dwellMs: config.dwellMs,
    positionLocked: config.positionLocked,
    highContrast: config.highContrast,
  };
}

export function AccessibilityPanel({ diagnostico, setDiagnostico, config, overrides, setOverrides, onClose }) {
  const [tab, setTab] = useState("diagnostico");

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "520px",
          maxHeight: "90vh",
          overflow: "auto",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <div
          style={{
            background: "#1B2D5B",
            color: "white",
            padding: "20px 24px",
            borderRadius: "20px 20px 0 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "800", fontSize: "16px", color: "#E8B4A8" }}>♿ Acessibilidade Adaptativa</div>
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", marginTop: "2px" }}>
              Toque Adaptativo · Grade Fixa · Alto Contraste Visual
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              color: "white",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: "flex", borderBottom: "1px solid #e5e7eb" }}>
          {[
            ["diagnostico", "🧭 Perfil"],
            ["toque", "👆 Toque"],
            ["visual", "👁️ Visual"],
          ].map(([t, l]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                padding: "12px",
                border: "none",
                background: "none",
                fontWeight: tab === t ? "800" : "400",
                color: tab === t ? "#1B2D5B" : "#6b7280",
                borderBottom: tab === t ? "3px solid #C76B4A" : "3px solid transparent",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              {l}
            </button>
          ))}
        </div>

        <div style={{ padding: "24px" }}>
          {tab === "diagnostico" && (
            <div>
              <p style={{ fontSize: "13px", color: "#6b7280", marginBottom: "16px", marginTop: 0, lineHeight: 1.5 }}>
                Escolha um perfil para ajustar automaticamente proteção contra toque duplo, tempo de seleção, posição fixa dos cards e contraste.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {Object.entries(DIAGNOSTICO_PROFILES).map(([key, p]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setDiagnostico(key);
                      setOverrides({});
                    }}
                    style={{
                      background: diagnostico === key ? "#1B2D5B" : "white",
                      color: diagnostico === key ? "white" : "#374151",
                      border: `2px solid ${diagnostico === key ? "#E8B4A8" : "#e5e7eb"}`,
                      borderRadius: "12px",
                      padding: "12px",
                      textAlign: "left",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <span style={{ fontSize: "20px" }}>{p.icon}</span>
                    <span style={{ fontSize: "13px", fontWeight: "700", lineHeight: "1.3" }}>{p.label}</span>
                  </button>
                ))}
              </div>
              {diagnostico !== "padrao" && (
                <div style={{ marginTop: "16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "12px", padding: "14px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#15803d", marginBottom: "8px" }}>
                    ✅ Configurado para {DIAGNOSTICO_PROFILES[diagnostico]?.label}:
                  </div>
                  <div style={{ fontSize: "12px", color: "#374151", display: "flex", flexDirection: "column", gap: "4px" }}>
                    {config.dwellMs > 0 && <span>⏱ Seleção por permanência: {config.dwellMs}ms</span>}
                    {config.positionLocked && <span>📌 Grade Fixa: cards mantêm a mesma posição (memória motora)</span>}
                    {config.highContrast && <span>🔲 Alto Contraste Visual ativado</span>}
                    {config.debounceMs > 300 && <span>🚫 Anti-duplo-toque: {config.debounceMs}ms</span>}
                    {config.largeFontScale > 1 && <span>🔤 Texto ampliado: {config.largeFontScale}×</span>}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "toque" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div>
                <label style={{ fontWeight: "700", fontSize: "13px", color: "#374151", display: "block", marginBottom: "6px" }}>
                  ⏱ Seleção por permanência (segurar o dedo/cursor sobre o card)
                </label>
                <p style={{ fontSize: "12px", color: "#6b7280", margin: "0 0 8px" }}>
                  Ideal para dificuldade motora: basta manter o ponteiro ou dedo sobre o card pelo tempo escolhido.
                </p>
                <select
                  value={overrides.dwellMs ?? config.dwellMs}
                  onChange={(e) => setOverrides((o) => ({ ...o, dwellMs: Number(e.target.value) }))}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "14px" }}
                >
                  <option value={0}>Desativado (toque direto normal)</option>
                  <option value={500}>0.5s (rápido)</option>
                  <option value={800}>0.8s</option>
                  <option value={1500}>1.5s</option>
                  <option value={2000}>2.0s</option>
                  <option value={3000}>3.0s</option>
                </select>
              </div>
              <div>
                <label style={{ fontWeight: "700", fontSize: "13px", color: "#374151", display: "block", marginBottom: "6px" }}>
                  🚫 Proteção contra toque acidental repetido
                </label>
                <select
                  value={overrides.debounceMs ?? config.debounceMs}
                  onChange={(e) => setOverrides((o) => ({ ...o, debounceMs: Number(e.target.value) }))}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "14px" }}
                >
                  <option value={300}>0.3s (padrão)</option>
                  <option value={500}>0.5s</option>
                  <option value={800}>0.8s</option>
                  <option value={1200}>1.2s</option>
                  <option value={2000}>2.0s</option>
                </select>
              </div>
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(overrides.positionLocked ?? config.positionLocked)}
                    onChange={(e) => setOverrides((o) => ({ ...o, positionLocked: e.target.checked }))}
                    style={{ width: "20px", height: "20px", accentColor: "#C76B4A" }}
                  />
                  <div>
                    <div style={{ fontWeight: "700", fontSize: "13px", color: "#374151" }}>📌 Grade Fixa (Memória Motora)</div>
                    <div style={{ fontSize: "12px", color: "#6b7280" }}>Mantém cada card sempre no mesmo lugar para facilitar o aprendizado motor.</div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {tab === "visual" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(overrides.highContrast ?? config.highContrast)}
                    onChange={(e) => setOverrides((o) => ({ ...o, highContrast: e.target.checked }))}
                    style={{ width: "20px", height: "20px", accentColor: "#C76B4A" }}
                  />
                  <div>
                    <div style={{ fontWeight: "700", fontSize: "13px", color: "#374151" }}>🔲 Alto Contraste Visual</div>
                    <div style={{ fontSize: "12px", color: "#6b7280" }}>Aumenta contraste das figuras para baixa visão ou menor estímulo visual.</div>
                  </div>
                </label>
              </div>
              <div>
                <label style={{ fontWeight: "700", fontSize: "13px", color: "#374151", display: "block", marginBottom: "8px" }}>
                  🔤 Tamanho do texto nos cards
                </label>
                <select
                  value={overrides.largeFontScale ?? config.largeFontScale}
                  onChange={(e) => setOverrides((o) => ({ ...o, largeFontScale: Number(e.target.value) }))}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "14px" }}
                >
                  <option value={0.85}>Pequeno (0.85×)</option>
                  <option value={1.0}>Normal (1×)</option>
                  <option value={1.2}>Grande (1.2×)</option>
                  <option value={1.4}>Muito grande (1.4×)</option>
                  <option value={1.6}>Máximo (1.6×)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: "0 24px 24px", display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={onClose}
            style={{
              background: "#1B2D5B",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "12px 28px",
              fontWeight: "700",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            ✅ Salvar e aplicar
          </button>
        </div>
      </div>
    </div>
  );
}
