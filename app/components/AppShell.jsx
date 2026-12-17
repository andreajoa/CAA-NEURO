"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import Onboarding from "./Onboarding";
import FeedbackWidget from "./FeedbackWidget";
import { loadUserModePrefsSync } from "../../lib/offlineStore";
import { startPwaReminderWatcher } from "../../lib/reminders";

const BILLING_UI_ENABLED = process.env.NEXT_PUBLIC_BILLING_UI_ENABLED === "true";

const MODE_LABELS = {
  pessoal: { icon: "🧠", label: "Para mim" },
  familia: { icon: "💛", label: "Família" },
  profissional: { icon: "🩺", label: "Profissional" },
};

const AGE_LABELS = {
  crianca: "Criança",
  adolescente: "Adolescente",
  adulto: "Adulto",
  idoso: "Idoso",
};

export default function AppShell({ children }) {
  const path = usePathname();
  const [sideOpen, setSideOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [modePrefs, setModePrefs] = useState({ app_mode: "familia", age_group: "crianca", neuro_focus: "tea" });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    setIsMobile(mq.matches);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);

    const saved = loadUserModePrefsSync();
    if (saved) {
      setModePrefs((prev) => ({
        app_mode: saved.app_mode || prev.app_mode,
        age_group: saved.age_group || prev.age_group,
        neuro_focus: saved.neuro_focus || prev.neuro_focus,
      }));
    }

    const onModeChange = (e) => {
      if (e?.detail) setModePrefs((prev) => ({ ...prev, ...e.detail }));
    };
    window.addEventListener("caa-mode-changed", onModeChange);
    const stopReminders = startPwaReminderWatcher();

    return () => {
      mq.removeEventListener("change", handler);
      window.removeEventListener("caa-mode-changed", onModeChange);
      stopReminders();
    };
  }, []);

  useEffect(() => {
    setSideOpen(false);
  }, [path]);

  const activeMode = modePrefs.app_mode || "familia";
  const activeFocus = modePrefs.neuro_focus || "tea";

  // Apenas 6 destinos principais bem espaçados — zero sobrecarga visual!
  const { primaryNav, secondaryNav } = useMemo(() => {
    if (activeMode === "profissional") {
      return {
        primaryNav: [
          { href: "/inicio", icon: "🏠", label: "Início" },
          { href: "/pacientes", icon: "👥", label: "Pacientes & IA" },
          { href: "/profissional/pranchas", icon: "🧠", label: "Pranchas Terapêuticas" },
          { href: "/app", icon: "🧩", label: "Prancha CAA" },
          { href: "/agenda", icon: "📅", label: "Agenda" },
          { href: "/atividades", icon: "🎯", label: "Atividades" },
        ],
        secondaryNav: [
          { href: "/prancha-ia", icon: "🪄", label: "Prancha com IA" },
          { href: "/profissional", icon: "📊", label: "Painel Clínico" },
          { href: "/dino", icon: "🦕", label: "Mundo do Dino (RPG)" },
          { href: "/pranchoteca", icon: "📚", label: "Pranchoteca" },
          { href: "/paciente", icon: "🔒", label: "Modo Paciente" },
          { href: "/diario", icon: "📓", label: "Diário ABA & QR" },
          { href: "/rotina", icon: "🗓️", label: "Rotina Visual" },
          { href: "/assistente", icon: "✨", label: "Assistente IA" },
          { href: "/foco", icon: "🎧", label: "Foco & Sons" },
          { href: "/bem-estar", icon: "💊", label: "Medicação & Humor" },
          { href: "/sos", icon: "🆘", label: "SOS Calma" },
          { href: "/perfil", icon: "👤", label: "Perfil & PIN" },
          ...(BILLING_UI_ENABLED ? [{ href: "/planos", icon: "⭐", label: "Planos" }] : []),
        ],
      };
    }

    if (activeMode === "pessoal" || activeFocus === "tdah" || activeFocus === "audhd") {
      return {
        primaryNav: [
          { href: "/inicio", icon: "🏠", label: "Início" },
          { href: "/rotina", icon: "🗓️", label: "Rotina Visual" },
          { href: "/assistente", icon: "✨", label: "Assistente IA" },
          { href: "/foco", icon: "🎧", label: "Foco & Sons" },
          { href: "/dino", icon: "🦕", label: "Mundo do Dino" },
          { href: "/sos", icon: "🆘", label: "SOS Calma" },
        ],
        secondaryNav: [
          { href: "/prancha-ia", icon: "🪄", label: "Prancha com IA" },
          { href: "/bem-estar", icon: "💊", label: "Medicação & Humor" },
          { href: "/app", icon: "🧩", label: "Prancha CAA" },
          { href: "/paciente", icon: "🔒", label: "Modo Paciente" },
          { href: "/diario", icon: "📓", label: "Diário & QR SOS" },
          { href: "/pranchoteca", icon: "📚", label: "Pranchoteca" },
          { href: "/atividades", icon: "🎯", label: "Atividades" },
          { href: "/perfil", icon: "👤", label: "Perfil & PIN" },
          ...(BILLING_UI_ENABLED ? [{ href: "/planos", icon: "⭐", label: "Planos" }] : []),
        ],
      };
    }

    return {
      primaryNav: [
        { href: "/inicio", icon: "🏠", label: "Início" },
        { href: "/app", icon: "🧩", label: "Prancha CAA" },
        { href: "/rotina", icon: "🗓️", label: "Missões & Rotina" },
        { href: "/dino", icon: "🦕", label: "Mundo do Dino" },
        { href: "/paciente", icon: "🔒", label: "Modo Paciente" },
        { href: "/sos", icon: "🆘", label: "SOS Calma" },
      ],
      secondaryNav: [
        { href: "/prancha-ia", icon: "🪄", label: "Prancha com IA" },
        { href: "/diario", icon: "📓", label: "Diário & QR SOS" },
        { href: "/assistente", icon: "✨", label: "Assistente IA" },
        { href: "/foco", icon: "🎧", label: "Foco & Ruído Marrom" },
        { href: "/bem-estar", icon: "💊", label: "Medicação & Humor" },
        { href: "/pranchoteca", icon: "📚", label: "Pranchoteca" },
        { href: "/atividades", icon: "🎯", label: "Jogos & Atividades" },
        { href: "/perfil", icon: "👤", label: "Perfil & PIN" },
        ...(BILLING_UI_ENABLED ? [{ href: "/planos", icon: "⭐", label: "Planos" }] : []),
      ],
    };
  }, [activeMode, activeFocus]);

  const mobileBottomNav = useMemo(() => {
    if (activeMode === "profissional") {
      return [
        { href: "/inicio", icon: "🏠", short: "Início" },
        { href: "/pacientes", icon: "👥", short: "Pacientes" },
        { href: "/app", icon: "🧩", short: "Prancha" },
        { href: "/agenda", icon: "📅", short: "Agenda" },
        { href: "/perfil", icon: "👤", short: "Perfil" },
      ];
    }
    if (activeMode === "pessoal" || activeFocus === "tdah" || activeFocus === "audhd") {
      return [
        { href: "/inicio", icon: "🏠", short: "Início" },
        { href: "/rotina", icon: "🗓️", short: "Rotina" },
        { href: "/assistente", icon: "✨", short: "IA" },
        { href: "/foco", icon: "🎧", short: "Foco" },
        { href: "/sos", icon: "🆘", short: "SOS" },
      ];
    }
    return [
      { href: "/inicio", icon: "🏠", short: "Início" },
      { href: "/app", icon: "🧩", short: "Prancha" },
      { href: "/rotina", icon: "🗓️", short: "Rotina" },
      { href: "/paciente", icon: "🔒", short: "Paciente" },
      { href: "/sos", icon: "🆘", short: "SOS" },
    ];
  }, [activeMode, activeFocus]);

  const isActive = (href) => {
    if (href === "/app") return path === "/app";
    if (href === "/inicio") return path === "/inicio";
    if (href === "/profissional") return path === "/profissional";
    return path.startsWith(href);
  };

  const modeBadge = MODE_LABELS[activeMode] || MODE_LABELS.familia;
  const ageBadge = AGE_LABELS[modePrefs.age_group] || "";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#FAF6F2", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {sideOpen && isMobile && (
        <div
          onClick={() => setSideOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 40, backdropFilter: "blur(3px)" }}
        />
      )}

      {/* ── SIDEBAR CLEAN E ESPAÇOSA ── */}
      <aside
        style={{
          position: isMobile ? "fixed" : "sticky",
          top: 0,
          left: 0,
          height: "100vh",
          width: 262,
          background: "#1B2D5B",
          display: "flex",
          flexDirection: "column",
          zIndex: 50,
          transform: isMobile && !sideOpen ? "translateX(-262px)" : "translateX(0)",
          transition: "transform 0.25s cubic-bezier(.4,0,.2,1)",
          flexShrink: 0,
        }}
      >
        <div style={{ padding: "22px 18px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <Link href="/inicio" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <img
              src="/logo.png"
              alt="CAA Neuro"
              style={{ height: "36px", width: "auto", objectFit: "contain", filter: "brightness(0) invert(1)" }}
            />
            <span style={{ color: "white", fontWeight: "900", fontSize: "17px", letterSpacing: "-0.02em" }}>
              CAA <span style={{ color: "#E8B4A8" }}>Neuro</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("caa-open-onboarding"))}
            style={{
              marginTop: "14px",
              width: "100%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(232,180,168,0.28)",
              borderRadius: "12px",
              padding: "9px 12px",
              color: "#E8B4A8",
              fontSize: "12.5px",
              fontWeight: "700",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "6px",
            }}
          >
            <span>
              {modeBadge.icon} {modeBadge.label}
              {ageBadge ? ` · ${ageBadge}` : ""}
            </span>
            <span style={{ fontSize: "11px", opacity: 0.85 }}>Trocar</span>
          </button>
        </div>

        <nav style={{ flex: 1, overflowY: "auto", padding: "16px 12px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {primaryNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 14px",
                    borderRadius: "12px",
                    textDecoration: "none",
                    background: active ? "rgba(232,180,168,0.18)" : "transparent",
                    color: active ? "#FFFFFF" : "rgba(255,255,255,0.78)",
                    fontWeight: active ? "800" : "600",
                    fontSize: "14.5px",
                    borderLeft: active ? "3px solid #E8B4A8" : "3px solid transparent",
                  }}
                >
                  <span style={{ fontSize: "18px", width: "22px", textAlign: "center" }}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                color: "rgba(255,255,255,0.58)",
                padding: "8px 14px",
                fontSize: "12.5px",
                fontWeight: "700",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>Mais ferramentas</span>
              <span>{moreOpen ? "▴" : "▾"}</span>
            </button>

            {moreOpen && (
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "6px" }}>
                {secondaryNav.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "9px 14px",
                        borderRadius: "10px",
                        textDecoration: "none",
                        background: active ? "rgba(232,180,168,0.14)" : "transparent",
                        color: active ? "#E8B4A8" : "rgba(255,255,255,0.65)",
                        fontWeight: active ? "700" : "500",
                        fontSize: "13.5px",
                      }}
                    >
                      <span style={{ fontSize: "15px", width: "20px", textAlign: "center" }}>{item.icon}</span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        <div style={{ padding: "14px 16px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {!BILLING_UI_ENABLED && (
            <div
              style={{
                marginBottom: "12px",
                background: "rgba(78,201,160,0.14)",
                border: "1px solid rgba(78,201,160,0.32)",
                borderRadius: "10px",
                padding: "8px 10px",
                fontSize: "11.5px",
                color: "#a7f3d0",
                lineHeight: 1.4,
              }}
            >
              ✨ <strong>100% Grátis</strong> na validação
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <UserButton afterSignOutUrl="/" />
            <Link href="/perfil" style={{ fontSize: "13px", color: "rgba(255,255,255,0.72)", textDecoration: "none", fontWeight: "600" }}>
              Minha conta & PIN
            </Link>
          </div>
        </div>
      </aside>

      {/* ── CONTEÚDO PRINCIPAL ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, maxWidth: "100%", paddingBottom: isMobile ? "calc(78px + env(safe-area-inset-bottom, 0px))" : 0 }}>
        {isMobile && (
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 30,
              background: "#FFFFFF",
              color: "#1B2D5B",
              padding: "env(safe-area-inset-top, 0px) 14px 0",
              minHeight: "58px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              borderBottom: "1px solid rgba(27,45,91,0.1)",
            }}
          >
            <button
              onClick={() => setSideOpen((s) => !s)}
              aria-label="Abrir menu"
              style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "10px", color: "#1B2D5B", fontSize: "20px", cursor: "pointer", padding: "6px 10px", lineHeight: 1 }}
            >
              ☰
            </button>
            <Link href="/inicio" style={{ fontWeight: "900", fontSize: "17px", color: "#1B2D5B", textDecoration: "none" }}>
              CAA <span style={{ color: "#C76B4A" }}>Neuro</span>
            </Link>
            <UserButton afterSignOutUrl="/" />
          </header>
        )}

        <main style={{ flex: 1, overflowY: "auto" }}>{children}</main>
      </div>

      {/* ── BARRA INFERIOR MOBILE (CLEAN E ESPAÇADA) ── */}
      {isMobile && (
        <nav
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 30,
            background: "#FFFFFF",
            display: "flex",
            borderTop: "1px solid rgba(27,45,91,0.12)",
            minHeight: "68px",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
            boxShadow: "0 -6px 20px rgba(27,45,91,0.06)",
          }}
        >
          {mobileBottomNav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "3px",
                  padding: "6px 2px",
                  textDecoration: "none",
                  color: active ? "#C76B4A" : "#64748b",
                  fontSize: "clamp(10px, 2.7vw, 11px)",
                  fontWeight: active ? "800" : "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <span style={{ fontSize: "20px" }}>{item.icon}</span>
                {item.short}
              </Link>
            );
          })}
        </nav>
      )}

      <Onboarding />
      <FeedbackWidget />
    </div>
  );
}
