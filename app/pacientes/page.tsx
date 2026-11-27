"use client";
import { useState, useEffect } from "react";
import AppShell from "../components/AppShell";

type Patient = {
  id: number;
  nome: string;
  data_nascimento?: string;
  diagnostico?: string;
  responsavel?: string;
  escola?: string;
  medicamentos?: string;
  objetivos_terapeuticos?: string;
  observacoes?: string;
  created_at?: string;
};

const emptyForm = {
  nome: "",
  data_nascimento: "",
  diagnostico: "",
  responsavel: "",
  escola: "",
  medicamentos: "",
  objetivos_terapeuticos: "",
  observacoes: "",
};

const S = {
  container: { maxWidth: "920px", margin: "0 auto", padding: "28px 20px" },
  card: {
    background: "white",
    borderRadius: "16px",
    border: "1px solid #e2e8f0",
    padding: "22px",
    marginBottom: "16px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  title: { margin: "0 0 4px", fontSize: "26px", fontWeight: "900", color: "#1B2D5B" },
  btn: {
    border: "none",
    borderRadius: "10px",
    padding: "10px 18px",
    fontWeight: "700",
    cursor: "pointer",
    fontSize: "14px",
  },
  inp: {
    width: "100%",
    border: "1px solid #d4dde5",
    borderRadius: "10px",
    padding: "10px 14px",
    fontSize: "14px",
    fontFamily: "inherit",
    boxSizing: "border-box" as const,
  },
  lbl: {
    display: "block",
    fontSize: "12px",
    fontWeight: "700",
    color: "#4b5563",
    marginBottom: "6px",
    marginTop: "12px",
  },
};

export default function PacientesPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [sessionForm, setSessionForm] = useState({
    evolucao_observada: "",
    notas: "",
    objetivos_sessao: "",
    duracao_minutos: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [view, setView] = useState<"list" | "form" | "prontuario">("list");
  const [insight, setInsight] = useState("");
  const [insightProvider, setInsightProvider] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState("");

  const load = async () => {
    try {
      const r = await fetch("/api/patients");
      const d = await r.json();
      setPatients(d.patients || []);
    } catch {
      setErrorMsg("Não foi possível carregar os pacientes.");
    }
  };

  const loadSessions = async (pid: number) => {
    try {
      const [sRes, aRes] = await Promise.all([
        fetch(`/api/sessions?patient_id=${pid}`),
        fetch(`/api/activity-results?patient_id=${pid}`),
      ]);
      const sd = await sRes.json().catch(() => ({}));
      const ad = await aRes.json().catch(() => ({}));
      setSessions(sd.sessions || []);
      setActivities(ad.results || []);
    } catch {
      setSessions([]);
      setActivities([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const method = editing ? "PUT" : "POST";
      const body = editing ? { ...form, id: editing.id } : form;
      const res = await fetch("/api/patients", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Não foi possível salvar o paciente. Verifique os campos ou seu plano.");
        setLoading(false);
        return;
      }
      setForm(emptyForm);
      setEditing(null);
      setView("list");
      await load();
    } catch {
      setErrorMsg("Erro de conexão ao salvar paciente.");
    }
    setLoading(false);
  };

  const del = async (id: number) => {
    if (!confirm("Excluir paciente e todo seu histórico?")) return;
    setErrorMsg("");
    try {
      const res = await fetch(`/api/patients?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || "Erro ao excluir paciente.");
      }
      await load();
    } catch {
      setErrorMsg("Erro de conexão ao excluir.");
    }
  };

  const openProntuario = async (p: Patient) => {
    setSelected(p);
    setInsight("");
    setInsightError("");
    setErrorMsg("");
    await loadSessions(p.id);
    setView("prontuario");
  };

  const saveSession = async () => {
    if (!selected) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: selected.id,
          ...sessionForm,
          duracao_minutos: sessionForm.duracao_minutos ? Number(sessionForm.duracao_minutos) : null,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || "Erro ao salvar sessão.");
      } else {
        setSessionForm({ evolucao_observada: "", notas: "", objetivos_sessao: "", duracao_minutos: "" });
        await loadSessions(selected.id);
      }
    } catch {
      setErrorMsg("Erro de conexão ao registrar sessão.");
    }
    setLoading(false);
  };

  const baixarPdf = async (patient: Patient) => {
    setPdfLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/report?patient_id=${patient.id}`);
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || "Não foi possível gerar o PDF agora.");
        setPdfLoading(false);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `prontuario-${patient.nome.toLowerCase().replace(/\s+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMsg("Erro ao baixar relatório PDF.");
    }
    setPdfLoading(false);
  };

  const gerarInsight = async () => {
    if (!selected) return;
    setInsightLoading(true);
    setInsightError("");
    setInsight("");
    try {
      const r = await fetch(`/api/insights?patient_id=${selected.id}`);
      const d = await r.json();
      if (d.insight) {
        setInsight(d.insight);
        setInsightProvider(d.provider || "");
      } else {
        setInsightError(d.error || "Erro ao gerar análise.");
      }
    } catch {
      setInsightError("Erro de conexão.");
    }
    setInsightLoading(false);
  };

  if (view === "form") {
    return (
      <AppShell>
        <div style={S.container}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
            <button
              onClick={() => {
                setView("list");
                setEditing(null);
                setForm(emptyForm);
                setErrorMsg("");
              }}
              style={{ ...S.btn, background: "#f3f4f6", color: "#374151" }}
            >
              ← Voltar
            </button>
            <h1 style={S.title}>{editing ? "Editar Paciente" : "Novo Paciente"}</h1>
          </div>

          {errorMsg && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", fontSize: "14px", fontWeight: "600" }}>
              ⚠️ {errorMsg}
            </div>
          )}

          <div style={S.card}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>Nome completo *</label>
                <input style={S.inp} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome do paciente" />
              </div>
              <div>
                <label style={S.lbl}>Data de nascimento</label>
                <input type="date" style={S.inp} value={form.data_nascimento} onChange={(e) => setForm({ ...form, data_nascimento: e.target.value })} />
              </div>
              <div>
                <label style={S.lbl}>Diagnóstico / Perfil</label>
                <input style={S.inp} value={form.diagnostico} onChange={(e) => setForm({ ...form, diagnostico: e.target.value })} placeholder="Ex: TEA, TDAH, AuDHD, Apraxia..." />
              </div>
              <div>
                <label style={S.lbl}>Responsável</label>
                <input style={S.inp} value={form.responsavel} onChange={(e) => setForm({ ...form, responsavel: e.target.value })} placeholder="Nome do responsável" />
              </div>
              <div>
                <label style={S.lbl}>Escola / Instituição</label>
                <input style={S.inp} value={form.escola} onChange={(e) => setForm({ ...form, escola: e.target.value })} placeholder="Nome da escola" />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>Medicamentos</label>
                <input style={S.inp} value={form.medicamentos} onChange={(e) => setForm({ ...form, medicamentos: e.target.value })} placeholder="Medicamentos em uso" />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>Objetivos terapêuticos</label>
                <textarea style={{ ...S.inp, height: "80px", resize: "vertical" }} value={form.objetivos_terapeuticos} onChange={(e) => setForm({ ...form, objetivos_terapeuticos: e.target.value })} placeholder="Descreva os objetivos..." />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>Observações</label>
                <textarea style={{ ...S.inp, height: "80px", resize: "vertical" }} value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} placeholder="Observações gerais..." />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
              <button onClick={save} disabled={loading || !form.nome.trim()} style={{ ...S.btn, background: "#C76B4A", color: "white", opacity: loading || !form.nome.trim() ? 0.5 : 1 }}>
                {loading ? "Salvando..." : "Salvar Paciente"}
              </button>
              <button
                onClick={() => {
                  setView("list");
                  setEditing(null);
                  setForm(emptyForm);
                  setErrorMsg("");
                }}
                style={{ ...S.btn, background: "#f3f4f6", color: "#374151" }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (view === "prontuario" && selected) {
    return (
      <AppShell>
        <div style={S.container}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
            <button onClick={() => setView("list")} style={{ ...S.btn, background: "#f3f4f6", color: "#374151" }}>
              ← Pacientes
            </button>
            <h1 style={{ ...S.title, fontSize: "22px" }}>{selected.nome}</h1>
            <div style={{ marginLeft: "auto", display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <a href={`/app?patient=${selected.id}`} style={{ ...S.btn, background: "#C76B4A", color: "white", textDecoration: "none", display: "inline-block" }}>
                🗣️ Prancha
              </a>
              <a href={`/atividades?patient=${selected.id}`} style={{ ...S.btn, background: "#0d9488", color: "white", textDecoration: "none", display: "inline-block" }}>
                🎯 Atividades
              </a>
              <a href="/diario" style={{ ...S.btn, background: "#f3f4f6", color: "#1B2D5B", textDecoration: "none", display: "inline-block" }}>
                📓 Diário ABA
              </a>
              <button onClick={() => baixarPdf(selected)} disabled={pdfLoading} style={{ ...S.btn, background: "#2563eb", color: "white", opacity: pdfLoading ? 0.6 : 1 }}>
                {pdfLoading ? "Gerando..." : "📄 PDF"}
              </button>
              <a href={`/api/export?patient_id=${selected.id}&format=xlsx`} style={{ ...S.btn, background: "#16a34a", color: "white", textDecoration: "none", display: "inline-block" }}>
                📊 Excel
              </a>
              <a href={`/api/export?patient_id=${selected.id}&format=csv`} style={{ ...S.btn, background: "#f3f4f6", color: "#374151", textDecoration: "none", display: "inline-block" }}>
                CSV
              </a>
              <button
                onClick={() => {
                  setEditing(selected);
                  setForm({
                    nome: selected.nome,
                    data_nascimento: selected.data_nascimento || "",
                    diagnostico: selected.diagnostico || "",
                    responsavel: selected.responsavel || "",
                    escola: selected.escola || "",
                    medicamentos: selected.medicamentos || "",
                    objetivos_terapeuticos: selected.objetivos_terapeuticos || "",
                    observacoes: selected.observacoes || "",
                  });
                  setView("form");
                }}
                style={{ ...S.btn, background: "#f3f4f6", color: "#374151" }}
              >
                ✏️ Editar
              </button>
            </div>
          </div>

          {errorMsg && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", fontSize: "14px", fontWeight: "600" }}>
              ⚠️ {errorMsg}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "16px" }}>
            {([
              ["🩺 Diagnóstico", selected.diagnostico, "#eff6ff", "#1d4ed8"],
              ["👤 Responsável", selected.responsavel, "#f0fdf4", "#166534"],
              ["🏫 Escola", selected.escola, "#fefce8", "#854d0e"],
              ["💊 Medicamentos", selected.medicamentos, "#fff7ed", "#9a3412"],
            ] as [string, string | undefined, string, string][]).map(([k, v, bg, color]) =>
              v ? (
                <div key={k} style={{ background: bg, borderRadius: "12px", padding: "14px 16px", border: `1px solid ${color}22` }}>
                  <div style={{ fontSize: "11px", fontWeight: "700", color, marginBottom: "4px" }}>{k}</div>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>{v}</div>
                </div>
              ) : null
            )}
            {selected.objetivos_terapeuticos && (
              <div style={{ gridColumn: "1/-1", background: "#f0fdf4", borderRadius: "12px", padding: "14px 16px", border: "1px solid #bbf7d0" }}>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "#166534", marginBottom: "4px" }}>🎯 Objetivos terapêuticos</div>
                <div style={{ fontSize: "14px", color: "#1f2937" }}>{selected.objetivos_terapeuticos}</div>
              </div>
            )}
          </div>

          <div style={{ ...S.card, background: "linear-gradient(135deg,#eef4ff,#f8fafc)", border: "1px solid #bfdbfe" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <div style={{ fontSize: "16px", fontWeight: "800", color: "#1B2D5B" }}>✨ Análise clínica com IA (LGPD protegida)</div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px" }}>
                  Baseada em {sessions.length} sessões · Nome, escola e responsáveis são removidos antes da análise.
                </div>
              </div>
              <button onClick={gerarInsight} disabled={insightLoading} style={{ ...S.btn, background: "#1B2D5B", color: "white", opacity: insightLoading ? 0.6 : 1 }}>
                {insightLoading ? "Analisando..." : "✨ Gerar análise"}
              </button>
            </div>
            {insightLoading && (
              <div style={{ marginTop: "14px", padding: "14px", background: "rgba(255,255,255,0.8)", borderRadius: "10px", textAlign: "center", color: "#1B2D5B", fontSize: "14px" }}>
                Processando evolução clínica com privacidade...
              </div>
            )}
            {insightError && (
              <div style={{ marginTop: "14px", padding: "12px", background: "#fef2f2", borderRadius: "10px", color: "#dc2626", fontSize: "13px" }}>{insightError}</div>
            )}
            {insight && (
              <div style={{ marginTop: "14px", padding: "16px", background: "white", borderRadius: "12px", border: "1px solid #dbeafe", fontSize: "14px", color: "#1f2937", lineHeight: "1.7", whiteSpace: "pre-wrap" }}>
                {insight}
                {insightProvider && (
                  <div style={{ marginTop: "10px", fontSize: "11px", color: "#64748b" }}>
                    🔒 Motor: {insightProvider} · Dados pessoais pseudonimizados (LGPD)
                  </div>
                )}
              </div>
            )}
          </div>

          {activities.length > 0 && (
            <div style={S.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ fontSize: "15px", fontWeight: "800", color: "#1B2D5B" }}>🎯 Evolução em Atividades Terapêuticas ({activities.length})</div>
                <span style={{ fontSize: "12px", color: "#0d9488", fontWeight: "700" }}>
                  Média: {Math.round(activities.reduce((acc, a) => acc + (a.total > 0 ? (a.score / a.total) * 100 : 0), 0) / activities.length)}% de acerto
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {activities.slice(0, 8).map((a) => {
                  const pct = a.total > 0 ? Math.round((a.score / a.total) * 100) : 0;
                  return (
                    <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12.5px" }}>
                      <span style={{ width: "110px", fontWeight: "700", color: "#374151", textTransform: "capitalize" }}>{a.game_mode}</span>
                      <div style={{ flex: 1, height: "10px", background: "#f1f5f9", borderRadius: "999px", overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: pct >= 70 ? "#0d9488" : "#C76B4A", borderRadius: "999px" }} />
                      </div>
                      <span style={{ width: "75px", textAlign: "right", fontWeight: "700", color: "#1B2D5B" }}>
                        {a.score}/{a.total} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={S.card}>
            <div style={{ fontSize: "16px", fontWeight: "800", color: "#1B2D5B", marginBottom: "12px" }}>📋 Registrar sessão</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>Evolução observada *</label>
                <textarea style={{ ...S.inp, height: "80px", resize: "vertical" }} value={sessionForm.evolucao_observada} onChange={(e) => setSessionForm({ ...sessionForm, evolucao_observada: e.target.value })} placeholder="Como foi a sessão? O que o paciente fez?" />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>Objetivos da sessão</label>
                <input style={S.inp} value={sessionForm.objetivos_sessao} onChange={(e) => setSessionForm({ ...sessionForm, objetivos_sessao: e.target.value })} placeholder="O que foi trabalhado hoje?" />
              </div>
              <div>
                <label style={S.lbl}>Duração (min)</label>
                <input type="number" style={S.inp} value={sessionForm.duracao_minutos} onChange={(e) => setSessionForm({ ...sessionForm, duracao_minutos: e.target.value })} placeholder="45" />
              </div>
              <div>
                <label style={S.lbl}>Notas</label>
                <input style={S.inp} value={sessionForm.notas} onChange={(e) => setSessionForm({ ...sessionForm, notas: e.target.value })} placeholder="Observações" />
              </div>
            </div>
            <button onClick={saveSession} disabled={loading || !sessionForm.evolucao_observada.trim()} style={{ ...S.btn, background: "#C76B4A", color: "white", marginTop: "16px", opacity: loading || !sessionForm.evolucao_observada.trim() ? 0.5 : 1 }}>
              {loading ? "Salvando..." : "✅ Salvar sessão"}
            </button>
          </div>

          <div style={{ fontSize: "16px", fontWeight: "800", color: "#1B2D5B", marginBottom: "12px" }}>
            🕐 Histórico de sessões ({sessions.length})
          </div>
          {sessions.length === 0 ? (
            <div style={{ ...S.card, textAlign: "center", color: "#9ca3af", padding: "36px" }}>Nenhuma sessão registrada ainda.</div>
          ) : (
            sessions.map((s, i) => (
              <div key={s.id} style={{ ...S.card, borderLeft: "4px solid #C76B4A", paddingLeft: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "700", color: "#C76B4A" }}>Sessão #{sessions.length - i}</span>
                  <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                    {new Date(s.created_at).toLocaleDateString("pt-BR")}
                    {s.duracao_minutos ? ` · ${s.duracao_minutos} min` : ""}
                  </span>
                </div>
                {s.evolucao_observada && <p style={{ margin: "0 0 4px", fontSize: "14px", color: "#1f2937" }}>{s.evolucao_observada}</p>}
                {s.objetivos_sessao && <p style={{ margin: "0 0 4px", fontSize: "12px", color: "#2563eb" }}>Objetivo: {s.objetivos_sessao}</p>}
                {s.notas && <p style={{ margin: 0, fontSize: "12px", color: "#9ca3af" }}>Nota: {s.notas}</p>}
              </div>
            ))
          )}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={S.container}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={S.title}>👥 Pacientes & Prontuários</h1>
            <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#6b7280" }}>
              {patients.length} paciente{patients.length !== 1 ? "s" : ""} cadastrado{patients.length !== 1 ? "s" : ""} · Criptografia AES-256-GCM
            </p>
          </div>
          <button
            onClick={() => {
              setErrorMsg("");
              setView("form");
            }}
            style={{ ...S.btn, background: "#C76B4A", color: "white", fontSize: "15px", padding: "12px 22px" }}
          >
            + Novo Paciente
          </button>
        </div>

        {errorMsg && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", fontSize: "14px", fontWeight: "600" }}>
            ⚠️ {errorMsg}
          </div>
        )}

        {patients.length === 0 ? (
          <div style={{ ...S.card, textAlign: "center", padding: "56px 24px" }}>
            <div style={{ fontSize: "52px", marginBottom: "14px" }}>👤</div>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937", marginBottom: "8px" }}>Nenhum paciente cadastrado</div>
            <p style={{ color: "#6b7280", marginBottom: "22px" }}>Cadastre o primeiro paciente para registrar sessões, gerar PDFs e acompanhar evoluções com IA.</p>
            <button onClick={() => setView("form")} style={{ ...S.btn, background: "#C76B4A", color: "white", fontSize: "15px", padding: "12px 26px" }}>
              Cadastrar primeiro paciente
            </button>
          </div>
        ) : (
          patients.map((p) => (
            <div
              key={p.id}
              onClick={() => openProntuario(p)}
              style={{ ...S.card, display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", flexWrap: "wrap" }}
            >
              <div style={{ width: "46px", height: "46px", borderRadius: "50%", background: "#C76B4A", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "900", fontSize: "19px", flexShrink: 0 }}>
                {p.nome.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: "180px" }}>
                <div style={{ fontWeight: "800", fontSize: "16px", color: "#1B2D5B" }}>{p.nome}</div>
                <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
                  {p.diagnostico || "Sem diagnóstico"}
                  {p.escola ? ` · ${p.escola}` : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }} onClick={(e) => e.stopPropagation()}>
                <button onClick={() => openProntuario(p)} style={{ ...S.btn, background: "#eff6ff", color: "#2563eb", padding: "8px 14px", fontSize: "13px" }}>
                  Ver prontuário
                </button>
                <button onClick={() => del(p.id)} style={{ ...S.btn, background: "#fef2f2", color: "#dc2626", padding: "8px 14px", fontSize: "13px" }}>
                  Excluir
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
