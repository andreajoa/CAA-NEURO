"use client";
import { useEffect, useState, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

const ADMIN_IDS = ["user_3DvegBUwXFlVIwWgjv34NrQI7bF"];

function LineChart({ data, color }: { data: any[]; color: string }) {
  if (!data?.length) return <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "13px", padding: "20px", textAlign: "center" }}>Sem dados ainda</div>;
  const max = Math.max(...data.map((d: any) => d.total), 1);
  const W = 600,
    H = 120,
    pad = 20;
  const pts = data.map((d: any, i: number) => ({
    x: pad + (i / Math.max(data.length - 1, 1)) * (W - pad * 2),
    y: H - pad - (d.total / max) * (H - pad * 2),
    v: d.total,
    dia: d.dia,
  }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${path} L${pts[pts.length - 1].x},${H - pad} L${pts[0].x},${H - pad} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "100px" }}>
      <defs>
        <linearGradient id={`g${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#g${color.replace("#", "")})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill={color}>
          <title>
            {p.dia}: {p.v}
          </title>
        </circle>
      ))}
    </svg>
  );
}

function Funnel({ total, paid, sessions }: { total: number; paid: number; sessions: number }) {
  const steps = [
    { label: "Cadastros", value: total, color: "#E8B4A8", pct: 100 },
    { label: "Usaram sessões", value: Math.min(sessions, total), color: "#60a5fa", pct: total > 0 ? Math.round((Math.min(sessions, total) / total) * 100) : 0 },
    { label: "Assinantes pagos", value: paid, color: "#f59e0b", pct: total > 0 ? Math.round((paid / total) * 100) : 0 },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {steps.map((s, i) => (
        <div key={i}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.65)" }}>{s.label}</span>
            <span style={{ fontSize: "12px", fontWeight: "700", color: s.color }}>
              {s.value} ({s.pct}%)
            </span>
          </div>
          <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "4px", height: "8px" }}>
            <div style={{ background: s.color, borderRadius: "4px", height: "8px", width: `${s.pct}%`, transition: "width 0.5s" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [fbFilter, setFbFilter] = useState("todos");
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [activeTab, setActiveTab] = useState("overview");
  const intervalRef = useRef<any>(null);

  const isAdmin = isLoaded && user && ADMIN_IDS.includes(user.id);

  async function loadData() {
    try {
      const [sRes, uRes, fRes] = await Promise.all([
        fetch("/api/admin-stats"),
        fetch("/api/admin/users"),
        fetch("/api/feedback"),
      ]);
      if (sRes.ok) setStats(await sRes.json());
      if (uRes.ok) setUsers((await uRes.json()).users || []);
      if (fRes.ok) setFeedbacks((await fRes.json()).feedbacks || []);
      setLastUpdate(new Date());
    } catch {}
    setLoading(false);
  }

  async function updateFeedbackStatus(id: number, status: string) {
    try {
      const res = await fetch("/api/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setFeedbacks((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
      }
    } catch {}
  }

  async function exportExcel() {
    const res = await fetch("/api/export?format=xlsx&admin=true");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `caa-neuro-relatorio-${new Date().toISOString().split("T")[0]}.xlsx`;
    a.click();
  }

  useEffect(() => {
    if (!isLoaded) return;
    if (!isAdmin) {
      router.push("/app");
      return;
    }
    loadData();
    intervalRef.current = setInterval(loadData, 30000);
    return () => clearInterval(intervalRef.current);
  }, [isLoaded, isAdmin]);

  if (!isLoaded || loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#1B2D5B" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ color: "#E8B4A8", fontSize: "20px", fontWeight: "900", marginBottom: "8px" }}>CAA Neuro</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>Carregando painel administrativo...</div>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const t = stats?.totals || {};
  const rt = stats?.runtime || {};
  const payingTotal = (t.familia || 0) + (t.pro || 0) + (t.clinica || 0) + (t.instituicao || 0);
  const filteredFeedbacks = feedbacks.filter((f) => fbFilter === "todos" || f.status === fbFilter);

  const tabStyle = (id: string) => ({
    padding: "11px 18px",
    border: "none",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "700",
    whiteSpace: "nowrap" as const,
    background: activeTab === id ? "rgba(232,180,168,0.18)" : "transparent",
    color: activeTab === id ? "#E8B4A8" : "rgba(255,255,255,0.5)",
    borderBottom: activeTab === id ? "2px solid #E8B4A8" : "2px solid transparent",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#1B2D5B", fontFamily: "system-ui", color: "white" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span style={{ color: "#E8B4A8", fontWeight: "900", fontSize: "22px" }}>CAA Neuro</span>
          <span style={{ background: "rgba(232,180,168,0.15)", border: "1px solid #E8B4A8", color: "#E8B4A8", padding: "3px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em" }}>
            ADMIN 2.0
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>Ao vivo · {lastUpdate.toLocaleTimeString("pt-BR")}</span>
          <button onClick={loadData} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "white", padding: "7px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>
            ↻ Atualizar
          </button>
          <a href="/planos" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#E8B4A8", padding: "7px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "700", textDecoration: "none" }}>
            ⭐ Testar Stripe
          </a>
          <a href="/app" style={{ background: "#C76B4A", color: "white", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: "700", textDecoration: "none" }}>
            ← App
          </a>
        </div>
      </div>

      {/* Runtime Health Bar */}
      <div style={{ background: "rgba(0,0,0,0.22)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "10px 24px", display: "flex", gap: "16px", flexWrap: "wrap", fontSize: "12px" }}>
        <span>
          🧪 Modo Beta Gratuito:{" "}
          <strong style={{ color: rt.free_beta ? "#34d399" : "#f59e0b" }}>{rt.free_beta ? "ATIVO (Tudo grátis)" : "DESATIVADO"}</strong>
        </span>
        <span>
          💳 UI de Cobrança Stripe:{" "}
          <strong style={{ color: rt.billing_visible ? "#34d399" : "#94a3b8" }}>{rt.billing_visible ? "VISÍVEL" : "OCULTA (Pronta)"}</strong>
        </span>
        <span>
          🦙 IA Nuvem:{" "}
          <strong style={{ color: rt.ai_gateway?.providers?.length ? "#34d399" : "#fb7185" }}>
            {rt.ai_gateway?.primary?.id || "fallback"} ({rt.ai_gateway?.primary?.model || "local"})
          </strong>
        </span>
      </div>

      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", overflowX: "auto" }}>
        {[
          ["overview", "📊 Visão geral"],
          ["feedbacks", `💬 Feedbacks (${t.feedbacks_novos || 0})`],
          ["usuarios", "👥 Usuários"],
          ["sessoes", "📋 Sessões"],
          ["receita", "💰 Receita"],
          ["exportar", "📤 Exportar"],
        ].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} style={tabStyle(id)}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "28px 20px" }}>
        {activeTab === "overview" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "14px", marginBottom: "28px" }}>
              {[
                ["Usuários totais", t.users, "#E8B4A8", "👥"],
                ["Novos (7 dias)", t.new_users_week, "#60a5fa", "📈"],
                ["Feedbacks novos", t.feedbacks_novos || 0, "#34d399", "💬"],
                ["Feedbacks total", t.feedbacks_total || 0, "#a7f3d0", "📥"],
                ["Pacientes criados", t.patients, "#a78bfa", "🧑‍⚕️"],
                ["Sessões", t.sessions, "#34d399", "📋"],
                ["MRR", `R$${t.mrr || 0}`, "#f59e0b", "💰"],
                ["Conversão", `${t.conversion_rate || 0}%`, "#fb7185", "🎯"],
              ].map(([label, value, color, icon]) => (
                <div key={label as string} style={{ background: "rgba(255,255,255,0.04)", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.08)", padding: "18px" }}>
                  <div style={{ fontSize: "20px", marginBottom: "6px" }}>{icon}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", fontWeight: "600", marginBottom: "4px", textTransform: "uppercase" }}>{label}</div>
                  <div style={{ fontSize: "26px", fontWeight: "900", color: color as string }}>{value ?? "—"}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%, 270px),1fr))", gap: "20px", marginBottom: "24px" }}>
              <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.08)", padding: "22px" }}>
                <h3 style={{ fontSize: "13px", fontWeight: "700", color: "rgba(255,255,255,0.65)", margin: "0 0 14px", textTransform: "uppercase" }}>📈 Crescimento de usuários (30 dias)</h3>
                <LineChart data={stats?.usersPerDay || []} color="#E8B4A8" />
              </div>
              <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.08)", padding: "22px" }}>
                <h3 style={{ fontSize: "13px", fontWeight: "700", color: "rgba(255,255,255,0.65)", margin: "0 0 14px", textTransform: "uppercase" }}>📋 Sessões por dia (30 dias)</h3>
                <LineChart data={stats?.sessionsPerDay || []} color="#60a5fa" />
              </div>
            </div>

            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.08)", padding: "22px" }}>
              <h3 style={{ fontSize: "13px", fontWeight: "700", color: "rgba(255,255,255,0.65)", margin: "0 0 18px", textTransform: "uppercase" }}>🔽 Funil de adoção</h3>
              <Funnel total={t.users || 0} paid={payingTotal} sessions={t.sessions || 0} />
            </div>
          </>
        )}

        {activeTab === "feedbacks" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 4px" }}>💬 Feedbacks de Validação ({filteredFeedbacks.length})</h2>
                <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.55)" }}>
                  Todas as ideias, bugs e elogios enviados pelo botão global de feedback.
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {[
                  ["todos", "Todos"],
                  ["novo", "Novos"],
                  ["em_analise", "Em análise"],
                  ["resolvido", "Resolvidos"],
                ].map(([val, lbl]) => (
                  <button
                    key={val}
                    onClick={() => setFbFilter(val)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "999px",
                      border: "1px solid rgba(255,255,255,0.18)",
                      background: fbFilter === val ? "#C76B4A" : "rgba(255,255,255,0.05)",
                      color: "white",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {filteredFeedbacks.length === 0 ? (
              <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", padding: "48px 20px", textAlign: "center", color: "rgba(255,255,255,0.45)" }}>
                Nenhum feedback neste filtro ainda.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {filteredFeedbacks.map((fb) => (
                  <div key={fb.id} style={{ background: "rgba(255,255,255,0.05)", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.1)", padding: "18px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span style={{ background: "rgba(232,180,168,0.2)", color: "#E8B4A8", padding: "3px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "800", textTransform: "uppercase" }}>
                          {fb.category}
                        </span>
                        {fb.rating ? <span style={{ color: "#fbbf24", fontSize: "13px" }}>{"★".repeat(fb.rating)}</span> : null}
                        <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)" }}>
                          {fb.page_path || "/"} · {fb.app_mode || "—"} · {fb.age_group || "—"}
                        </span>
                      </div>
                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>
                        {fb.created_at ? new Date(fb.created_at).toLocaleString("pt-BR") : ""}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 12px", fontSize: "14px", color: "white", lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{fb.message}</p>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>{fb.user_email || fb.user_id || "Anônimo"}</span>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {["novo", "em_analise", "resolvido"].map((st) => (
                          <button
                            key={st}
                            onClick={() => updateFeedbackStatus(fb.id, st)}
                            style={{
                              padding: "5px 11px",
                              borderRadius: "8px",
                              border: "1px solid rgba(255,255,255,0.18)",
                              background: fb.status === st ? "#0d9488" : "transparent",
                              color: "white",
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: "pointer",
                            }}
                          >
                            {st === "novo" ? "Novo" : st === "em_analise" ? "Em análise" : "✅ Resolvido"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "usuarios" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 18px" }}>👥 Todos os usuários ({users.length})</h2>
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.08)", overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.05)" }}>
                    {["#", "Email", "Plano", "Pacientes", "Sessões", "Cadastro"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "12px 16px", color: "rgba(255,255,255,0.45)", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(stats?.topUsers?.length ? stats.topUsers : users).map((u: any, i: number) => (
                    <tr key={u.id || i} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.35)" }}>{i + 1}</td>
                      <td style={{ padding: "12px 16px", color: "white", fontWeight: "500" }}>{u.email || "—"}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ background: "rgba(232,180,168,0.16)", color: "#E8B4A8", padding: "2px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: "700" }}>
                          {(u.plano || "gratuito").toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.7)" }}>{u.total_pacientes ?? "—"}</td>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.7)" }}>{u.total_sessoes ?? "—"}</td>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>
                        {u.created_at ? new Date(u.created_at).toLocaleDateString("pt-BR") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "sessoes" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 18px" }}>📋 Sessões recentes (descriptografadas para admin)</h2>
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.08)", overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.05)" }}>
                    {["Profissional", "Paciente", "Data", "Duração", "Evolução"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "12px 16px", color: "rgba(255,255,255,0.45)", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(stats?.recentSessions || []).map((s: any, i: number) => (
                    <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.65)", fontSize: "12px" }}>{s.profissional_email || "—"}</td>
                      <td style={{ padding: "12px 16px", color: "white", fontWeight: "500" }}>{s.paciente_nome || "—"}</td>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.45)", fontSize: "12px" }}>{s.created_at ? new Date(s.created_at).toLocaleDateString("pt-BR") : "—"}</td>
                      <td style={{ padding: "12px 16px", color: "#E8B4A8" }}>{s.duracao_minutos ? `${s.duracao_minutos}min` : "—"}</td>
                      <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.6)", maxWidth: "240px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {s.evolucao_observada || "—"}
                      </td>
                    </tr>
                  ))}
                  {!stats?.recentSessions?.length && (
                    <tr>
                      <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "rgba(255,255,255,0.35)" }}>
                        Nenhuma sessão registrada ainda
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "receita" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 20px" }}>💰 Dashboard financeiro (4 planos Stripe prontos)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "16px", marginBottom: "24px" }}>
              {[
                { label: "Família & Pessoal", valor: 19.9, qtd: t.familia || 0, color: "#2dd4bf", desc: "Pais, adultos TEA/TDAH", icon: "💛" },
                { label: "Profissional Pro", valor: 35, qtd: t.pro || 0, color: "#E8B4A8", desc: "1 profissional · 50 pacientes", icon: "👤" },
                { label: "Clínica", valor: 149, qtd: t.clinica || 0, color: "#60a5fa", desc: "5 profissionais · 200 pacientes", icon: "🏥" },
                { label: "Instituição", valor: 399, qtd: t.instituicao || 0, color: "#a78bfa", desc: "20 profissionais · ilimitados", icon: "🏛️" },
              ].map((p) => (
                <div key={p.label} style={{ background: "rgba(255,255,255,0.04)", borderRadius: "16px", border: `1px solid ${p.color}33`, padding: "22px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                    <span style={{ fontSize: "18px" }}>{p.icon}</span>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: p.color }}>{p.label}</span>
                  </div>
                  <div style={{ fontSize: "30px", fontWeight: "900", color: "white" }}>
                    {p.qtd} <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)" }}>assinantes</span>
                  </div>
                  <div style={{ fontSize: "20px", fontWeight: "700", color: p.color, marginTop: "4px" }}>
                    R$ {(p.qtd * p.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>/mês</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", marginTop: "6px" }}>{p.desc}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "16px" }}>
              {[
                ["MRR Total", `R$ ${(t.mrr || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, "#f59e0b"],
                ["ARR Projetado", `R$ ${(t.arr || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, "#E8B4A8"],
                ["Pagantes ativos", payingTotal, "#60a5fa"],
                ["Usuários em validação", t.free || 0, "rgba(255,255,255,0.7)"],
              ].map(([label, value, color]) => (
                <div key={label as string} style={{ background: "rgba(255,255,255,0.04)", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.08)", padding: "18px" }}>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", fontWeight: "600", marginBottom: "6px", textTransform: "uppercase" }}>{label}</div>
                  <div style={{ fontSize: "26px", fontWeight: "900", color: color as string }}>{value}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === "exportar" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 8px" }}>📤 Exportar dados</h2>
            <p style={{ color: "rgba(255,255,255,0.5)", margin: "0 0 24px", fontSize: "14px" }}>
              Exporte métricas reais para apresentações institucionais, escolas e secretarias.
            </p>
            <button onClick={exportExcel} style={{ padding: "12px 24px", background: "#C76B4A", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "14px" }}>
              📊 Exportar relatório completo (.xlsx)
            </button>
          </>
        )}
      </div>
    </div>
  );
}
