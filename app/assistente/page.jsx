"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import { loadUserModePrefsSync } from "../../lib/offlineStore";
import { earnDinoLeaves } from "../../lib/dinoBuddy";

const TABS = [
  { id: "breakdown", icon: "🪄", title: "Destravar Tarefa", desc: "Quebra uma tarefa difícil em micro-passos fáceis de começar." },
  { id: "braindump", icon: "🎙️", title: "Despejo Mental", desc: "Fale ou escreva tudo desorganizado — a IA organiza seu dia." },
  { id: "formalize", icon: "✍️", title: "Ajustar Tom", desc: "Reescreve sua mensagem para escola, chefe ou para dizer não sem culpa." },
  { id: "judge", icon: "🔍", title: "Ler Subtexto", desc: "Analisa o tom real de uma mensagem recebida (ideal para TEA/ansiedade)." },
];

const TONES = [
  { id: "gentil", label: "💛 Gentil e educado" },
  { id: "profissional", label: "💼 Profissional" },
  { id: "direto", label: "⚡ Curto e direto" },
  { id: "escola", label: "🏫 Para escola / terapeuta" },
  { id: "limites", label: "🛡️ Dizer não sem culpa" },
];

export default function AssistentePage() {
  const router = useRouter();
  const [tab, setTab] = useState("breakdown");
  const [text, setText] = useState("");
  const [spiciness, setSpiciness] = useState(3);
  const [tone, setTone] = useState("gentil");
  const [ageGroup, setAgeGroup] = useState("adulto");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState(null);
  const [meta, setMeta] = useState(null);
  const [listening, setListening] = useState(false);
  const [sendingRoutine, setSendingRoutine] = useState(false);
  const [sentOk, setSentOk] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    const prefs = loadUserModePrefsSync();
    if (prefs?.age_group) setAgeGroup(prefs.age_group);
  }, []);

  function toggleVoiceInput() {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const SpeechRec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRec) {
      setError("Seu navegador não suporta ditado por voz aqui. Você pode digitar normalmente!");
      return;
    }
    setError("");
    const rec = new SpeechRec();
    rec.lang = "pt-BR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setText((prev) => `${prev}${prev ? " " : ""}${transcript.trim()}`);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function runAI(e) {
    e?.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setOutput(null);
    setSentOk("");
    try {
      const r = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: tab, text, spiciness, tone, ageGroup }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error || "Não foi possível processar agora.");
      } else {
        setOutput(d.result);
        setMeta({ provider: d.provider, model: d.model, remaining: d.quota_remaining });
        earnDinoLeaves(6, "Usou o Assistente Neuro IA!", "ritmo");
      }
    } catch {
      setError("Erro de conexão ao consultar o Assistente IA.");
    }
    setLoading(false);
  }

  async function sendBreakdownToRoutine() {
    if (!output?.steps) return;
    setSendingRoutine(true);
    try {
      const r = await fetch("/api/tdah/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: output.title || text.slice(0, 80),
          period: "manha",
          duration_min: output.estimated_min || 20,
          energy_level: output.energy_level || "media",
          recurring: "none",
          steps: output.steps.map((s) => `${s.text}${s.minutes ? ` (~${s.minutes} min)` : ""}`),
        }),
      });
      if (r.ok) {
        setSentOk("✅ Enviado para sua Rotina Visual!");
      }
    } catch {}
    setSendingRoutine(false);
  }

  async function sendBraindumpToRoutine() {
    if (!output?.tasks?.length) return;
    setSendingRoutine(true);
    try {
      const r = await fetch("/api/tdah/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: output.tasks.map((t) => ({
            title: t.title,
            period: t.period || "manha",
            duration_min: t.duration_min || 15,
            energy_level: t.energy_level || "media",
            recurring: "none",
            steps: t.steps || [],
          })),
        }),
      });
      if (r.ok) {
        setSentOk(`✅ ${output.tasks.length} tarefas enviadas para sua Rotina Visual!`);
      }
    } catch {}
    setSendingRoutine(false);
  }

  function copyText(val) {
    navigator.clipboard?.writeText(val).catch(() => {});
    setSentOk("📋 Copiado!");
    setTimeout(() => setSentOk(""), 2000);
  }

  const activeTab = TABS.find((t) => t.id === tab) || TABS[0];

  return (
    <AppShell>
      <div style={{ maxWidth: "920px", margin: "0 auto", padding: "32px 22px 68px" }}>
        <PageIntro
          badge="✨ Inteligência Artificial · Llama 3.3"
          badgeBg="#fff5f2"
          badgeColor="#C76B4A"
          title="Assistente Neuro IA"
          subtitle="Destrave tarefas difíceis, despeje sua mente por voz, reescreva mensagens sem culpa ou entenda o tom de uma conversa."
          steps={[
            "Escolha 1 das 4 ferramentas nos cartões abaixo (ex: Destravar Tarefa ou Despejo Mental).",
            "Digite ou toque em 🎙️ Falar com microfone para falar livremente do seu jeito.",
            "Clique em Gerar agora — depois você pode mandar os passos direto para a sua Rotina Visual!",
          ]}
          rightAction={
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              aria-label="Adaptar linguagem para faixa etária"
              style={{ background: "white", border: "1.5px solid #cbd5e1", borderRadius: "12px", padding: "9px 12px", fontSize: "13px", fontWeight: "700", color: "#1B2D5B" }}
            >
              <option value="crianca">👶 Linguagem: Criança</option>
              <option value="adolescente">🎧 Linguagem: Adolescente</option>
              <option value="adulto">🧑 Linguagem: Adulto</option>
              <option value="idoso">👴 Linguagem: Idoso</option>
            </select>
          }
        />

        {/* Seletor das 4 Ferramentas */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))", gap: "10px", marginBottom: "20px" }}>
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setOutput(null);
                  setError("");
                  setSentOk("");
                }}
                style={{
                  textAlign: "left",
                  padding: "14px",
                  borderRadius: "14px",
                  cursor: "pointer",
                  border: `2px solid ${active ? "#C76B4A" : "#e5e7eb"}`,
                  background: active ? "#FFF5F2" : "white",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ fontWeight: "800", fontSize: "14.5px", color: "#1B2D5B", marginBottom: "4px" }}>
                  {item.icon} {item.title}
                </div>
                <div style={{ fontSize: "12px", color: "#6b7280", lineHeight: 1.4 }}>{item.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Área de entrada */}
        <form onSubmit={runAI} style={{ background: "white", borderRadius: "18px", border: "1px solid #e5e7eb", padding: "22px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(27,45,91,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
            <label style={{ fontWeight: "800", fontSize: "15px", color: "#1B2D5B" }}>
              {activeTab.icon} {activeTab.title}
            </label>
            <button
              type="button"
              onClick={toggleVoiceInput}
              style={{
                background: listening ? "#dc2626" : "#eef4ff",
                color: listening ? "white" : "#1B2D5B",
                border: "none",
                borderRadius: "999px",
                padding: "8px 14px",
                fontSize: "12.5px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              {listening ? "⏹️ Parar ditado" : "🎙️ Falar com microfone"}
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={
              tab === "breakdown"
                ? 'Ex: "Arrumar meu quarto inteiro", "Fazer trabalho de biologia", "Responder 20 e-mails acumulados"...'
                : tab === "braindump"
                ? 'Fale ou jogue tudo o que está na sua cabeça sem ordem: "preciso comprar remédio, marcar fono, estudar matemática, lavar louça e ligar pra minha mãe"...'
                : tab === "formalize"
                ? 'Escreva do jeito que saiu da sua cabeça: "não consigo ir na reunião hoje tô exausto preciso cancelar"...'
                : 'Cole a mensagem que alguém te mandou e que te deixou em dúvida: "Ok." ou "Depois conversamos sobre isso."'
            }
            style={{ width: "100%", padding: "13px 14px", borderRadius: "12px", border: "1.5px solid #d1d5db", fontSize: "14.5px", fontFamily: "inherit", lineHeight: 1.5, boxSizing: "border-box", resize: "vertical" }}
          />

          {tab === "breakdown" && (
            <div style={{ marginTop: "14px", background: "#f8fafc", borderRadius: "12px", padding: "12px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "700", color: "#1B2D5B", marginBottom: "6px" }}>
                <span>🌶️ Nível de detalhamento (o quanto você precisa destravar hoje)</span>
                <span style={{ color: "#C76B4A" }}>
                  {spiciness <= 2 ? "Passos maiores" : spiciness === 3 ? "Equilibrado" : "Micro-passos minúsculos"} ({spiciness}/5)
                </span>
              </div>
              <input type="range" min={1} max={5} value={spiciness} onChange={(e) => setSpiciness(Number(e.target.value))} style={{ width: "100%", accentColor: "#C76B4A" }} />
            </div>
          )}

          {tab === "formalize" && (
            <div style={{ marginTop: "14px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "999px",
                    border: `1.5px solid ${tone === t.id ? "#1B2D5B" : "#d1d5db"}`,
                    background: tone === t.id ? "#1B2D5B" : "white",
                    color: tone === t.id ? "white" : "#374151",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div style={{ marginTop: "12px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", fontWeight: "600" }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{ marginTop: "16px", display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="submit"
              disabled={loading || !text.trim()}
              style={{ background: "#C76B4A", color: "white", border: "none", borderRadius: "12px", padding: "12px 24px", fontWeight: "800", fontSize: "15px", cursor: "pointer", opacity: loading || !text.trim() ? 0.55 : 1 }}
            >
              {loading ? "⏳ Pensando com calma..." : "✨ Gerar agora"}
            </button>
            <button
              type="button"
              onClick={() => {
                setText("");
                setOutput(null);
                setError("");
              }}
              style={{ background: "#f3f4f6", color: "#374151", border: "none", borderRadius: "12px", padding: "12px 16px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}
            >
              Limpar
            </button>
          </div>
        </form>

        {/* Resultados */}
        {output && (
          <div style={{ background: "white", borderRadius: "18px", border: "2px solid #0d9488", padding: "22px", boxShadow: "0 8px 28px rgba(13,148,136,0.08)" }}>
            {sentOk && (
              <div style={{ background: "#dcfce7", color: "#166534", borderRadius: "10px", padding: "10px 14px", fontWeight: "700", fontSize: "13.5px", marginBottom: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{sentOk}</span>
                {sentOk.includes("Rotina") && (
                  <button onClick={() => router.push("/rotina")} style={{ background: "#166534", color: "white", border: "none", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}>
                    Ver Rotina →
                  </button>
                )}
              </div>
            )}

            {tab === "breakdown" && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                  <div>
                    <h2 style={{ margin: "0 0 4px", fontSize: "20px", fontWeight: "900", color: "#1B2D5B" }}>{output.title}</h2>
                    <div style={{ fontSize: "12.5px", color: "#0d9488", fontWeight: "700" }}>
                      ⏱️ Tempo estimado: ~{output.estimated_min || 20} min · Energia: {output.energy_level || "média"}
                    </div>
                  </div>
                  <button
                    onClick={sendBreakdownToRoutine}
                    disabled={sendingRoutine}
                    style={{ background: "#0d9488", color: "white", border: "none", borderRadius: "10px", padding: "10px 16px", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}
                  >
                    {sendingRoutine ? "Enviando..." : "➕ Enviar para minha Rotina"}
                  </button>
                </div>
                {output.encouragement && (
                  <p style={{ background: "#f0fdfa", borderRadius: "10px", padding: "10px 14px", color: "#115e59", fontSize: "13.5px", margin: "0 0 14px" }}>
                    💛 {output.encouragement}
                  </p>
                )}
                <ol style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(output.steps || []).map((s, idx) => (
                    <li key={idx} style={{ fontSize: "14.5px", color: "#1f2937", lineHeight: 1.5 }}>
                      <strong>{s.text}</strong>
                      {s.minutes ? <span style={{ color: "#6b7280", fontSize: "12.5px" }}> (~{s.minutes} min)</span> : null}
                    </li>
                  ))}
                </ol>
              </>
            )}

            {tab === "braindump" && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
                  <p style={{ margin: 0, fontWeight: "700", color: "#1B2D5B", fontSize: "15px" }}>✨ {output.summary}</p>
                  <button
                    onClick={sendBraindumpToRoutine}
                    disabled={sendingRoutine}
                    style={{ background: "#0d9488", color: "white", border: "none", borderRadius: "10px", padding: "10px 16px", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}
                  >
                    {sendingRoutine ? "Enviando..." : "➕ Enviar todas para minha Rotina"}
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(output.tasks || []).map((t, i) => (
                    <div key={i} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px 14px" }}>
                      <div style={{ fontWeight: "800", color: "#1B2D5B", fontSize: "14.5px" }}>{t.title}</div>
                      <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "3px" }}>
                        Período: <strong>{t.period}</strong> · ⏱️ {t.duration_min} min · Energia: {t.energy_level}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === "formalize" && (
              <>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#0d9488", textTransform: "uppercase", marginBottom: "6px" }}>Mensagem ajustada</div>
                <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "12px", padding: "16px", fontSize: "15px", color: "#1B2D5B", lineHeight: 1.6, whiteSpace: "pre-wrap", marginBottom: "12px" }}>
                  {output.rewritten}
                </div>
                <button onClick={() => copyText(output.rewritten)} style={{ background: "#1B2D5B", color: "white", border: "none", borderRadius: "10px", padding: "9px 16px", fontWeight: "700", fontSize: "13px", cursor: "pointer", marginBottom: "12px" }}>
                  📋 Copiar mensagem
                </button>
                {output.explanation && <p style={{ fontSize: "13px", color: "#4b5563", margin: "4px 0 0" }}>💡 {output.explanation}</p>}
              </>
            )}

            {tab === "judge" && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
                  <span style={{ background: "#eef4ff", color: "#1B2D5B", padding: "5px 12px", borderRadius: "999px", fontWeight: "800", fontSize: "13px" }}>
                    Tom detectado: {output.tone_label}
                  </span>
                  <span style={{ fontSize: "12.5px", color: "#6b7280" }}>Intensidade emocional: {output.emotion_level}</span>
                </div>
                <p style={{ fontSize: "14.5px", color: "#1f2937", lineHeight: 1.6, margin: "0 0 10px" }}>
                  <strong>O que significa na prática:</strong> {output.literal_meaning}
                </p>
                {output.reassurance && (
                  <p style={{ background: "#f0fdfa", borderRadius: "10px", padding: "11px 14px", color: "#115e59", fontSize: "13.5px", margin: "0 0 14px" }}>
                    💛 {output.reassurance}
                  </p>
                )}
                {output.suggested_replies?.length > 0 && (
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: "800", color: "#374151", marginBottom: "8px" }}>Sugestões seguras de resposta (clique para copiar):</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {output.suggested_replies.map((rep, idx) => (
                        <button
                          key={idx}
                          onClick={() => copyText(rep)}
                          style={{ textAlign: "left", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "10px 14px", fontSize: "13.5px", color: "#1B2D5B", cursor: "pointer" }}
                        >
                          📋 “{rep}”
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {meta && (
              <div style={{ marginTop: "14px", paddingTop: "10px", borderTop: "1px solid #f1f5f9", fontSize: "11px", color: "#64748b", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                <span>🦙 Motor: {meta.provider} ({meta.model})</span>
                {typeof meta.remaining === "number" && meta.remaining < 500 && <span>Usos restantes hoje: {meta.remaining}</span>}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
