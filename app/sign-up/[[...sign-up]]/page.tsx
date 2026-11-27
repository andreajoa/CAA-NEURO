"use client";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { useState } from "react";

export default function SignUpPage() {
  const [accepted, setAccepted] = useState(false);

  return (
    <main
      className="authPage"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        background: "#F2E8E1",
        padding:
          "max(16px, env(safe-area-inset-top, 16px)) 16px max(36px, env(safe-area-inset-bottom, 36px))",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <Link
          href="/"
          style={{
            color: "#1B2D5B",
            textDecoration: "none",
            fontWeight: "700",
            fontSize: "14px",
            padding: "8px 12px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.72)",
            border: "1px solid rgba(27,45,91,0.12)",
          }}
        >
          ← Início
        </Link>
        <Link
          href="/sign-in"
          style={{
            color: "#1B2D5B",
            textDecoration: "none",
            fontWeight: "800",
            fontSize: "14px",
          }}
        >
          Já tenho conta · Entrar
        </Link>
      </div>

      <div style={{ textAlign: "center", marginBottom: "14px", maxWidth: "440px", padding: "0 8px" }}>
        <h1 style={{ fontSize: "clamp(20px, 5vw, 24px)", fontWeight: "800", color: "#1B2D5B", margin: "0 0 6px" }}>
          Crie sua conta gratuita
        </h1>
        <p style={{ color: "#4b5563", fontSize: "14px", margin: 0 }}>
          Aceite os termos abaixo para liberar o cadastro no CAA Neuro
        </p>
      </div>

      <div
        style={{
          marginBottom: "14px",
          width: "100%",
          maxWidth: "440px",
          background: "white",
          borderRadius: "16px",
          border: accepted ? "1.5px solid #0D9488" : "1.5px solid #e5e7eb",
          padding: "14px 16px",
          boxSizing: "border-box",
        }}
      >
        <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            style={{
              marginTop: "2px",
              width: "20px",
              height: "20px",
              accentColor: "#C76B4A",
              flexShrink: 0,
              cursor: "pointer",
            }}
          />
          <span style={{ fontSize: "14px", color: "#374151", lineHeight: "1.55" }}>
            Li e aceito os{" "}
            <a
              href="/termos"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{ color: "#C76B4A", textDecoration: "underline", fontWeight: "700" }}
            >
              Termos de Uso
            </a>{" "}
            e a{" "}
            <a
              href="/privacidade"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{ color: "#C76B4A", textDecoration: "underline", fontWeight: "700" }}
            >
              Política de Privacidade
            </a>
            , incluindo o tratamento de dados conforme a <strong>LGPD</strong>.
          </span>
        </label>
        {accepted ? (
          <p style={{ margin: "8px 0 0", fontSize: "12.5px", color: "#0D9488", fontWeight: "700", paddingLeft: "32px" }}>
            ✓ Termos aceitos — você pode criar sua conta abaixo
          </p>
        ) : (
          <p style={{ margin: "8px 0 0", fontSize: "12px", color: "#6b7280", paddingLeft: "32px" }}>
            Marque a caixa acima para liberar o formulário de cadastro.
          </p>
        )}
      </div>

      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          opacity: accepted ? 1 : 0.45,
          pointerEvents: accepted ? "auto" : "none",
          transition: "opacity 0.2s",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/inicio"
          forceRedirectUrl="/inicio"
          appearance={{
            elements: {
              rootBox: { width: "100%", maxWidth: "420px" },
              cardBox: { width: "100%", maxWidth: "420px" },
            },
          }}
        />
      </div>
    </main>
  );
}
