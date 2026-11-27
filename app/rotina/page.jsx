"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import { loadUserModePrefsSync } from "../../lib/offlineStore";
import { earnDinoLeaves } from "../../lib/dinoBuddy";
import { loadSavedReminders, scheduleGentleReminder, removeGentleReminder } from "../../lib/reminders";

const PERIODS = [
  { id: "manha", icon: "🌅", label: "Manhã", hint: "Começo suave do dia" },
  { id: "tarde", icon: "☀️", label: "Tarde", hint: "Bloco principal" },
  { id: "noite", icon: "🌙", label: "Noite", hint: "Desacelerar e dormir" },
  { id: "livre", icon: "✨", label: "Quando der", hint: "Sem horário fixo" },
];

const ENERGY_MODES = [
  { id: "baixa", icon: "🪫", label: "Dia difícil (pouca energia)", desc: "Mostra primeiro só o essencial leve. Sem culpa!", color: "#0d9488", bg: "#f0fdfa" },
  { id: "media", icon: "🔋", label: "Energia equilibrada", desc: "Ritmo normal do dia", color: "#1B2D5B", bg: "#eef4ff" },
  { id: "alta", icon: "⚡", label: "Energia boa", desc: "Todas as tarefas visíveis", color: "#C76B4A", bg: "#fff5f2" },
];

const RECURRING_LABELS = {
  none: "Só hoje",
  daily: "Todo dia",
  weekdays: "Seg a Sex",
  weekly: "Semanal",
};

const STARTER_PACKS = {
  crianca: [
    { title: "Escovar os dentes e lavar o rosto", period: "manha", duration_min: 10, energy_level: "baixa", recurring: "daily", category: "missao", steps: ["Pegar escova e pasta", "Escovar por 2 minutos", "Enxaguar e guardar"] },
    { title: "Arrumar a mochila da escola", period: "manha", duration_min: 10, energy_level: "media", recurring: "weekdays", category: "missao", steps: ["Colocar caderno e estojo", "Colocar garrafa de água"] },
    { title: "Atividade de casa (bloco curto)", period: "tarde", duration_min: 20, energy_level: "media", recurring: "weekdays", category: "estudo", steps: ["Abrir o caderno na mesa", "Fazer 1 exercício por vez", "Pausa para água"] },
    { title: "Guardar brinquedos e preparar para dormir", period: "noite", duration_min: 15, energy_level: "baixa", recurring: "daily", category: "missao", steps: ["Colocar brinquedos na caixa", "Vestir pijama", "História ou som calmo"] },
  ],
  adolescente: [
    { title: "Rotina matinal sem correr", period: "manha", duration_min: 20, energy_level: "baixa", recurring: "daily", category: "rotina", steps: ["Beber 1 copo de água", "Higiene pessoal", "Conferir mochila e carregador"] },
    { title: "Bloco de estudo focado (15 min)", period: "tarde", duration_min: 15, energy_level: "media", recurring: "weekdays", category: "estudo", steps: ["Escolher 1 matéria só", "Colocar celular longe", "Usar som marrom no timer"] },
    { title: "Desconectar telas 30 min antes de dormir", period: "noite", duration_min: 30, energy_level: "baixa", recurring: "daily", category: "autocuidado", steps: ["Colocar celular para carregar longe da cama", "Reduzir luzes"] },
  ],
  adulto: [
    { title: "Beber água + checar medicação / energia", period: "manha", duration_min: 10, energy_level: "baixa", recurring: "daily", category: "autocuidado", steps: ["Beber 1 copo grande de água", "Registrar medicação se usar"] },
    { title: "Escolher a 1 prioridade do dia", period: "manha", duration_min: 25, energy_level: "media", recurring: "weekdays", category: "trabalho", steps: ["Definir a tarefa mais importante", "Trabalhar nela por 20 min sem abrir outras abas"] },
    { title: "Pausa sensorial + comer direito", period: "tarde", duration_min: 20, energy_level: "baixa", recurring: "daily", category: "autocuidado", steps: ["Sair da frente da tela", "Fazer refeição com calma"] },
    { title: "Descarregar mente para amanhã", period: "noite", duration_min: 10, energy_level: "baixa", recurring: "daily", category: "rotina", steps: ["Anotar o que ficou pendente sem culpa", "Separar roupa/chaves"] },
  ],
  idoso: [
    { title: "Tomar água e café da manhã com calma", period: "manha", duration_min: 20, energy_level: "baixa", recurring: "daily", category: "autocuidado", steps: ["Conferir horários de remédios", "Fazer refeição tranquila"] },
    { title: "Caminhada leve ou alongamento", period: "tarde", duration_min: 20, energy_level: "media", recurring: "daily", category: "autocuidado", steps: ["Alongar braços e pernas", "Beber água depois"] },
    { title: "Preparar descanso da noite", period: "noite", duration_min: 15, energy_level: "baixa", recurring: "daily", category: "rotina", steps: ["Conferir remédios da noite", "Ambiente calmo e confortável"] },
  ],
};

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function RotinaPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [energyToday, setEnergyToday] = useState("media");
  const [ageGroup, setAgeGroup] = useState("adulto");
  const [kidsMode, setKidsMode] = useState(false);
  const [superFocusTask, setSuperFocusTask] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [breakingId, setBreakingId] = useState(null);
  const [toast, setToast] = useState("");
  const [reminders, setReminders] = useState([]);
  const [form, setForm] = useState({
    title: "",
    period: "manha",
    scheduled_time: "",
    duration_min: 20,
    energy_level: "media",
    recurring: "daily",
    category: "rotina",
  });

  const today = todayKey();

  useEffect(() => {
    const prefs = loadUserModePrefsSync();
    if (prefs?.age_group) {
      setAgeGroup(prefs.age_group);
      if (prefs.age_group === "crianca") setKidsMode(true);
    }
    loadTasks();
    setReminders(loadSavedReminders());
  }, []);

  async function toggleReminderForTask(task) {
    const rid = `task_${task.id}`;
    const exists = reminders.some((r) => r.id === rid);
    if (exists) {
      await removeGentleReminder(rid);
      setReminders(loadSavedReminders());
      showToast("🔕 Lembrete suave desativado.");
      return;
    }
    const defaultHour = task.period === "manha" ? "08:30" : task.period === "tarde" ? "14:00" : "20:00";
    const timeHHMM = task.scheduled_time || defaultHour;
    const res = await scheduleGentleReminder({
      id: rid,
      title: `🦕 Hora calma: ${task.title}`,
      body: "Sem pressa! Um micro-passo já conta para o seu Dino.",
      timeHHMM,
    });
    setReminders(loadSavedReminders());
    showToast(
      res.granted
        ? `🔔 Lembrete suave ativado para ${timeHHMM}!`
        : `🔔 Salvo para ${timeHHMM} (ative notificações no navegador/celular).`
    );
  }

  async function loadTasks() {
    setLoading(true);
    try {
      const r = await fetch("/api/tdah/tasks");
      const d = await r.json();
      setTasks(d.tasks || []);
    } catch {}
    setLoading(false);
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  async function addTask(e) {
    e?.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const r = await fetch("/api/tdah/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (r.ok && d.task) {
        setTasks((prev) => [...prev, d.task]);
        setForm({ title: "", period: form.period, scheduled_time: "", duration_min: 20, energy_level: "media", recurring: "daily", category: kidsMode ? "missao" : "rotina" });
        setShowAdd(false);
        showToast("✅ Tarefa adicionada à sua rotina!");
      }
    } catch {}
    setSaving(false);
  }

  async function applyStarterPack() {
    setSaving(true);
    const pack = STARTER_PACKS[ageGroup] || STARTER_PACKS.adulto;
    try {
      const r = await fetch("/api/tdah/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: pack }),
      });
      const d = await r.json();
      if (r.ok && d.tasks) {
        setTasks((prev) => [...prev, ...d.tasks]);
        showToast("✨ Rotina modelo carregada! Edite como quiser.");
      }
    } catch {}
    setSaving(false);
  }

  async function toggleDone(task) {
    const wasDone = (task.done_dates || []).includes(today);
    const nextDoneDates = wasDone
      ? (task.done_dates || []).filter((d) => d !== today)
      : [...(task.done_dates || []), today];

    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done_dates: nextDoneDates } : t)));
    if (superFocusTask?.id === task.id) {
      setSuperFocusTask((prev) => (prev ? { ...prev, done_dates: nextDoneDates } : null));
    }

    if (!wasDone) {
      earnDinoLeaves(10, `Tarefa concluída: ${task.title}`, "ritmo");
      showToast(kidsMode ? "⭐ +1 Estrela e +10 🌿 pro Dino! Mandou super bem!" : "✨ Feito! +10 🌿 e +Ritmo para seu Dino.");
    }

    await fetch("/api/tdah/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, toggle_date: today }),
    }).catch(() => {});
  }

  async function toggleStep(task, stepId) {
    const nextSteps = (task.steps || []).map((s) => (s.id === stepId ? { ...s, done: !s.done } : s));
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, steps: nextSteps } : t)));
    if (superFocusTask?.id === task.id) {
      setSuperFocusTask((prev) => (prev ? { ...prev, steps: nextSteps } : null));
    }
    await fetch("/api/tdah/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, toggle_step_id: stepId }),
    }).catch(() => {});
  }

  async function breakdownWithAI(task) {
    setBreakingId(task.id);
    try {
      const r = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "breakdown", text: task.title, spiciness: energyToday === "baixa" ? 5 : 3, ageGroup }),
      });
      const d = await r.json();
      if (r.ok && d.result?.steps?.length) {
        const steps = d.result.steps.map((s, idx) => ({
          id: `ai_${Date.now()}_${idx}`,
          text: `${s.text}${s.minutes ? ` (~${s.minutes} min)` : ""}`,
          done: false,
        }));
        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, steps } : t)));
        await fetch("/api/tdah/tasks", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: task.id, steps }),
        });
        showToast("🪄 Micro-passos criados com IA Llama 3.3!");
      }
    } catch {}
    setBreakingId(null);
  }

  async function removeTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tdah/tasks?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
  }

  const completedTodayCount = useMemo(
    () => tasks.filter((t) => (t.done_dates || []).includes(today)).length,
    [tasks, today]
  );

  const visibleTasks = useMemo(() => {
    if (energyToday === "baixa") {
      // Keep low-energy first, soften high-energy tasks visually instead of hiding them destructively
      return [...tasks].sort((a, b) => {
        const rank = { baixa: 0, media: 1, alta: 2 };
        return (rank[a.energy_level] ?? 1) - (rank[b.energy_level] ?? 1);
      });
    }
    return tasks;
  }, [tasks, energyToday]);

  const progressPct = tasks.length ? Math.round((completedTodayCount / tasks.length) * 100) : 0;

  return (
    <AppShell>
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "32px 22px 68px" }}>
        {toast && (
          <div style={{ position: "fixed", top: "18px", right: "18px", zIndex: 900, background: "#1B2D5B", color: "white", padding: "12px 18px", borderRadius: "12px", fontWeight: "700", fontSize: "13.5px", boxShadow: "0 10px 30px rgba(0,0,0,0.22)" }}>
            {toast}
          </div>
        )}

        <PageIntro
          badge={kidsMode ? "⭐ Missões Infantis · Sem Pressão" : "🗓️ Rotina Visual · TDAH & TEA"}
          badgeBg={kidsMode ? "#fef3c7" : "#fff5f2"}
          badgeColor={kidsMode ? "#92400e" : "#C76B4A"}
          title={kidsMode ? "Missões do Dia" : "Rotina Visual & Energia"}
          subtitle={
            kidsMode
              ? "Complete cada missão no seu ritmo para ganhar estrelas e alimentar o seu Dino!"
              : "Escolha sua bateria de energia hoje, ative lembretes suaves e conclua 1 passo por vez — zero culpa."
          }
          steps={[
            "Escolha abaixo como está sua bateria hoje (em dias difíceis, tarefas leves ficam em destaque).",
            "Toque em + Nova tarefa ou carregue uma rotina sugerida — você pode ativar 🔔 Lembrete suave em qualquer item.",
            "Se travar em alguma tarefa, clique em 🪄 Passos IA ou 🎯 Focar para ver só 1 tarefa na tela!",
          ]}
          rightAction={
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setKidsMode((k) => !k)}
                style={{
                  background: kidsMode ? "#fef3c7" : "white",
                  color: kidsMode ? "#92400e" : "#1B2D5B",
                  border: `1.5px solid ${kidsMode ? "#f59e0b" : "#cbd5e1"}`,
                  borderRadius: "12px",
                  padding: "9px 14px",
                  fontWeight: "800",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {kidsMode ? "⭐ Modo Infantil ON" : "👶 Modo Infantil"}
              </button>
              <button
                type="button"
                onClick={() => setShowAdd((s) => !s)}
                style={{ background: "#C76B4A", color: "white", border: "none", borderRadius: "12px", padding: "10px 18px", fontWeight: "800", fontSize: "14px", cursor: "pointer" }}
              >
                + Nova tarefa
              </button>
            </div>
          }
        />

        {/* Barra de Energia ("Colheres") + Progresso do Dia */}
        <div style={{ background: "white", borderRadius: "18px", border: "1px solid #e5e7eb", padding: "18px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(27,45,91,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
            <div>
              <div style={{ fontWeight: "800", fontSize: "14px", color: "#1B2D5B" }}>Como está sua bateria hoje?</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>Em dias difíceis, priorize apenas as tarefas leves — o resto pode esperar.</div>
            </div>
            <div style={{ background: kidsMode ? "#fef3c7" : "#f0fdf4", color: kidsMode ? "#92400e" : "#166534", padding: "6px 14px", borderRadius: "999px", fontWeight: "800", fontSize: "13px" }}>
              {kidsMode ? `⭐ ${completedTodayCount} estrela${completedTodayCount !== 1 ? "s" : ""} hoje` : `✅ ${completedTodayCount}/${tasks.length} concluídas (${progressPct}%)`}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "10px", marginBottom: "14px" }}>
            {ENERGY_MODES.map((m) => {
              const active = energyToday === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setEnergyToday(m.id)}
                  style={{
                    textAlign: "left",
                    padding: "11px 14px",
                    borderRadius: "12px",
                    cursor: "pointer",
                    border: `2px solid ${active ? m.color : "#e5e7eb"}`,
                    background: active ? m.bg : "#fafafa",
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{ fontWeight: "800", fontSize: "13px", color: "#1B2D5B" }}>
                    {m.icon} {m.label}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#6b7280", marginTop: "2px" }}>{m.desc}</div>
                </button>
              );
            })}
          </div>

          {/* Barra visual de progresso */}
          <div style={{ height: "10px", background: "#f3f4f6", borderRadius: "999px", overflow: "hidden" }}>
            <div style={{ width: `${progressPct}%`, height: "100%", background: kidsMode ? "#f59e0b" : "#0d9488", borderRadius: "999px", transition: "width 0.4s ease" }} />
          </div>
        </div>

        {/* Atalhos rápidos */}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
          <Link href="/assistente" style={{ background: "#1B2D5B", color: "white", textDecoration: "none", padding: "10px 16px", borderRadius: "10px", fontSize: "13px", fontWeight: "700" }}>
            🎙️ Despejo Mental com Voz (IA)
          </Link>
          <Link href="/foco" style={{ background: "white", color: "#1B2D5B", border: "1px solid #d1d5db", textDecoration: "none", padding: "10px 16px", borderRadius: "10px", fontSize: "13px", fontWeight: "700" }}>
            🎧 Timer Visual + Ruído Marrom
          </Link>
          {tasks.some((t) => !(t.done_dates || []).includes(today)) && (
            <button
              onClick={() => setSuperFocusTask(visibleTasks.find((t) => !(t.done_dates || []).includes(today)) || tasks[0])}
              style={{ background: "#0d9488", color: "white", border: "none", padding: "10px 16px", borderRadius: "10px", fontSize: "13px", fontWeight: "700", cursor: "pointer" }}
            >
              🎯 Modo Super Foco (1 tarefa por vez)
            </button>
          )}
        </div>

        {/* Formulário de Nova Tarefa */}
        {showAdd && (
          <form onSubmit={addTask} style={{ background: "white", borderRadius: "16px", border: "2px solid #C76B4A", padding: "20px", marginBottom: "22px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: "16px", fontWeight: "800", color: "#1B2D5B" }}>Adicionar à rotina</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>O que você quer fazer? *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Responder mensagens, estudar 15 min, escovar dentes..."
                  style={{ width: "100%", padding: "11px 13px", borderRadius: "10px", border: "1px solid #d1d5db", fontSize: "14px", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Período</label>
                <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", fontSize: "14px" }}>
                  {PERIODS.map((p) => (
                    <option key={p.id} value={p.id}>{p.icon} {p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Horário (opcional)</label>
                <input type="time" value={form.scheduled_time} onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Duração (min)</label>
                <input type="number" min={5} max={180} value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: Number(e.target.value) })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Energia exigida</label>
                <select value={form.energy_level} onChange={(e) => setForm({ ...form, energy_level: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", fontSize: "14px" }}>
                  <option value="baixa">🪫 Leve (faço até cansado)</option>
                  <option value="media">🔋 Média</option>
                  <option value="alta">⚡ Alta (exige bastante foco)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "4px" }}>Repetição (grátis!)</label>
                <select value={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", fontSize: "14px" }}>
                  <option value="daily">🔁 Todo dia</option>
                  <option value="weekdays">📅 Segunda a Sexta</option>
                  <option value="weekly">🗓️ Toda semana</option>
                  <option value="none">1️⃣ Apenas hoje</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
              <button type="submit" disabled={saving} style={{ background: "#C76B4A", color: "white", border: "none", borderRadius: "10px", padding: "11px 22px", fontWeight: "800", cursor: "pointer" }}>
                {saving ? "Salvando..." : "Salvar tarefa"}
              </button>
              <button type="button" onClick={() => setShowAdd(false)} style={{ background: "#f3f4f6", color: "#374151", border: "none", borderRadius: "10px", padding: "11px 18px", fontWeight: "700", cursor: "pointer" }}>
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* Estado vazio com pack inicial por faixa etária */}
        {!loading && tasks.length === 0 ? (
          <div style={{ background: "white", borderRadius: "20px", border: "1px solid #e5e7eb", padding: "42px 24px", textAlign: "center" }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🌱</div>
            <h2 style={{ color: "#1B2D5B", fontSize: "20px", fontWeight: "900", margin: "0 0 8px" }}>Comece com leveza — sem tela em branco</h2>
            <p style={{ color: "#6b7280", fontSize: "14px", maxWidth: "480px", margin: "0 auto 22px", lineHeight: 1.6 }}>
              Você pode carregar uma rotina pronta para sua faixa etária ({ageGroup}) com 1 toque, ou falar o que está na sua cabeça no Assistente IA.
            </p>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={applyStarterPack} disabled={saving} style={{ background: "#C76B4A", color: "white", border: "none", borderRadius: "12px", padding: "12px 22px", fontWeight: "800", fontSize: "14px", cursor: "pointer" }}>
                ✨ Carregar rotina sugerida
              </button>
              <button onClick={() => setShowAdd(true)} style={{ background: "#1B2D5B", color: "white", border: "none", borderRadius: "12px", padding: "12px 22px", fontWeight: "800", fontSize: "14px", cursor: "pointer" }}>
                + Criar minha primeira tarefa
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {PERIODS.map((period) => {
              const pTasks = visibleTasks.filter((t) => (t.period || "manha") === period.id);
              if (!pTasks.length) return null;
              return (
                <section key={period.id}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "10px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: "900", color: "#1B2D5B" }}>
                      {period.icon} {period.label}
                    </h2>
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>· {period.hint}</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {pTasks.map((task) => {
                      const isDone = (task.done_dates || []).includes(today);
                      const dimmed = energyToday === "baixa" && task.energy_level === "alta" && !isDone;
                      return (
                        <div
                          key={task.id}
                          style={{
                            background: isDone ? "#f0fdf4" : "white",
                            borderRadius: "16px",
                            border: `1.5px solid ${isDone ? "#86efac" : dimmed ? "#e5e7eb" : "#d8dee9"}`,
                            padding: "16px",
                            opacity: dimmed ? 0.62 : 1,
                            transition: "all 0.2s",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                            <button
                              onClick={() => toggleDone(task)}
                              aria-label={isDone ? "Desmarcar tarefa" : "Concluir tarefa"}
                              style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "10px",
                                border: `2px solid ${isDone ? "#16a34a" : "#1B2D5B"}`,
                                background: isDone ? "#16a34a" : "white",
                                color: "white",
                                fontSize: "18px",
                                fontWeight: "900",
                                cursor: "pointer",
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {isDone ? (kidsMode ? "⭐" : "✓") : ""}
                            </button>

                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: "800", fontSize: "15.5px", color: isDone ? "#166534" : "#1B2D5B", textDecoration: isDone ? "line-through" : "none" }}>
                                {task.title}
                              </div>
                              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "6px", fontSize: "11.5px", color: "#6b7280" }}>
                                {task.scheduled_time && <span>⏰ {task.scheduled_time}</span>}
                                <span>⏱️ {task.duration_min} min</span>
                                <span>{task.energy_level === "baixa" ? "🪫 Leve" : task.energy_level === "alta" ? "⚡ Alta energia" : "🔋 Média"}</span>
                                <span>🔁 {RECURRING_LABELS[task.recurring] || "Só hoje"}</span>
                                {dimmed && <span style={{ color: "#0d9488", fontWeight: "700" }}>· Opcional hoje (dia difícil)</span>}
                              </div>

                              {/* Micro-passos */}
                              {task.steps?.length > 0 && (
                                <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                                  {task.steps.map((step) => (
                                    <button
                                      key={step.id}
                                      onClick={() => toggleStep(task, step.id)}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        textAlign: "left",
                                        background: step.done ? "#ecfdf5" : "#f8fafc",
                                        border: "1px solid #e2e8f0",
                                        borderRadius: "8px",
                                        padding: "7px 10px",
                                        cursor: "pointer",
                                        fontSize: "13px",
                                        color: step.done ? "#166534" : "#334155",
                                        textDecoration: step.done ? "line-through" : "none",
                                      }}
                                    >
                                      <span>{step.done ? "✅" : "⬜"}</span>
                                      <span>{step.text}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "6px", flexShrink: 0 }}>
                              <button
                                type="button"
                                onClick={() => setSuperFocusTask(task)}
                                style={{ background: "#eef4ff", color: "#1B2D5B", border: "none", borderRadius: "8px", padding: "6px 10px", fontSize: "11.5px", fontWeight: "700", cursor: "pointer" }}
                              >
                                🎯 Focar
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleReminderForTask(task)}
                                style={{
                                  background: reminders.some((r) => r.id === `task_${task.id}`) ? "#ecfdf5" : "#f8fafc",
                                  color: reminders.some((r) => r.id === `task_${task.id}`) ? "#0f766e" : "#475569",
                                  border: `1px solid ${reminders.some((r) => r.id === `task_${task.id}`) ? "#86efac" : "#e2e8f0"}`,
                                  borderRadius: "8px",
                                  padding: "6px 10px",
                                  fontSize: "11.5px",
                                  fontWeight: "700",
                                  cursor: "pointer",
                                }}
                              >
                                {reminders.some((r) => r.id === `task_${task.id}`) ? "🔔 Lembrando" : "🔔 Lembrar"}
                              </button>
                              <button
                                type="button"
                                onClick={() => breakdownWithAI(task)}
                                disabled={breakingId === task.id}
                                style={{ background: "#fff5f2", color: "#C76B4A", border: "1px solid #f5d0c5", borderRadius: "8px", padding: "6px 10px", fontSize: "11.5px", fontWeight: "700", cursor: "pointer" }}
                              >
                                {breakingId === task.id ? "⏳ IA..." : "🪄 Passos IA"}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTask(task.id)}
                                aria-label="Remover tarefa"
                                style={{ background: "transparent", color: "#9ca3af", border: "none", fontSize: "11px", cursor: "pointer", padding: "4px" }}
                              >
                                🗑️ Remover
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Modal Modo Super Foco (1 tarefa por vez — zero distração) */}
        {superFocusTask && (
          <div style={{ position: "fixed", inset: 0, zIndex: 1100, background: "rgba(27,45,91,0.92)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div style={{ background: "#FFFAF6", borderRadius: "24px", padding: "30px 24px", maxWidth: "520px", width: "100%", textAlign: "center", boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>
              <div style={{ fontSize: "12px", fontWeight: "800", letterSpacing: "0.08em", textTransform: "uppercase", color: "#0d9488", marginBottom: "8px" }}>
                🎯 MODO SUPER FOCO — SÓ ESTA AGORA
              </div>
              <h2 style={{ fontSize: "24px", fontWeight: "900", color: "#1B2D5B", margin: "0 0 8px" }}>{superFocusTask.title}</h2>
              <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 20px" }}>
                Estimativa calma: ~{superFocusTask.duration_min} minutos. Esqueça todas as outras tarefas agora.
              </p>

              {superFocusTask.steps?.length > 0 && (
                <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "8px", marginBottom: "22px" }}>
                  {superFocusTask.steps.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => toggleStep(superFocusTask, s.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1.5px solid #d1d5db",
                        background: s.done ? "#ecfdf5" : "white",
                        fontSize: "14px",
                        fontWeight: "600",
                        color: s.done ? "#166534" : "#1B2D5B",
                        textDecoration: s.done ? "line-through" : "none",
                        cursor: "pointer",
                      }}
                    >
                      <span>{s.done ? "✅" : "⬜"}</span>
                      <span>{s.text}</span>
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                <button
                  onClick={() => {
                    toggleDone(superFocusTask);
                    setSuperFocusTask(null);
                  }}
                  style={{ background: "#16a34a", color: "white", border: "none", borderRadius: "12px", padding: "14px 22px", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}
                >
                  ✅ Concluí!
                </button>
                <Link
                  href={`/foco?task=${encodeURIComponent(superFocusTask.title)}&min=${superFocusTask.duration_min || 15}`}
                  style={{ background: "#C76B4A", color: "white", textDecoration: "none", borderRadius: "12px", padding: "14px 20px", fontWeight: "800", fontSize: "15px" }}
                >
                  🎧 Abrir no Timer
                </Link>
                <button
                  onClick={() => setSuperFocusTask(null)}
                  style={{ background: "#e5e7eb", color: "#374151", border: "none", borderRadius: "12px", padding: "14px 18px", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}
                >
                  Sair
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
