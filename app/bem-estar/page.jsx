"use client";
import { useState, useEffect, useMemo } from "react";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import { earnDinoLeaves } from "../../lib/dinoBuddy";
import { loadSavedReminders, scheduleGentleReminder, removeGentleReminder } from "../../lib/reminders";

const MED_PRESETS = [
  { name: "Ritalina (Metilfenidato IR)", dose: "10 mg", onset: 25, peak: 90, duration: 240 },
  { name: "Ritalina LA", dose: "20 mg", onset: 30, peak: 180, duration: 480 },
  { name: "Concerta", dose: "36 mg", onset: 45, peak: 360, duration: 720 },
  { name: "Venvanse (Lisdexanfetamina)", dose: "30 mg", onset: 60, peak: 240, duration: 780 },
  { name: "Atentah (Atomoxetina)", dose: "40 mg", onset: 60, peak: 240, duration: 1440 },
];

const MOOD_QUADRANTS = [
  {
    id: "feliz",
    title: "⚡ Alta Energia + Agradável",
    bg: "#fef9c3",
    border: "#f59e0b",
    color: "#92400e",
    emotions: ["Animado", "Hiperfocado", "Inspirado", "Orgulhoso", "Feliz", "Empolgado"],
  },
  {
    id: "calmo",
    title: "🌿 Energia Calma + Agradável",
    bg: "#ecfdf5",
    border: "#10b981",
    color: "#065f46",
    emotions: ["Calmo", "Aliviado", "Seguro", "Grato", "Tranquilo", "Regulado"],
  },
  {
    id: "tenso",
    title: "🔥 Alta Energia + Desconfortável",
    bg: "#fef2f2",
    border: "#ef4444",
    color: "#991b1b",
    emotions: ["Sobrecarregado", "Ansioso", "Irritado", "Frustrado", "Agitado", "Com medo"],
  },
  {
    id: "exausto",
    title: "🌧️ Baixa Energia + Desconfortável",
    bg: "#eff6ff",
    border: "#3b82f6",
    color: "#1e40af",
    emotions: ["Exausto", "Travado", "Triste", "Sem bateria", "Desligado (Shutdown)", "Confuso"],
  },
];

function computeCurveValue(elapsedMin, onset, peak, duration) {
  if (elapsedMin <= 0 || elapsedMin >= duration) return 0;
  if (elapsedMin < onset) return (elapsedMin / onset) * 0.45;
  if (elapsedMin < peak) return 0.45 + ((elapsedMin - onset) / Math.max(1, peak - onset)) * 0.55;
  return Math.max(0, 1 - (elapsedMin - peak) / Math.max(1, duration - peak));
}

export default function BemEstarPage() {
  const [tab, setTab] = useState("meds");
  const [meds, setMeds] = useState([]);
  const [moods, setMoods] = useState([]);
  const [saving, setSaving] = useState(false);
  const [reminders, setReminders] = useState([]);
  const [medReminderTime, setMedReminderTime] = useState("08:00");
  const [waterReminderTime, setWaterReminderTime] = useState("13:00");
  const [reminderMsg, setReminderMsg] = useState("");
  const [medForm, setMedForm] = useState({
    med_name: "Venvanse (Lisdexanfetamina)",
    dose: "30 mg",
    taken_at: new Date().toISOString().slice(0, 16),
    onset_min: 60,
    peak_min: 240,
    duration_min: 780,
    notes: "",
  });
  const [moodForm, setMoodForm] = useState({
    emotion: "",
    quadrant: "calmo",
    energy: 3,
    triggers: "",
    note: "",
  });

  useEffect(() => {
    fetch("/api/tdah/meds").then((r) => r.json()).then((d) => setMeds(d.meds || [])).catch(() => {});
    fetch("/api/tdah/moods").then((r) => r.json()).then((d) => setMoods(d.moods || [])).catch(() => {});
    setReminders(loadSavedReminders());
  }, []);

  async function toggleWellnessReminder(id, title, body, timeHHMM) {
    const exists = reminders.some((r) => r.id === id);
    if (exists) {
      await removeGentleReminder(id);
      setReminders(loadSavedReminders());
      setReminderMsg("🔕 Lembrete desativado.");
      return;
    }
    const res = await scheduleGentleReminder({ id, title, body, timeHHMM });
    setReminders(loadSavedReminders());
    setReminderMsg(
      res.granted
        ? `🔔 Lembrete ativado todo dia às ${timeHHMM}!`
        : `🔔 Lembrete salvo para ${timeHHMM} (ative notificações no navegador/app).`
    );
  }

  async function saveMed(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await fetch("/api/tdah/meds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...medForm, taken_at: new Date(medForm.taken_at).toISOString() }),
      });
      const d = await r.json();
      if (r.ok && d.med) {
        setMeds((prev) => [d.med, ...prev]);
        setMedForm((f) => ({ ...f, notes: "" }));
        earnDinoLeaves(8, "Medicação registrada com cuidado!", "calma");
      }
    } catch {}
    setSaving(false);
  }

  async function deleteMed(id) {
    setMeds((prev) => prev.filter((m) => m.id !== id));
    await fetch(`/api/tdah/meds?id=${id}`, { method: "DELETE" }).catch(() => {});
  }

  async function saveMood(e) {
    e.preventDefault();
    if (!moodForm.emotion) return;
    setSaving(true);
    try {
      const r = await fetch("/api/tdah/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(moodForm),
      });
      const d = await r.json();
      if (r.ok && d.mood) {
        setMoods((prev) => [d.mood, ...prev]);
        setMoodForm({ emotion: "", quadrant: "calmo", energy: 3, triggers: "", note: "" });
        earnDinoLeaves(8, "Check-in emocional registrado!", "calma");
      }
    } catch {}
    setSaving(false);
  }

  const latestMed = meds[0] || null;
  const curveInfo = useMemo(() => {
    if (!latestMed) return null;
    const takenMs = new Date(latestMed.taken_at).getTime();
    const elapsedMin = Math.max(0, (Date.now() - takenMs) / 60000);
    const active = elapsedMin < latestMed.duration_min;
    const currentLevel = computeCurveValue(elapsedMin, latestMed.onset_min, latestMed.peak_min, latestMed.duration_min);
    let phase = "Efeito encerrado";
    if (elapsedMin < latestMed.onset_min) phase = "Iniciando efeito";
    else if (elapsedMin < latestMed.peak_min) phase = "Subindo até o pico de foco";
    else if (elapsedMin < latestMed.duration_min * 0.8) phase = "Janela principal de foco";
    else if (active) phase = "Queda gradual (atenção a possível rebote/cansaço)";

    const pts = Array.from({ length: 40 }, (_, i) => {
      const min = (i / 39) * latestMed.duration_min;
      const val = computeCurveValue(min, latestMed.onset_min, latestMed.peak_min, latestMed.duration_min);
      const x = 16 + (i / 39) * 568;
      const y = 135 - val * 110;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");

    const nowX = 16 + Math.min(1, elapsedMin / Math.max(1, latestMed.duration_min)) * 568;
    const endTime = new Date(takenMs + latestMed.duration_min * 60000).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    return { active, elapsedMin: Math.round(elapsedMin), currentLevel, phase, pts, nowX, endTime };
  }, [latestMed]);

  return (
    <AppShell>
      <div style={{ maxWidth: "940px", margin: "0 auto", padding: "32px 22px 68px" }}>
        <PageIntro
          badge="💊 Saúde & Emoções · Criptografado LGPD"
          badgeBg="#f0fdfa"
          badgeColor="#0f766e"
          title="Bem-estar, Medicação & Emoções"
          subtitle="Acompanhe a curva estimada da sua medicação, ative lembretes suaves para não esquecer água/almoço e registre como você se sente."
          steps={[
            "Na aba Medicação, toque no seu remédio para ver a curva estimada de foco e prever a queda de energia.",
            "Ative o lembrete diário de medicação e de beber água/almoçar (muito útil quando o remédio tira a fome).",
            "Na Roda de Emoções, toque no sentimento atual para criar um histórico privado para levar ao médico ou terapeuta.",
          ]}
        />

        <div style={{ display: "flex", gap: "10px", marginBottom: "22px", flexWrap: "wrap" }}>
          <button
            onClick={() => setTab("meds")}
            style={{ padding: "11px 20px", borderRadius: "12px", border: "none", fontWeight: "800", fontSize: "14px", cursor: "pointer", background: tab === "meds" ? "#1B2D5B" : "white", color: tab === "meds" ? "white" : "#374151" }}
          >
            💊 Medicação & Curva
          </button>
          <button
            onClick={() => setTab("moods")}
            style={{ padding: "11px 20px", borderRadius: "12px", border: "none", fontWeight: "800", fontSize: "14px", cursor: "pointer", background: tab === "moods" ? "#C76B4A" : "white", color: tab === "moods" ? "white" : "#374151" }}
          >
            🎭 Roda de Emoções
          </button>
        </div>

        {tab === "meds" && (
          <>
            {latestMed && curveInfo && (
              <div style={{ background: "white", borderRadius: "18px", border: "1.5px solid #cbd5e1", padding: "20px", marginBottom: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: "800", color: "#0d9488", textTransform: "uppercase" }}>ÚLTIMA DOSE REGISTRADA</div>
                    <h2 style={{ margin: "2px 0", fontSize: "20px", fontWeight: "900", color: "#1B2D5B" }}>
                      {latestMed.med_name} {latestMed.dose ? `· ${latestMed.dose}` : ""}
                    </h2>
                    <div style={{ fontSize: "13px", color: "#4b5563" }}>
                      Status estimado agora: <strong>{curveInfo.phase}</strong> · Previsão de fim: <strong>{curveInfo.endTime}</strong>
                    </div>
                  </div>
                  <div style={{ background: curveInfo.active ? "#f0fdfa" : "#f3f4f6", color: curveInfo.active ? "#0f766e" : "#6b7280", borderRadius: "12px", padding: "10px 16px", textAlign: "center" }}>
                    <div style={{ fontSize: "24px", fontWeight: "900" }}>{Math.round(curveInfo.currentLevel * 100)}%</div>
                    <div style={{ fontSize: "11px", fontWeight: "700" }}>curva estimada</div>
                  </div>
                </div>

                <svg viewBox="0 0 600 155" style={{ width: "100%", height: "140px", background: "#f8fafc", borderRadius: "12px" }}>
                  <path d={`${curveInfo.pts} L584,135 L16,135 Z`} fill="rgba(13,148,136,0.16)" />
                  <path d={curveInfo.pts} fill="none" stroke="#0d9488" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1={curveInfo.nowX} y1="14" x2={curveInfo.nowX} y2="140" stroke="#C76B4A" strokeWidth="2.5" strokeDasharray="5,4" />
                  <circle cx={curveInfo.nowX} cy={135 - curveInfo.currentLevel * 110} r="6" fill="#C76B4A" />
                  <text x="18" y="150" fontSize="11" fill="#64748b">Tomou</text>
                  <text x="270" y="150" fontSize="11" fill="#64748b">Pico</text>
                  <text x="530" y="150" fontSize="11" fill="#64748b">Fim (~{curveInfo.endTime})</text>
                </svg>

                <p style={{ margin: "10px 0 0", fontSize: "11.5px", color: "#64748b" }}>
                  ⚠️ Estimativa visual educativa baseada em duração média de bula. Cada organismo responde de forma única — sempre siga a prescrição do seu médico.
                </p>
              </div>
            )}

            {/* Card de Lembretes Suaves (Medicação + Água/Almoço) */}
            <div style={{ background: "white", borderRadius: "20px", border: "1.5px solid #cbd5e1", padding: "20px", marginBottom: "22px" }}>
              <div style={{ fontWeight: "900", fontSize: "16px", color: "#1B2D5B", marginBottom: "4px" }}>
                🔔 Lembretes Suaves Diários (Celular & PWA)
              </div>
              <p style={{ margin: "0 0 14px", fontSize: "13px", color: "#64748b" }}>
                Receba avisos gentis sem som assustador — ideal para lembrar do remédio e de comer/beber água durante o efeito.
              </p>
              {reminderMsg && (
                <div style={{ background: "#ecfdf5", color: "#065f46", padding: "9px 12px", borderRadius: "10px", fontSize: "13px", fontWeight: "700", marginBottom: "12px" }}>
                  {reminderMsg}
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "12px" }}>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "14px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontWeight: "800", fontSize: "14px", color: "#1B2D5B" }}>💊 Lembrete da Dose</div>
                    <input type="time" value={medReminderTime} onChange={(e) => setMedReminderTime(e.target.value)} style={{ marginTop: "6px", padding: "6px 8px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toggleWellnessReminder(
                        "med_daily",
                        "💊 Hora calma da medicação — CAA Neuro",
                        `Lembrete gentil de ${medForm.med_name}. Beba um copo de água junto!`,
                        medReminderTime
                      )
                    }
                    style={{
                      padding: "9px 14px",
                      borderRadius: "10px",
                      border: "none",
                      background: reminders.some((r) => r.id === "med_daily") ? "#0d9488" : "#1B2D5B",
                      color: "white",
                      fontWeight: "800",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    {reminders.some((r) => r.id === "med_daily") ? "✓ Ativo" : "🔔 Ativar"}
                  </button>
                </div>

                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "14px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontWeight: "800", fontSize: "14px", color: "#1B2D5B" }}>💧 Beber Água & Comer</div>
                    <input type="time" value={waterReminderTime} onChange={(e) => setWaterReminderTime(e.target.value)} style={{ marginTop: "6px", padding: "6px 8px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toggleWellnessReminder(
                        "water_meal_daily",
                        "💧 Pausa para água e comer — CAA Neuro",
                        "Seu cérebro precisa de combustível! Beba água ou faça um lanchinho leve.",
                        waterReminderTime
                      )
                    }
                    style={{
                      padding: "9px 14px",
                      borderRadius: "10px",
                      border: "none",
                      background: reminders.some((r) => r.id === "water_meal_daily") ? "#0d9488" : "#C76B4A",
                      color: "white",
                      fontWeight: "800",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    {reminders.some((r) => r.id === "water_meal_daily") ? "✓ Ativo" : "🔔 Ativar"}
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={saveMed} style={{ background: "white", borderRadius: "18px", border: "1px solid #e5e7eb", padding: "20px", marginBottom: "20px" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "16px", fontWeight: "800", color: "#1B2D5B" }}>+ Registrar dose tomada</h3>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
                {MED_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() =>
                      setMedForm((f) => ({
                        ...f,
                        med_name: p.name,
                        dose: p.dose,
                        onset_min: p.onset,
                        peak_min: p.peak,
                        duration_min: p.duration,
                      }))
                    }
                    style={{
                      padding: "7px 12px",
                      borderRadius: "999px",
                      border: `1.5px solid ${medForm.med_name === p.name ? "#1B2D5B" : "#d1d5db"}`,
                      background: medForm.med_name === p.name ? "#eef4ff" : "white",
                      color: "#1B2D5B",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    {p.name.split(" ")[0]} ({Math.round(p.duration / 60)}h)
                  </button>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Medicamento</label>
                  <input required value={medForm.med_name} onChange={(e) => setMedForm({ ...medForm, med_name: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Dose</label>
                  <input value={medForm.dose} onChange={(e) => setMedForm({ ...medForm, dose: e.target.value })} placeholder="Ex: 30 mg" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Horário que tomou</label>
                  <input type="datetime-local" value={medForm.taken_at} onChange={(e) => setMedForm({ ...medForm, taken_at: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Duração média (horas)</label>
                  <input type="number" min={1} max={24} value={Math.round(medForm.duration_min / 60)} onChange={(e) => setMedForm({ ...medForm, duration_min: Number(e.target.value) * 60 })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Efeitos / observações (opcional)</label>
                  <input value={medForm.notes} onChange={(e) => setMedForm({ ...medForm, notes: e.target.value })} placeholder="Ex: foco ótimo, lembrei de almoçar, dor de cabeça leve..." style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
              </div>
              <button type="submit" disabled={saving} style={{ marginTop: "14px", background: "#1B2D5B", color: "white", border: "none", borderRadius: "10px", padding: "11px 22px", fontWeight: "800", cursor: "pointer" }}>
                {saving ? "Salvando..." : "✅ Registrar dose"}
              </button>
            </form>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {meds.slice(0, 10).map((m) => (
                <div key={m.id} style={{ background: "white", borderRadius: "12px", border: "1px solid #e5e7eb", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div>
                    <div style={{ fontWeight: "800", color: "#1B2D5B", fontSize: "14px" }}>
                      💊 {m.med_name} {m.dose ? `(${m.dose})` : ""}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6b7280" }}>
                      {new Date(m.taken_at).toLocaleString("pt-BR")} · ~{Math.round(m.duration_min / 60)}h{m.notes ? ` · ${m.notes}` : ""}
                    </div>
                  </div>
                  <button onClick={() => deleteMed(m.id)} style={{ background: "none", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: "12px" }}>
                    Remover
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "moods" && (
          <>
            <form onSubmit={saveMood} style={{ background: "white", borderRadius: "18px", border: "1px solid #e5e7eb", padding: "20px", marginBottom: "20px" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "16px", fontWeight: "800", color: "#1B2D5B" }}>Como você está se sentindo agora?</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "16px" }}>
                {MOOD_QUADRANTS.map((q) => (
                  <div key={q.id} style={{ background: q.bg, border: `1.5px solid ${q.border}55`, borderRadius: "14px", padding: "12px" }}>
                    <div style={{ fontSize: "12px", fontWeight: "800", color: q.color, marginBottom: "8px" }}>{q.title}</div>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {q.emotions.map((em) => {
                        const sel = moodForm.emotion === em;
                        return (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setMoodForm((f) => ({ ...f, emotion: em, quadrant: q.id }))}
                            style={{
                              padding: "6px 11px",
                              borderRadius: "999px",
                              border: `1.5px solid ${sel ? q.color : "transparent"}`,
                              background: sel ? q.color : "white",
                              color: sel ? "white" : q.color,
                              fontSize: "12.5px",
                              fontWeight: "700",
                              cursor: "pointer",
                            }}
                          >
                            {em}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Gatilho / contexto (opcional)</label>
                  <input value={moodForm.triggers} onChange={(e) => setMoodForm({ ...moodForm, triggers: e.target.value })} placeholder="Ex: barulho alto, dormi pouco, prova..." style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Nota rápida (opcional)</label>
                  <input value={moodForm.note} onChange={(e) => setMoodForm({ ...moodForm, note: e.target.value })} placeholder="O que te ajudaria agora?" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
              </div>

              <button type="submit" disabled={saving || !moodForm.emotion} style={{ marginTop: "14px", background: "#C76B4A", color: "white", border: "none", borderRadius: "10px", padding: "11px 22px", fontWeight: "800", cursor: "pointer", opacity: !moodForm.emotion ? 0.5 : 1 }}>
                {saving ? "Registrando..." : moodForm.emotion ? `✅ Registrar: ${moodForm.emotion}` : "Toque em uma emoção acima"}
              </button>
            </form>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {moods.slice(0, 15).map((m) => (
                <div key={m.id} style={{ background: "white", borderRadius: "12px", border: "1px solid #e5e7eb", padding: "12px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ color: "#1B2D5B", fontSize: "14.5px" }}>{m.emotion}</strong>
                    <span style={{ fontSize: "11.5px", color: "#9ca3af" }}>{new Date(m.created_at).toLocaleString("pt-BR")}</span>
                  </div>
                  {(m.triggers || m.note) && (
                    <div style={{ fontSize: "12.5px", color: "#4b5563", marginTop: "4px" }}>
                      {m.triggers ? `Gatilho: ${m.triggers}` : ""}
                      {m.triggers && m.note ? " · " : ""}
                      {m.note || ""}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
