"use client";
import AppShell from "../components/AppShell";
import { useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function ProfissionalPage() {
  const { user } = useUser();
  const [stats, setStats] = useState(null);
  const [planoInfo, setPlanoInfo] = useState({
    plano: "gratuito",
    free_beta: true,
    billing_visible: false,
  });

  useEffect(() => {
    fetch("/api/admin-stats").then((r) => r.json()).then((d) => setStats(d.totals)).catch(() => {});
    fetch("/api/plano")
      .then((r) => r.json())
      .then((d) =>
        setPlanoInfo({
          plano: d.plano || "gratuito",
          free_beta: Boolean(d.free_beta),
          billing_visible: Boolean(d.billing_visible),
        })
      )
      .catch(() => {});
  }, []);

  const nome = user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "Profissional";

  const acessos = [
    { href: "/profissional/pranchas", icon: "🧠", label: "Pranchas Terapêuticas", desc: "Crie pranchas personalizadas por paciente", cor: "#C76B4A" },
    { href: "/app", icon: "🧩", label: "Prancha CAA", desc: "Prancha com Fitzgerald Key e gravação de voz", cor: "#059669" },
    { href: "/pacientes", icon: "👥", label: "Pacientes & IA", desc: "Prontuários criptografados e evolução com IA", cor: "#2563eb" },
    { href: "/diario", icon: "📓", label: "Diário ABA & QR SOS", desc: "Registro ABC de crises e cartão de emergência", cor: "#0d9488" },
    { href: "/agenda", icon: "📅", label: "Agenda", desc: "Agendamentos, sessões e exportação .ics", cor: "#0284c7" },
    { href: "/pranchoteca", icon: "📚", label: "Pranchoteca", desc: "Pranchas prontas criadas por especialistas", cor: "#d97706" },
    { href: "/atividades", icon: "🎯", label: "Atividades", desc: "Jogos terapêuticos e treino cognitivo", cor: "#dc2626" },
    { href: "/paciente", icon: "📲", label: "Modo Paciente", desc: "Tela bloqueada por PIN + cartão de crise", cor: "#059669" },
    { href: "/perfil", icon: "👤", label: "Perfil & PIN", desc: "CRFa/CRP, assinatura digital e PIN de saída", cor: "#374151" },
  ];

  const recursosAvancados = [
    { icon: "🤖", label: "Análise Clínica com IA (Llama 3.3)", desc: "Resumo das sessões com pseudonimização LGPD" },
    { icon: "📄", label: "Relatório PDF Assinado", desc: "Prontuário conforme Resolução CFFa 777/2025" },
    { icon: "🖼️", label: "Pictogramas exclusivos com IA", desc: "Crie figuras únicas salvas direto na nuvem" },
  ];

  const isLiberado = planoInfo.free_beta || ["pro", "clinica", "instituicao", "admin"].includes(planoInfo.plano);

  return (
    <AppShell>
      <div style={{ maxWidth: "940px", margin: "0 auto", padding: "28px 20px", fontFamily: "system-ui,sans-serif" }}>
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#1B2D5B", margin: "0 0 6px" }}>
            Olá, {nome} 👋
          </h1>
          <p style={{ color: "#4b5563", margin: 0, fontSize: "15px", lineHeight: 1.5 }}>
            Área clínica para criar pranchas, acompanhar pacientes, registrar sessões e compartilhar recursos terapêuticos.
            {planoInfo.free_beta ? (
              <span style={{ marginLeft: "8px", background: "#dcfce7", color: "#166534", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>
                ✨ Fase Gratuita · Tudo Liberado
              </span>
            ) : isLiberado ? (
              <span style={{ marginLeft: "8px", background: "#f0fdf4", color: "#166534", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>
                ✅ Plano {planoInfo.plano}
              </span>
            ) : (
              <span style={{ marginLeft: "8px", background: "#fef9c3", color: "#854d0e", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>
                Plano Gratuito
              </span>
            )}
          </p>
        </div>

        {stats && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px", marginBottom: "28px" }}>
            {[
              { label: "Pacientes", val: stats.patients || 0, icon: "👥" },
              { label: "Sessões", val: stats.sessions || 0, icon: "📋" },
              { label: "Cards", val: stats.cards || 0, icon: "🧩" },
            ].map((s) => (
              <div key={s.label} style={{ background: "white", borderRadius: "14px", border: "1px solid #e5e7eb", padding: "16px", textAlign: "center" }}>
                <div style={{ fontSize: "24px", marginBottom: "4px" }}>{s.icon}</div>
                <div style={{ fontSize: "26px", fontWeight: "800", color: "#1B2D5B" }}>{s.val}</div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: "16px", fontWeight: "800", color: "#1B2D5B", margin: "0 0 14px" }}>Acesso rápido</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: "14px", marginBottom: "28px" }}>
          {acessos.map((a) => (
            <Link key={a.href} href={a.href} style={{ textDecoration: "none" }}>
              <div
                style={{
                  background: "white",
                  borderRadius: "14px",
                  border: "1px solid #e5e7eb",
                  padding: "16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  transition: "border-color 0.2s",
                  cursor: "pointer",
                }}
              >
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: a.cor + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>
                  {a.icon}
                </div>
                <div>
                  <div style={{ fontWeight: "700", fontSize: "14px", color: "#1B2D5B" }}>{a.label}</div>
                  <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>{a.desc}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div style={{ background: isLiberado ? "#f0fdf4" : "#f9fafb", border: `1px solid ${isLiberado ? "#bbf7d0" : "#e5e7eb"}`, borderRadius: "16px", padding: "22px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: "800", color: "#1B2D5B", margin: 0 }}>
              {planoInfo.free_beta
                ? "✅ Recursos avançados liberados gratuitamente na validação"
                : isLiberado
                ? "✅ Recursos Pro ativos"
                : "🔒 Recursos Pro"}
            </h2>
            {!isLiberado && planoInfo.billing_visible && (
              <Link href="/planos" style={{ background: "#C76B4A", color: "white", padding: "8px 18px", borderRadius: "8px", textDecoration: "none", fontSize: "13px", fontWeight: "700" }}>
                Ver planos →
              </Link>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: "12px" }}>
            {recursosAvancados.map((b) => (
              <div key={b.label} style={{ background: "white", borderRadius: "12px", border: "1px solid #e5e7eb", padding: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <span style={{ fontSize: "18px" }}>{b.icon}</span>
                  <span style={{ fontWeight: "700", fontSize: "13.5px", color: "#1B2D5B" }}>{b.label}</span>
                </div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
