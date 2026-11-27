"use client";

import { useState } from "react";
import Link from "next/link";

/**
 * Clean, calm, spacious header used across all internal app screens.
 * Gives immediate clarity ("what is this screen for?") and an optional
 * collapsible 3-step guide so nothing feels cramped or confusing.
 */
export default function PageIntro({
  badge = "",
  badgeColor = "#0f766e",
  badgeBg = "#ecfdf5",
  title = "",
  subtitle = "",
  steps = [],
  backHref = "/inicio",
  backLabel = "← Início",
  rightAction = null,
}) {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <header
      style={{
        marginBottom: 28,
        paddingBottom: 22,
        borderBottom: "1px solid #eef2f7",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 10,
            }}
          >
            {backHref && (
              <Link
                href={backHref}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#64748b",
                  textDecoration: "none",
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                {backLabel}
              </Link>
            )}
            {badge && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: badgeColor,
                  background: badgeBg,
                  padding: "4px 12px",
                  borderRadius: 999,
                  letterSpacing: "0.02em",
                }}
              >
                {badge}
              </span>
            )}
          </div>

          <h1
            style={{
              fontSize: "clamp(24px, 3vw, 32px)",
              fontWeight: 900,
              color: "#0f172a",
              margin: "0 0 8px",
              letterSpacing: "-0.02em",
              lineHeight: 1.18,
            }}
          >
            {title}
          </h1>

          {subtitle && (
            <p
              style={{
                fontSize: 15,
                color: "#475569",
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          {steps && steps.length > 0 && (
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              aria-expanded={showGuide}
              style={{
                padding: "9px 14px",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                background: showGuide ? "#f0f9ff" : "#ffffff",
                color: showGuide ? "#0369a1" : "#475569",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {showGuide ? "✕ Fechar guia" : "💡 Como usar esta tela"}
            </button>
          )}
          {rightAction}
        </div>
      </div>

      {showGuide && steps && steps.length > 0 && (
        <div
          style={{
            marginTop: 18,
            padding: "18px 20px",
            borderRadius: 16,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          {steps.map((step, idx) => (
            <div key={idx} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  background: "#0f172a",
                  color: "#ffffff",
                  fontSize: 12,
                  fontWeight: 900,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {idx + 1}
              </span>
              <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.5 }}>
                {step}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
