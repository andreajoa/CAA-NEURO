"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import AppShell from "../components/AppShell";
import DinoCompanionCard from "../components/DinoCompanionCard";
import { loadUserModePrefsSync } from "../../lib/offlineStore";
import { loadDinoState, markStarterStep } from "../../lib/dinoBuddy";

const ROLE_META = {
  pessoal: { icon: "🧠", label: "Para mim (TDAH / TEA / AuDHD)" },
  familia: { icon: "💛", label: "Família & Cuidador" },
  profissional: { icon: "🩺", label: "Profissional / Clínica" },
};

const AGE_META = {
  crianca: "Criança (2–11)",
  adolescente: "Adolescente (12–17)",
  adulto: "Adulto (18+)",
  idoso: "Idoso (60+)",
};

export default function InicioHubPage() {
  const { user } = useUser();
  const [prefs, setPrefs] = useState({ app_mode: "familia", age_group: "crianca", neuro_focus: "tea" });
  const [visited, setVisited] = useState([]);

  useEffect(() => {
    const local = loadUserModePrefsSync();
    if (local) {
      setPrefs((p) => ({
        app_mode: local.app_mode || p.app_mode,
        age_group: local.age_group || p.age_group,
        neuro_focus: local.neuro_focus || p.neuro_focus,
      }));
    }
    setVisited(loadDinoState().visitedSteps || []);

    const onMode = (e) => {
      if (e?.detail) setPrefs((p) => ({ ...p, ...e.detail }));
    };
    const onDino = (e) => {
      if (e?.detail?.visitedSteps) setVisited(e.detail.visitedSteps);
    };
    window.addEventListener("caa-mode-changed", onMode);
    window.addEventListener("caa-dino-updated", onDino);
    return () => {
      window.removeEventListener("caa-mode-changed", onMode);
      window.removeEventListener("caa-dino-updated", onDino);
    };
  }, []);

  const firstName =
    user?.firstName ||
    user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    "bem-vindo(a)";

  const role = prefs.app_mode || "familia";
  const focus = prefs.neuro_focus || "tea";

  const starterSteps = useMemo(() => {
    if (role === "profissional") {
      return [
        { id: "pacientes", num: "1", title: "Cadastre seu primeiro paciente", desc: "Prontuário criptografado (AES-256) com evolução e PDF.", href: "/pacientes" },
        { id: "pranchas-ter", num: "2", title: "Monte uma prancha terapêutica", desc: "Personalize cards e envie por link para a família.", href: "/profissional/pranchas" },
        { id: "atividades", num: "3", title: "Teste um jogo terapêutico", desc: "As pontuações já salvam no gráfico do paciente.", href: "/atividades" },
      ];
    }
    if (role === "pessoal" || focus === "tdah" || focus === "audhd") {
      return [
        { id: "assistente", num: "1", title: "Descarregue sua mente por voz", desc: "Fale o que está na cabeça e a IA organiza seu dia.", href: "/assistente" },
        { id: "rotina", num: "2", title: "Monte sua rotina sem culpa", desc: "Escolha sua bateria de energia e ative lembretes suaves.", href: "/rotina" },
        { id: "foco", num: "3", title: "Experimente 5 min de Ruído Marrom", desc: "Timer visual + som calmo 100% offline para destravar.", href: "/foco" },
      ];
    }
    return [
      { id: "caa", num: "1", title: "Toque na Prancha CAA", desc: "Fale frases naturais ou grave a voz da família nos cards.", href: "/app" },
      { id: "rotina", num: "2", title: "Crie as Missões do Dia", desc: "Rotina visual com estrelas e lembretes para criança.", href: "/rotina" },
      { id: "diario", num: "3", title: "Gere o QR Code de Emergência", desc: "Ficha segura para crachá/mochila + Diário de Crises ABA.", href: "/diario" },
    ];
  }, [role, focus]);

  const worlds = useMemo(() => {
    const caaCard = {
      id: "caa",
      badge: "Comunicação · Autismo & Fala",
      badgeBg: "#EFF6FF",
      badgeColor: "#1D4ED8",
      accent: "#2563EB",
      icon: "🧩",
      title: "Falar & Comunicar (CAA)",
      desc: "Prancha com voz natural, gravação da voz dos pais, fotos reais e tela segura bloqueada por PIN.",
      primary: { href: "/app", label: "Abrir Prancha CAA →" },
      secondary: [
        { href: "/paciente", label: "🔒 Modo Paciente" },
        { href: "/diario", label: "📓 Diário ABA & QR" },
      ],
    };

    const tdahCard = {
      id: "tdah",
      badge: "Dia a Dia · TDAH & AuDHD",
      badgeBg: "#FFFBEB",
      badgeColor: "#B45309",
      accent: "#C76B4A",
      icon: "⚡",
      title: "Rotina, IA & Foco Calmo",
      desc: "Organize o dia pela sua energia, quebre tarefas difíceis com IA por voz e foque com Ruído Marrom offline.",
      primary: { href: "/rotina", label: "Abrir Rotina Visual →" },
      secondary: [
        { href: "/assistente", label: "✨ Assistente IA" },
        { href: "/foco", label: "🎧 Timer & Ruído Marrom" },
      ],
    };

    const careCard = {
      id: "calma",
      badge: "Cuidado · Emoções & Crises",
      badgeBg: "#F0FDFA",
      badgeColor: "#0F766E",
      accent: "#0D9488",
      icon: "💚",
      title: "Bem-estar, Medicação & SOS",
      desc: "Acompanhe a curva estimada da medicação TDAH, registre emoções ou abra a tela calma de SOS.",
      primary: { href: "/bem-estar", label: "Medicação & Emoções →" },
      secondary: [
        { href: "/sos", label: "🆘 SOS Crise" },
        { href: "/atividades", label: "🎯 Jogos" },
      ],
    };

    const clinicCard = {
      id: "clinica",
      badge: "Clínica · Profissionais & Escolas",
      badgeBg: "#F1F5F9",
      badgeColor: "#1B2D5B",
      accent: "#1B2D5B",
      icon: "🩺",
      title: "Pacientes, Prontuário & PDF",
      desc: "Prontuários criptografados (LGPD), análise com IA, pranchas por link, agenda e relatório CFFa 777/2025.",
      primary: { href: "/pacientes", label: "Abrir Pacientes →" },
      secondary: [
        { href: "/profissional/pranchas", label: "🧠 Pranchas Terapêuticas" },
        { href: "/agenda", label: "📅 Agenda" },
      ],
    };

    if (role === "profissional") return [clinicCard, caaCard, tdahCard, careCard];
    if (role === "pessoal" || focus === "tdah" || focus === "audhd") return [tdahCard, careCard, caaCard];
    return [caaCard, tdahCard, careCard];
  }, [role, focus]);

  const roleInfo = ROLE_META[role] || ROLE_META.familia;
  const ageLabel = AGE_META[prefs.age_group] || "";

  return (
    <AppShell>
      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "clamp(18px, 4vw, 32px) clamp(14px, 4vw, 22px) 64px" }}>
        {/* ── 1. BOAS-VINDAS CLEAN E ESPAÇADAS ── */}
        <header
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "32px",
          }}
        >
          <div>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "#0D9488", marginBottom: "6px" }}>
              {roleInfo.icon} {roleInfo.label}
              {ageLabel ? ` · ${ageLabel}` : ""}
            </div>
            <h1 style={{ margin: "0 0 8px", fontSize: "clamp(26px, 4vw, 34px)", fontWeight: "900", color: "#1B2D5B", letterSpacing: "-0.03em" }}>
              Olá, {firstName} 👋
            </h1>
            <p style={{ margin: 0, fontSize: "15.5px", color: "#405074", maxWidth: "54ch", lineHeight: 1.55 }}>
              Tudo está separado em áreas claras para você ir no seu ritmo. Escolha abaixo o que precisa agora.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("caa-open-onboarding"))}
            style={{
              background: "white",
              border: "1.5px solid rgba(27,45,91,0.22)",
              color: "#1B2D5B",
              borderRadius: "14px",
              padding: "11px 18px",
              fontSize: "13.5px",
              fontWeight: "800",
              cursor: "pointer",
            }}
          >
            🔄 Trocar perfil / idade
          </button>
        </header>

        {/* ── 2. COMO COMEÇAR (3 PASSOS VISUAIS SUPER CLAROS) ── */}
        <section style={{ marginBottom: "36px" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "14px", flexWrap: "wrap", gap: "8px" }}>
            <h2 style={{ margin: 0, fontSize: "17px", fontWeight: "900", color: "#1B2D5B" }}>
              🧭 Por onde começar (3 passos simples)
            </h2>
            <span style={{ fontSize: "12.5px", color: "#64748b", fontWeight: "600" }}>
              Toque em qualquer passo para experimentar
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "16px" }}>
            {starterSteps.map((step) => {
              const done = visited.includes(step.id);
              return (
                <Link
                  key={step.id}
                  href={step.href}
                  onClick={() => markStarterStep(step.id)}
                  style={{
                    textDecoration: "none",
                    background: done ? "#F0FDF4" : "white",
                    border: `1.5px solid ${done ? "#86EFAC" : "rgba(27,45,91,0.12)"}`,
                    borderRadius: "18px",
                    padding: "20px",
                    display: "flex",
                    gap: "14px",
                    alignItems: "flex-start",
                    boxShadow: "0 4px 16px rgba(27,45,91,0.04)",
                  }}
                >
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "10px",
                      background: done ? "#16A34A" : "#1B2D5B",
                      color: "white",
                      fontWeight: "900",
                      fontSize: "15px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {done ? "✓" : step.num}
                  </div>
                  <div>
                    <div style={{ fontWeight: "800", fontSize: "15px", color: "#1B2D5B", marginBottom: "4px" }}>
                      {step.title}
                    </div>
                    <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.48 }}>{step.desc}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── 3. GRANDES ÁREAS DO APP (ESPAÇOSAS E SEM CONFUSÃO) ── */}
        <section style={{ marginBottom: "36px" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: "17px", fontWeight: "900", color: "#1B2D5B" }}>
            ✨ Escolha sua área
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: "20px" }}>
            {worlds.map((w) => (
              <div
                key={w.id}
                style={{
                  background: "white",
                  borderRadius: "24px",
                  border: "1.5px solid rgba(27,45,91,0.1)",
                  padding: "26px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "18px",
                  boxShadow: "0 10px 28px rgba(27,45,91,0.05)",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                    <span
                      style={{
                        background: w.badgeBg,
                        color: w.badgeColor,
                        padding: "5px 12px",
                        borderRadius: "999px",
                        fontSize: "11.5px",
                        fontWeight: "800",
                      }}
                    >
                      {w.badge}
                    </span>
                    <span style={{ fontSize: "28px" }}>{w.icon}</span>
                  </div>

                  <h3 style={{ margin: "0 0 8px", fontSize: "21px", fontWeight: "900", color: "#1B2D5B", letterSpacing: "-0.02em" }}>
                    {w.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: "14.5px", color: "#475569", lineHeight: 1.58 }}>
                    {w.desc}
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <Link
                    href={w.primary.href}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: w.accent,
                      color: "white",
                      textDecoration: "none",
                      borderRadius: "14px",
                      padding: "13px 18px",
                      fontWeight: "800",
                      fontSize: "15px",
                    }}
                  >
                    {w.primary.label}
                  </Link>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    {w.secondary.map((s) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          color: "#1B2D5B",
                          textDecoration: "none",
                          borderRadius: "12px",
                          padding: "10px 8px",
                          fontWeight: "700",
                          fontSize: "12.5px",
                          textAlign: "center",
                        }}
                      >
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 4. COMPANHEIRO DINOSSAURO EVOLUTIVO (ZERO CULPA) ── */}
        <section>
          <DinoCompanionCard />
        </section>
      </div>
    </AppShell>
  );
}
