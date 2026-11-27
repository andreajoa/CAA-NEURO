"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import Onboarding from "./Onboarding";
import FeedbackWidget from "./FeedbackWidget";
import { loadUserModePrefsSync } from "../../lib/offlineStore";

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

const GROUPS_BASE = {
  tdah: {
    id: "tdah",
    title: "Rotina, Foco & IA (TDAH / AuDHD)",
    items: [
      { href: "/rotina", icon: "🗓️", label: "Rotina Visual", short: "Rotina" },
      { href: "/assistente", icon: "✨", label: "Assistente IA", short: "IA" },
      { href: "/foco", icon: "🎧", label: "Foco & Sons", short: "Foco" },
      { href: "/bem-estar", icon: "💊", label: "Medicação & Humor", short: "Saúde" },
      { href: "/sos", icon: "🆘", label: "SOS Calma", short: "SOS" },
    ],
  },
  comunicacao: {
    id: "comunicacao",
    title: "Comunicação (CAA & TEA)",
    items: [
      { href: "/app", icon: "🧩", label: "Prancha CAA", short: "Prancha" },
      { href: "/paciente", icon: "📲", label: "Modo Paciente", short: "Paciente" },
      { href: "/diario", icon: "📓", label: "Diário ABA & QR", short: "Diário" },
      { href: "/pranchoteca", icon: "📚", label: "Pranchoteca", short: "Biblioteca" },
      { href: "/atividades", icon: "🎯", label: "Atividades", short: "Jogos" },
    ],
  },
  clinica: {
    id: "clinica",
    title: "Clínica & Terapia",
    items: [
      { href: "/profissional", icon: "🏠", label: "Painel Clínico", short: "Clínica" },
      { href: "/profissional/pranchas", icon: "🧠", label: "Pranchas Terapêuticas", short: "Terapia" },
      { href: "/pacientes", icon: "👥", label: "Pacientes & IA", short: "Pacientes" },
      { href: "/agenda", icon: "📅", label: "Agenda", short: "Agenda" },
    ],
  },
  conta: {
    id: "conta",
    title: "Conta",
    items: [
      { href: "/perfil", icon: "👤", label: "Perfil & PIN", short: "Perfil" },
      ...(BILLING_UI_ENABLED ? [{ href: "/planos", icon: "⭐", label: "Planos", short: "Planos" }] : []),
    ],
  },
};

export default function AppShell({ children }) {
  const path = usePathname();
  const [sideOpen, setSideOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [modePrefs, setModePrefs] = useState({ app_mode: "familia", age_group: "crianca", neuro_focus: "tea" });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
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
      if (e?.detail) {
        setModePrefs((prev) => ({ ...prev, ...e.detail }));
      }
    };
    window.addEventListener("caa-mode-changed", onModeChange);
    return () => {
      mq.removeEventListener("change", handler);
      window.removeEventListener("caa-mode-changed", onModeChange);
    };
  }, []);

  useEffect(() => {
    setSideOpen(false);
  }, [path]);

  const activeMode = modePrefs.app_mode || "familia";
  const activeFocus = modePrefs.neuro_focus || "tea";

  const visibleGroups = useMemo(() => {
    if (activeMode === "profissional") {
      return [GROUPS_BASE.clinica, GROUPS_BASE.comunicacao, GROUPS_BASE.tdah, GROUPS_BASE.conta];
    }
    if (activeMode === "pessoal" || activeFocus === "tdah" || activeFocus === "audhd") {
      return [
        GROUPS_BASE.tdah,
        GROUPS_BASE.comunicacao,
        { ...GROUPS_BASE.clinica, title: "Área Clínica (opcional)" },
        GROUPS_BASE.conta,
      ];
    }
    return [
      GROUPS_BASE.comunicacao,
      GROUPS_BASE.tdah,
      { ...GROUPS_BASE.clinica, title: "Área Clínica (opcional)" },
      GROUPS_BASE.conta,
    ];
  }, [activeMode, activeFocus]);

  const mobileBottomNav = useMemo(() => {
    if (activeMode === "profissional") {
      return [
        { href: "/profissional", icon: "🏠", short: "Clínica" },
        { href: "/app", icon: "🧩", short: "Prancha" },
        { href: "/pacientes", icon: "👥", short: "Pacientes" },
        { href: "/rotina", icon: "🗓️", short: "Rotina" },
        { href: "/agenda", icon: "📅", short: "Agenda" },
      ];
    }
    if (activeMode === "pessoal" || activeFocus === "tdah" || activeFocus === "audhd") {
      return [
        { href: "/rotina", icon: "🗓️", short: "Rotina" },
        { href: "/assistente", icon: "✨", short: "IA" },
        { href: "/foco", icon: "🎧", short: "Foco" },
        { href: "/app", icon: "🧩", short: "Prancha" },
        { href: "/sos", icon: "🆘", short: "SOS" },
      ];
    }
    return [
      { href: "/app", icon: "🧩", short: "Prancha" },
      { href: "/rotina", icon: "🗓️", short: "Rotina" },
      { href: "/paciente", icon: "📲", short: "Paciente" },
      { href: "/diario", icon: "📓", short: "Diário" },
      { href: "/sos", icon: "🆘", short: "SOS" },
    ];
  }, [activeMode, activeFocus]);

  const isActive = (href) => {
    if (href === "/app") return path === "/app";
    if (href === "/profissional") return path === "/profissional";
    return path.startsWith(href);
  };

  const modeBadge = MODE_LABELS[activeMode] || MODE_LABELS.familia;
  const ageBadge = AGE_LABELS[modePrefs.age_group] || "";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F2E8E1", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {sideOpen && isMobile && (
        <div
          onClick={() => setSideOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 40, backdropFilter: "blur(2px)" }}
        />
      )}

      <aside
        style={{
          position: isMobile ? "fixed" : "sticky",
          top: 0,
          left: 0,
          height: "100vh",
          width: 242,
          background: "#1B2D5B",
          display: "flex",
          flexDirection: "column",
          zIndex: 50,
          transform: isMobile && !sideOpen ? "translateX(-242px)" : "translateX(0)",
          transition: "transform 0.25s cubic-bezier(.4,0,.2,1)",
          flexShrink: 0,
        }}
      >
        <div style={{ padding: "18px 16px 12px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
            <img
              src="/logo.png"
              alt="CAA Neuro"
              style={{ height: "38px", width: "auto", objectFit: "contain", filter: "brightness(0) invert(1)" }}
            />
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("caa-open-onboarding"))}
            style={{
              marginTop: "10px",
              width: "100%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(232,180,168,0.3)",
              borderRadius: "10px",
              padding: "7px 10px",
              color: "#E8B4A8",
              fontSize: "12px",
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
            <span style={{ fontSize: "10px", opacity: 0.85 }}>Trocar</span>
          </button>
        </div>

        <nav style={{ flex: 1, overflowY: "auto", padding: "10px 10px" }}>
          {visibleGroups.map((group) => (
            <div key={group.id} style={{ marginBottom: "10px" }}>
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: "800",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "rgba(255,255,255,0.4)",
                  padding: "6px 10px 4px",
                }}
              >
                {group.title}
              </div>
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "8.5px 12px",
                      borderRadius: "10px",
                      marginBottom: "2px",
                      textDecoration: "none",
                      background: active ? "rgba(232,180,168,0.16)" : "transparent",
                      color: active ? "#E8B4A8" : "rgba(255,255,255,0.74)",
                      fontWeight: active ? "700" : "500",
                      fontSize: "13.5px",
                      transition: "all 0.15s",
                      borderLeft: active ? "3px solid #E8B4A8" : "3px solid transparent",
                    }}
                  >
                    <span style={{ fontSize: "15.5px", width: "20px", textAlign: "center" }}>{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div style={{ padding: "12px 14px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {!BILLING_UI_ENABLED && (
            <div
              style={{
                marginBottom: "10px",
                background: "rgba(78,201,160,0.14)",
                border: "1px solid rgba(78,201,160,0.35)",
                borderRadius: "8px",
                padding: "6px 8px",
                fontSize: "11px",
                color: "#a7f3d0",
                lineHeight: 1.35,
              }}
            >
              ✨ <strong>Fase Gratuita</strong> — tudo liberado para validação!
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <UserButton afterSignOutUrl="/" />
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)" }}>Minha conta</span>
          </div>
        </div>
      </aside>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, paddingBottom: isMobile ? "72px" : 0 }}>
        {isMobile && (
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 30,
              background: "#1B2D5B",
              color: "white",
              padding: "0 14px",
              height: "54px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >
            <button
              onClick={() => setSideOpen((s) => !s)}
              aria-label="Abrir menu"
              style={{ background: "none", border: "none", color: "white", fontSize: "22px", cursor: "pointer", padding: "6px", lineHeight: 1 }}
            >
              ☰
            </button>
            <span style={{ fontWeight: "800", fontSize: "16px", color: "#E8B4A8" }}>CAA Neuro</span>
            <UserButton afterSignOutUrl="/" />
          </header>
        )}

        <main style={{ flex: 1, overflowY: "auto" }}>{children}</main>
      </div>

      {isMobile && (
        <nav
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 30,
            background: "#1B2D5B",
            display: "flex",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            minHeight: "64px",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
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
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "2px",
                  textDecoration: "none",
                  color: active ? "#E8B4A8" : "rgba(255,255,255,0.55)",
                  fontSize: "10.5px",
                  fontWeight: active ? "700" : "500",
                  background: active ? "rgba(232,180,168,0.12)" : "transparent",
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontSize: "18px" }}>{item.icon}</span>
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
