import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "CAA Neuro — App Gratuito para Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa no Brasil";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: "linear-gradient(135deg, #FAF6F2 0%, #F2E8E1 100%)",
          color: "#1B2D5B",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "#1B2D5B",
                color: "#FAF6F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: 900,
              }}
            >
              🧩
            </div>
            <span style={{ fontSize: "30px", fontWeight: 900, letterSpacing: "-0.03em" }}>
              CAA <span style={{ color: "#C76B4A" }}>Neuro</span>
            </span>
          </div>
          <div
            style={{
              background: "#DCFCE7",
              color: "#166534",
              padding: "10px 20px",
              borderRadius: "999px",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            100% Gratuito no Brasil
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div style={{ fontSize: "58px", fontWeight: 900, lineHeight: 1.06, letterSpacing: "-0.035em" }}>
            Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa (CAA)
          </div>
          <div style={{ fontSize: "26px", color: "#405074", lineHeight: 1.4 }}>
            Prancha CAA offline com voz dos pais, Rotina Visual, Assistente IA em português, Ruído Marrom, Diário ABA e Prontuário Criptografado.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "14px" }}>
            {[
              { label: "TEA & CAA", bg: "#2563EB", color: "#fff" },
              { label: "TDAH & AuDHD", bg: "#F4B400", color: "#1B2D5B" },
              { label: "Todas as Idades", bg: "#0D9488", color: "#fff" },
              { label: "Offline · PWA · iOS · Android", bg: "#C76B4A", color: "#fff" },
            ].map((b) => (
              <div
                key={b.label}
                style={{
                  background: b.bg,
                  color: b.color,
                  padding: "10px 18px",
                  borderRadius: "12px",
                  fontSize: "18px",
                  fontWeight: 800,
                }}
              >
                {b.label}
              </div>
            ))}
          </div>
          <span style={{ fontSize: "20px", fontWeight: 700, color: "#405074" }}>caaneuro.online</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
