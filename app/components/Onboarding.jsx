"use client";
import { useState, useEffect } from "react";
import { saveUserModePrefs, loadUserModePrefsSync } from "../../lib/offlineStore";

const ROLES = [
  { id: "pessoal", icon: "🧠", title: "Para mim", desc: "TDAH, Autismo (TEA), AuDHD — organização, foco, comunicação e bem-estar." },
  { id: "familia", icon: "💛", title: "Sou mãe, pai ou cuidador", desc: "Prancha CAA com voz própria, rotina visual, diário de crises e segurança." },
  { id: "profissional", icon: "🩺", title: "Sou profissional ou clínica", desc: "Prontuários criptografados, pranchas por paciente, jogos e relatórios PDF." },
];

const AGES = [
  { id: "crianca", icon: "👶", label: "Criança (2–11)" },
  { id: "adolescente", icon: "🎧", label: "Adolescente (12–17)" },
  { id: "adulto", icon: "🧑", label: "Adulto (18+)" },
  { id: "idoso", icon: "👴", label: "Idoso (60+)" },
];

const FOCUSES = [
  { id: "tea", icon: "🧩", label: "Autismo (TEA)" },
  { id: "tdah", icon: "⚡", label: "TDAH" },
  { id: "audhd", icon: "✨", label: "TDAH + Autismo (AuDHD)" },
  { id: "fala", icon: "🗣️", label: "Fala / Comunicação (CAA)" },
];

const DONE_KEY = "caa_onboarding_v2_done";

export default function Onboarding() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [appMode, setAppMode] = useState("familia");
  const [ageGroup, setAgeGroup] = useState("crianca");
  const [neuroFocus, setNeuroFocus] = useState("tea");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const localDone = localStorage.getItem(DONE_KEY) === "1";
    const localPrefs = loadUserModePrefsSync();
    if (localPrefs?.app_mode) setAppMode(localPrefs.app_mode);
    if (localPrefs?.age_group) setAgeGroup(localPrefs.age_group);
    if (localPrefs?.neuro_focus) setNeuroFocus(localPrefs.neuro_focus);

    const handleReopen = () => {
      setStep(0);
      setVisible(true);
    };
    window.addEventListener("caa-open-onboarding", handleReopen);

    if (!localDone) {
      fetch("/api/user-prefs")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.prefs?.onboarding_done) {
            localStorage.setItem(DONE_KEY, "1");
            saveUserModePrefs(d.prefs);
          } else {
            setVisible(true);
          }
        })
        .catch(() => {
          if (!localDone) setVisible(true);
        });
    }

    return () => window.removeEventListener("caa-open-onboarding", handleReopen);
  }, []);

  async function completeSetup() {
    setSaving(true);
    const payload = {
      onboarding_done: true,
      app_mode: appMode,
      age_group: ageGroup,
      neuro_focus: neuroFocus,
    };
    localStorage.setItem(DONE_KEY, "1");
    await saveUserModePrefs({ ...loadUserModePrefsSync(), ...payload, onboarding_done: 1 });
    await fetch("/api/user-prefs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
    window.dispatchEvent(new CustomEvent("caa-mode-changed", { detail: payload }));
    setSaving(false);
    setVisible(false);
  }

  function skipOnce() {
    localStorage.setItem(DONE_KEY, "1");
    fetch("/api/user-prefs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ onboarding_done: true }),
    }).catch(() => {});
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1200, background: "rgba(15,23,42,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
      <div style={{ background: "white", borderRadius: "24px", padding: "28px", maxWidth: "540px", width: "100%", maxHeight: "92vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <span style={{ fontSize: "12px", fontWeight: "800", color: "#C76B4A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Personalização rápida · Passo {step + 1} de 2
          </span>
          <button onClick={skipOnce} style={{ background: "#f3f4f6", border: "none", width: "32px", height: "32px", borderRadius: "50%", cursor: "pointer", fontSize: "16px", color: "#6b7280" }}>
            ×
          </button>
        </div>

        <div style={{ display: "flex", gap: "6px", marginBottom: "22px" }}>
          {[0, 1].map((i) => (
            <div key={i} style={{ flex: 1, height: "5px", borderRadius: "999px", background: i <= step ? "#C76B4A" : "#e5e7eb" }} />
          ))}
        </div>

        {step === 0 ? (
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: "900", color: "#1B2D5B" }}>
              Como você vai usar o CAA Neuro?
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: "14px", color: "#6b7280", lineHeight: 1.5 }}>
              Organizamos o menu para mostrar primeiro o que faz sentido para você — e você pode trocar ou explorar tudo quando quiser.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "22px" }}>
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setAppMode(r.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    padding: "16px",
                    borderRadius: "16px",
                    border: `2px solid ${appMode === r.id ? "#C76B4A" : "#e5e7eb"}`,
                    background: appMode === r.id ? "#FFF5F2" : "white",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ fontSize: "28px" }}>{r.icon}</span>
                  <div>
                    <div style={{ fontWeight: "800", fontSize: "15px", color: "#1B2D5B" }}>{r.title}</div>
                    <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px", lineHeight: 1.4 }}>{r.desc}</div>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "#C76B4A", color: "white", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}
            >
              Continuar →
            </button>
          </div>
        ) : (
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: "900", color: "#1B2D5B" }}>
              Faixa etária e foco principal
            </h2>
            <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#6b7280" }}>
              Isso ajusta linguagem, exemplos e tamanho visual sem esconder nenhum recurso.
            </p>

            <div style={{ fontSize: "12px", fontWeight: "800", color: "#1B2D5B", marginBottom: "8px" }}>FAIXA ETÁRIA</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "18px" }}>
              {AGES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAgeGroup(a.id)}
                  style={{
                    padding: "12px",
                    borderRadius: "12px",
                    border: `2px solid ${ageGroup === a.id ? "#1B2D5B" : "#e5e7eb"}`,
                    background: ageGroup === a.id ? "#1B2D5B" : "white",
                    color: ageGroup === a.id ? "white" : "#374151",
                    fontWeight: "700",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  {a.icon} {a.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: "12px", fontWeight: "800", color: "#1B2D5B", marginBottom: "8px" }}>FOCO PRINCIPAL</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "22px" }}>
              {FOCUSES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setNeuroFocus(f.id)}
                  style={{
                    padding: "12px",
                    borderRadius: "12px",
                    border: `2px solid ${neuroFocus === f.id ? "#C76B4A" : "#e5e7eb"}`,
                    background: neuroFocus === f.id ? "#FFF5F2" : "white",
                    color: "#1B2D5B",
                    fontWeight: "700",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  {f.icon} {f.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setStep(0)}
                style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "1px solid #e5e7eb", background: "white", color: "#374151", fontWeight: "700", cursor: "pointer" }}
              >
                ← Voltar
              </button>
              <button
                type="button"
                onClick={completeSetup}
                disabled={saving}
                style={{ flex: 2, padding: "14px", borderRadius: "12px", border: "none", background: "#C76B4A", color: "white", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}
              >
                {saving ? "Salvando..." : "Começar agora (100% gratuito) →"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
