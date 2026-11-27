"use client";
import { useState, useEffect } from "react";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import { earnDinoLeaves } from "../../lib/dinoBuddy";

const MOODS = [
  { id: "calmo", label: "😌 Calmo" },
  { id: "ansioso", label: "😟 Ansioso" },
  { id: "agitado", label: "⚡ Agitado" },
  { id: "triste", label: "😢 Triste" },
  { id: "sobrecarga", label: "🤯 Sobrecarga / Crise" },
];

export default function DiarioEmergenciaPage() {
  const [tab, setTab] = useState("diario");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    occurred_at: new Date().toISOString().slice(0, 16),
    antecedent: "",
    behavior: "",
    consequence: "",
    calming_strategy: "",
    intensity: 3,
    mood: "sobrecarga",
  });

  const [emergency, setEmergency] = useState({
    display_name: "",
    conditions: "Autismo (TEA) · Pode ficar não verbal em crises",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    calming_instructions: "Fale baixo e devagar, reduza barulho e luz, evite toque brusco e ligue para o contato de emergência.",
    medical_notes: "",
  });
  const [emergencyUrl, setEmergencyUrl] = useState("");
  const [savingEmergency, setSavingEmergency] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [dRes, eRes] = await Promise.all([fetch("/api/aba-diary"), fetch("/api/emergency")]);
      if (dRes.ok) {
        const dd = await dRes.json();
        setEntries(dd.entries || []);
      }
      if (eRes.ok) {
        const ed = await eRes.json();
        if (ed.profile) {
          setEmergency({
            display_name: ed.profile.display_name || "",
            conditions: ed.profile.conditions || "",
            emergency_contact_name: ed.profile.emergency_contact_name || "",
            emergency_contact_phone: ed.profile.emergency_contact_phone || "",
            calming_instructions: ed.profile.calming_instructions || "",
            medical_notes: ed.profile.medical_notes || "",
          });
        }
        if (ed.url) setEmergencyUrl(ed.url);
      }
    } catch {}
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveEntry(e) {
    e.preventDefault();
    if (!form.behavior.trim()) return;
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/aba-diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Erro ao salvar registro");
      setForm({
        occurred_at: new Date().toISOString().slice(0, 16),
        antecedent: "",
        behavior: "",
        consequence: "",
        calming_strategy: "",
        intensity: 3,
        mood: "sobrecarga",
      });
      setMsg("✅ Registro salvo com criptografia! (+8 🌿 pro seu Dino)");
      earnDinoLeaves(8, "Registro salvo no Diário ABA!", "calma");
      await loadAll();
    } catch {
      setMsg("❌ Não foi possível salvar agora.");
    }
    setSaving(false);
  }

  async function removeEntry(id) {
    if (!window.confirm("Excluir este registro do diário?")) return;
    await fetch(`/api/aba-diary?id=${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function saveEmergency(e) {
    e.preventDefault();
    if (!emergency.display_name.trim()) return;
    setSavingEmergency(true);
    setMsg("");
    try {
      const res = await fetch("/api/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emergency),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar cartão");
      setEmergencyUrl(data.url);
      setMsg("✅ Cartão e QR Code de emergência atualizados!");
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
    setSavingEmergency(false);
  }

  function copySummaryForTherapist() {
    const text = entries
      .slice(0, 15)
      .map(
        (item) =>
          `[${new Date(item.occurred_at).toLocaleString("pt-BR")}] Intensidade ${item.intensity}/5 (${item.mood || "registro"})\n- Antes (Gatilho): ${item.antecedent || "—"}\n- Comportamento: ${item.behavior}\n- Depois / Resposta: ${item.consequence || "—"}\n- O que acalmou: ${item.calming_strategy || "—"}`
      )
      .join("\n\n");
    navigator.clipboard?.writeText(text);
    setMsg("📋 Resumo dos últimos registros copiado para colar no WhatsApp do terapeuta ou escola!");
  }

  const qrImageUrl = emergencyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(emergencyUrl)}`
    : "";

  return (
    <AppShell>
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "32px 22px 68px", fontFamily: "system-ui,sans-serif" }}>
        <PageIntro
          badge="📓 Família, Escola & Terapia · LGPD"
          badgeBg="#fff5f2"
          badgeColor="#C76B4A"
          title="Diário ABA & QR Code de Emergência"
          subtitle="Anote crises e descobertas em 30 segundos (tudo criptografado) e gere um QR Code de segurança pronto para pulseira ou crachá."
          steps={[
            "Na aba Diário, preencha o que aconteceu antes, durante e o que ajudou a acalmar.",
            "Use 'Copiar resumo' para enviar facilmente no WhatsApp do terapeuta, escola ou médico.",
            "Na aba QR Code de Emergência, gere a ficha escaneável para usar em crachá ou mochila.",
          ]}
        />

        <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
          <button
            onClick={() => setTab("diario")}
            style={{
              padding: "11px 20px",
              borderRadius: "12px",
              border: "none",
              fontWeight: "800",
              fontSize: "14px",
              cursor: "pointer",
              background: tab === "diario" ? "#1B2D5B" : "white",
              color: tab === "diario" ? "white" : "#374151",
              boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
            }}
          >
            📓 Diário de Crises & Gatilhos (Tríade ABC)
          </button>
          <button
            onClick={() => setTab("emergencia")}
            style={{
              padding: "11px 20px",
              borderRadius: "12px",
              border: "none",
              fontWeight: "800",
              fontSize: "14px",
              cursor: "pointer",
              background: tab === "emergencia" ? "#dc2626" : "white",
              color: tab === "emergencia" ? "white" : "#374151",
              boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
            }}
          >
            🆘 QR Code & Cartão de Emergência
          </button>
        </div>

        {msg && (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", fontWeight: "700", fontSize: "14px" }}>
            {msg}
          </div>
        )}

        {tab === "diario" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }}>
            <form onSubmit={saveEntry} style={{ background: "white", borderRadius: "20px", padding: "24px", border: "1px solid #e5e7eb", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
              <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "800", color: "#1B2D5B" }}>Novo registro rápido (Tríade ABC)</h2>
              <p style={{ margin: "0 0 18px", fontSize: "13px", color: "#6b7280" }}>
                A Tríade ABC ajuda pais, médicos e terapeutas a enxergar <strong>o que dispara</strong> um episódio e <strong>o que realmente acalma</strong>.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "14px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#374151", marginBottom: "6px" }}>Quando aconteceu?</label>
                  <input type="datetime-local" value={form.occurred_at} onChange={(e) => setForm({ ...form, occurred_at: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#374151", marginBottom: "6px" }}>Estado / Humor</label>
                  <select value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", background: "white" }}>
                    {MOODS.map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#374151", marginBottom: "6px" }}>Intensidade (1 = leve · 5 = intensa): {form.intensity}</label>
                  <input type="range" min={1} max={5} value={form.intensity} onChange={(e) => setForm({ ...form, intensity: Number(e.target.value) })} style={{ width: "100%", accentColor: "#C76B4A" }} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#1B2D5B", marginBottom: "6px" }}>A — Antes (O que aconteceu antes / gatilho?)</label>
                  <textarea rows={2} value={form.antecedent} onChange={(e) => setForm({ ...form, antecedent: e.target.value })} placeholder="Ex: Barulho alto no mercado, troca de rotina sem aviso, fome..." style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#1B2D5B", marginBottom: "6px" }}>B — Comportamento (O que a pessoa fez?) *</label>
                  <textarea required rows={2} value={form.behavior} onChange={(e) => setForm({ ...form, behavior: e.target.value })} placeholder="Ex: Tampou os ouvidos, chorou, parou de falar, se afastou..." style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#1B2D5B", marginBottom: "6px" }}>C — Depois (O que aconteceu em seguida?)</label>
                  <textarea rows={2} value={form.consequence} onChange={(e) => setForm({ ...form, consequence: e.target.value })} placeholder="Ex: Fomos para um local silencioso, ofereci água..." style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#059669", marginBottom: "6px" }}>💚 O que ajudou a acalmar?</label>
                  <textarea rows={2} value={form.calming_strategy} onChange={(e) => setForm({ ...form, calming_strategy: e.target.value })} placeholder="Ex: Abafador de ruído + contagem regressiva + card 'esperar'" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #bbf7d0", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
              </div>

              <button type="submit" disabled={saving || !form.behavior.trim()} style={{ marginTop: "16px", background: "#C76B4A", color: "white", border: "none", borderRadius: "12px", padding: "13px 24px", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}>
                {saving ? "Salvando..." : "✅ Salvar no Diário"}
              </button>
            </form>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "800", color: "#1B2D5B" }}>Histórico ({entries.length})</h2>
                {entries.length > 0 && (
                  <button onClick={copySummaryForTherapist} style={{ background: "#1B2D5B", color: "white", border: "none", borderRadius: "10px", padding: "9px 16px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
                    📋 Copiar resumo p/ médico ou terapeuta
                  </button>
                )}
              </div>

              {loading ? (
                <p style={{ color: "#6b7280" }}>Carregando registros...</p>
              ) : entries.length === 0 ? (
                <div style={{ background: "white", borderRadius: "16px", padding: "32px", textAlign: "center", color: "#6b7280", border: "1px solid #e5e7eb" }}>
                  Ainda não há registros. Use o formulário acima sempre que quiser guardar um gatilho ou descoberta importante.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {entries.map((item) => (
                    <div key={item.id} style={{ background: "white", borderRadius: "16px", padding: "18px", border: "1px solid #e5e7eb", borderLeft: `5px solid ${item.intensity >= 4 ? "#dc2626" : item.intensity === 3 ? "#f59e0b" : "#059669"}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                        <span style={{ fontSize: "13px", fontWeight: "800", color: "#1B2D5B" }}>
                          {new Date(item.occurred_at).toLocaleString("pt-BR")} · Intensidade {item.intensity}/5
                        </span>
                        <button onClick={() => removeEntry(item.id)} style={{ background: "#fef2f2", color: "#dc2626", border: "none", borderRadius: "8px", padding: "5px 10px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}>
                          Excluir
                        </button>
                      </div>
                      {item.antecedent && <p style={{ margin: "0 0 6px", fontSize: "14px", color: "#374151" }}><strong>Antes:</strong> {item.antecedent}</p>}
                      <p style={{ margin: "0 0 6px", fontSize: "14px", color: "#111827" }}><strong>Comportamento:</strong> {item.behavior}</p>
                      {item.consequence && <p style={{ margin: "0 0 6px", fontSize: "14px", color: "#374151" }}><strong>Depois:</strong> {item.consequence}</p>}
                      {item.calming_strategy && <p style={{ margin: 0, fontSize: "14px", color: "#065f46", background: "#f0fdf4", padding: "8px 10px", borderRadius: "8px" }}><strong>💚 O que acalmou:</strong> {item.calming_strategy}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "emergencia" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: "20px", alignItems: "start" }}>
            <form onSubmit={saveEmergency} style={{ background: "white", borderRadius: "20px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "800", color: "#1B2D5B" }}>Configurar Cartão de Segurança</h2>
              <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#6b7280", lineHeight: 1.5 }}>
                Em caso de desencontro ou crise fora de casa, qualquer pessoa pode apontar a câmera para o QR Code e ver como ajudar e para quem ligar.
              </p>

              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "4px" }}>Nome ou apelido no cartão *</label>
              <input required value={emergency.display_name} onChange={(e) => setEmergency({ ...emergency, display_name: e.target.value })} placeholder="Ex: Lucas S." style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", marginBottom: "12px", boxSizing: "border-box" }} />

              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "4px" }}>Perfil / Informações importantes</label>
              <input value={emergency.conditions} onChange={(e) => setEmergency({ ...emergency, conditions: e.target.value })} placeholder="Ex: Autismo (TEA), não verbal, sensível a barulhos" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", marginBottom: "12px", boxSizing: "border-box" }} />

              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "4px" }}>Nome do contato de emergência</label>
              <input value={emergency.emergency_contact_name} onChange={(e) => setEmergency({ ...emergency, emergency_contact_name: e.target.value })} placeholder="Ex: Maria (Mãe)" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", marginBottom: "12px", boxSizing: "border-box" }} />

              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "4px" }}>Telefone / WhatsApp de emergência</label>
              <input value={emergency.emergency_contact_phone} onChange={(e) => setEmergency({ ...emergency, emergency_contact_phone: e.target.value })} placeholder="Ex: (11) 99999-9999" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", marginBottom: "12px", boxSizing: "border-box" }} />

              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "4px" }}>Como ajudar / acalmar esta pessoa</label>
              <textarea rows={3} value={emergency.calming_instructions} onChange={(e) => setEmergency({ ...emergency, calming_instructions: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", marginBottom: "12px", boxSizing: "border-box", fontFamily: "inherit" }} />

              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "4px" }}>Alergias ou alertas médicos (opcional)</label>
              <input value={emergency.medical_notes} onChange={(e) => setEmergency({ ...emergency, medical_notes: e.target.value })} placeholder="Ex: Alergia a dipirona" style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", marginBottom: "16px", boxSizing: "border-box" }} />

              <button type="submit" disabled={savingEmergency} style={{ width: "100%", background: "#dc2626", color: "white", border: "none", borderRadius: "12px", padding: "13px", fontWeight: "800", fontSize: "15px", cursor: "pointer" }}>
                {savingEmergency ? "Gerando QR Code..." : "🆘 Salvar e gerar QR Code"}
              </button>
            </form>

            <div style={{ background: "white", borderRadius: "20px", padding: "24px", border: "2px solid #fecaca", textAlign: "center" }}>
              <div style={{ fontSize: "13px", fontWeight: "800", color: "#dc2626", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>
                Prévia do QR Code de Segurança
              </div>
              {emergencyUrl ? (
                <>
                  <img src={qrImageUrl} alt="QR Code de Emergência" style={{ width: "220px", height: "220px", borderRadius: "16px", border: "4px solid #1B2D5B", margin: "0 auto 14px", display: "block" }} />
                  <p style={{ fontSize: "14px", fontWeight: "800", color: "#1B2D5B", margin: "0 0 6px" }}>{emergency.display_name}</p>
                  <p style={{ fontSize: "12px", color: "#6b7280", wordBreak: "break-all", margin: "0 0 16px" }}>{emergencyUrl}</p>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                    <a href={emergencyUrl} target="_blank" rel="noopener noreferrer" style={{ background: "#1B2D5B", color: "white", padding: "10px 16px", borderRadius: "10px", textDecoration: "none", fontWeight: "700", fontSize: "13px" }}>
                      👁️ Abrir cartão
                    </a>
                    <button type="button" onClick={() => window.print()} style={{ background: "#f3f4f6", color: "#374151", border: "none", padding: "10px 16px", borderRadius: "10px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
                      🖨️ Imprimir p/ crachá
                    </button>
                  </div>
                </>
              ) : (
                <p style={{ color: "#6b7280", fontSize: "14px", padding: "36px 12px" }}>
                  Preencha o formulário ao lado e clique em <strong>Salvar e gerar QR Code</strong> para criar o cartão de segurança escaneável.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
