"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { loadUserModePrefsSync } from "../../lib/offlineStore";

const CATEGORIES = [
  { id: "ideia", label: "💡 Ideia / Melhoria" },
  { id: "bug", label: "🐛 Algo não funcionou" },
  { id: "confuso", label: "😕 Ficou confuso" },
  { id: "elogio", label: "❤️ Gostei muito" },
];

export default function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("ideia");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (message.trim().length < 3) return;
    setSending(true);
    setError("");
    try {
      const prefs = loadUserModePrefsSync();
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          rating,
          message,
          page_path: pathname,
          app_mode: prefs?.app_mode || "",
          age_group: prefs?.age_group || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao enviar");
      setSent(true);
      setMessage("");
      setTimeout(() => {
        setSent(false);
        setOpen(false);
      }, 1600);
    } catch (err) {
      setError(err.message || "Não foi possível enviar agora.");
    }
    setSending(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Enviar feedback"
        style={{
          position: "fixed",
          bottom: "82px",
          right: "16px",
          zIndex: 250,
          background: "white",
          color: "#1B2D5B",
          border: "2px solid #C76B4A",
          borderRadius: "999px",
          padding: "9px 14px",
          fontWeight: "800",
          fontSize: "13px",
          cursor: "pointer",
          boxShadow: "0 6px 20px rgba(27,45,91,0.18)",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        💬 Feedback
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1150,
            background: "rgba(15,23,42,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "22px",
              padding: "24px",
              maxWidth: "440px",
              width: "100%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "900", color: "#1B2D5B" }}>Ajude a melhorar o CAA Neuro</h3>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#6b7280" }}>
                  Você está testando a versão 100% gratuita. Seu feedback vira melhoria real!
                </p>
              </div>
              <button onClick={() => setOpen(false)} style={{ background: "#f3f4f6", border: "none", width: "32px", height: "32px", borderRadius: "50%", cursor: "pointer", fontSize: "16px", color: "#6b7280" }}>
                ×
              </button>
            </div>

            {sent ? (
              <div style={{ padding: "28px 12px", textAlign: "center" }}>
                <div style={{ fontSize: "44px", marginBottom: "8px" }}>🙏</div>
                <div style={{ fontWeight: "800", fontSize: "16px", color: "#15803d" }}>Feedback recebido!</div>
                <p style={{ fontSize: "13px", color: "#6b7280" }}>Obrigado por ajudar a construir o melhor app neurodivergente do Brasil.</p>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", margin: "14px 0" }}>
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      style={{
                        padding: "9px 10px",
                        borderRadius: "10px",
                        border: `2px solid ${category === c.id ? "#C76B4A" : "#e5e7eb"}`,
                        background: category === c.id ? "#FFF5F2" : "white",
                        color: "#1B2D5B",
                        fontWeight: "700",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div style={{ marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: "#374151" }}>Nota desta tela:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      style={{
                        background: "none",
                        border: "none",
                        fontSize: "20px",
                        cursor: "pointer",
                        opacity: n <= rating ? 1 : 0.28,
                        padding: "2px",
                      }}
                    >
                      ⭐
                    </button>
                  ))}
                </div>

                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte o que achou, o que faltou ou o que travou..."
                  style={{ width: "100%", padding: "12px", borderRadius: "12px", border: "1px solid #d1d5db", fontSize: "14px", fontFamily: "inherit", boxSizing: "border-box", marginBottom: "12px" }}
                />

                {error && <p style={{ color: "#dc2626", fontSize: "12px", margin: "0 0 10px" }}>{error}</p>}

                <button
                  type="submit"
                  disabled={sending || message.trim().length < 3}
                  style={{ width: "100%", padding: "13px", borderRadius: "12px", border: "none", background: "#1B2D5B", color: "white", fontWeight: "800", fontSize: "14px", cursor: "pointer" }}
                >
                  {sending ? "Enviando..." : "Enviar feedback"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
