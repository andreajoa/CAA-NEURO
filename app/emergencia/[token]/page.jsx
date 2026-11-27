"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EmergenciaPublicaPage() {
  const { token } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/emergency?token=${encodeURIComponent(String(token || ""))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setProfile(d?.profile || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#1B2D5B", color: "white", fontFamily: "system-ui" }}>
        Carregando cartão de emergência...
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb", fontFamily: "system-ui", padding: "24px", textAlign: "center" }}>
        <div>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🆘</div>
          <h1 style={{ color: "#1B2D5B", margin: "0 0 8px" }}>Cartão não encontrado</h1>
          <p style={{ color: "#6b7280" }}>Este QR Code não está ativo ou foi removido pelo responsável.</p>
        </div>
      </div>
    );
  }

  const digits = String(profile.emergency_contact_phone || "").replace(/\D/g, "");

  return (
    <main style={{ minHeight: "100vh", background: "#1B2D5B", fontFamily: "system-ui,sans-serif", padding: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ maxWidth: "480px", width: "100%", background: "white", borderRadius: "24px", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.35)" }}>
        <div style={{ background: "#dc2626", color: "white", padding: "22px 24px", textAlign: "center" }}>
          <div style={{ fontSize: "12px", fontWeight: "800", letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.9 }}>
            🆘 Identificação de Emergência · CAA Neuro
          </div>
          <h1 style={{ margin: "6px 0 4px", fontSize: "28px", fontWeight: "900" }}>{profile.display_name}</h1>
          {profile.conditions && <p style={{ margin: 0, fontSize: "15px", fontWeight: "600", opacity: 0.95 }}>{profile.conditions}</p>}
        </div>

        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {profile.calming_instructions && (
            <div style={{ background: "#f0fdf4", border: "2px solid #bbf7d0", borderRadius: "16px", padding: "16px" }}>
              <div style={{ fontSize: "12px", fontWeight: "800", color: "#166534", textTransform: "uppercase", marginBottom: "6px" }}>
                💚 Como ajudar agora
              </div>
              <p style={{ margin: 0, fontSize: "16px", color: "#14532d", lineHeight: 1.55 }}>{profile.calming_instructions}</p>
            </div>
          )}

          {profile.medical_notes && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "14px", padding: "14px" }}>
              <div style={{ fontSize: "12px", fontWeight: "800", color: "#b91c1c", textTransform: "uppercase", marginBottom: "4px" }}>
                ⚠️ Alertas médicos / alergias
              </div>
              <p style={{ margin: 0, fontSize: "14px", color: "#7f1d1d" }}>{profile.medical_notes}</p>
            </div>
          )}

          {profile.emergency_contact_phone && (
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "16px", textAlign: "center" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", marginBottom: "4px" }}>Contato de emergência</div>
              <div style={{ fontSize: "18px", fontWeight: "900", color: "#1B2D5B", marginBottom: "4px" }}>
                {profile.emergency_contact_name || "Responsável"}
              </div>
              <div style={{ fontSize: "16px", fontWeight: "700", color: "#334155", marginBottom: "14px" }}>
                {profile.emergency_contact_phone}
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <a href={`tel:${digits}`} style={{ flex: 1, background: "#dc2626", color: "white", textDecoration: "none", padding: "14px", borderRadius: "12px", fontWeight: "800", fontSize: "15px" }}>
                  📞 Ligar agora
                </a>
                <a href={`https://wa.me/55${digits}`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, background: "#16a34a", color: "white", textDecoration: "none", padding: "14px", borderRadius: "12px", fontWeight: "800", fontSize: "15px" }}>
                  💬 WhatsApp
                </a>
              </div>
            </div>
          )}

          <p style={{ textAlign: "center", fontSize: "11px", color: "#9ca3af", margin: 0 }}>
            Cartão digital seguro · caaneuro.online
          </p>
        </div>
      </div>
    </main>
  );
}
