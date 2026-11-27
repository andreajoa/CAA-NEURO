"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;
const BILLING_UI_ENABLED = process.env.NEXT_PUBLIC_BILLING_UI_ENABLED === "true";

const PLANOS = [
  {
    id: "familia",
    nome: "Família & Pessoal",
    precoMensal: "R$ 19,90",
    precoAnual: "R$ 15,90",
    anualTotal: "R$ 190,80/ano",
    desc: "Para pessoas neurodivergentes, pais e cuidadores",
    cor: "#0d9488",
    features: [
      "Prancha CAA offline + voz própria dos pais",
      "Modo Paciente bloqueado por PIN + QR de Emergência",
      "Rotina visual TDAH/AuDHD + tarefas recorrentes",
      "Assistente IA (Llama 3.3) + Timer com som calmo",
      "Diário de Crises ABA + Controle de Medicação",
      "Funciona no celular, tablet e computador",
    ],
  },
  {
    id: "individual",
    nome: "Profissional",
    precoMensal: "R$ 35",
    precoAnual: "R$ 28",
    anualTotal: "R$ 336/ano",
    desc: "Para fonoaudiólogos, psicólogos, TOs e neuropsicopedagogos",
    cor: "#C76B4A",
    destaque: true,
    features: [
      "Tudo do plano Família & Pessoal",
      "Até 50 pacientes com prontuário criptografado",
      "Relatórios PDF assinados (Res. CFFa 777/2025)",
      "Análise clínica com IA pseudonimizada (LGPD)",
      "Pranchas terapêuticas compartilháveis por link",
      "Agenda clínica + Exportação Excel/CSV",
    ],
  },
  {
    id: "clinica",
    nome: "Clínica",
    precoMensal: "R$ 149",
    precoAnual: "R$ 119",
    anualTotal: "R$ 1.428/ano",
    desc: "Para clínicas multidisciplinares e consultórios",
    cor: "#2563eb",
    features: [
      "Até 5 profissionais na mesma equipe",
      "Até 200 pacientes compartilhados",
      "Tudo do plano Profissional",
      "Pranchas e prontuários integrados por equipe",
      "Painel administrativo da clínica",
      "Convites por e-mail para terapeutas",
    ],
  },
  {
    id: "instituicao",
    nome: "Instituição",
    precoMensal: "R$ 399",
    precoAnual: "R$ 319",
    anualTotal: "R$ 3.828/ano",
    desc: "Para escolas, APAEs, centros e prefeituras",
    cor: "#0891b2",
    features: [
      "Até 20 profissionais + pacientes ilimitados",
      "Tudo do plano Clínica",
      "Relatórios consolidados de impacto",
      "DPA / documentação LGPD institucional",
      "Suporte prioritário e onboarding da equipe",
    ],
  },
];

export default function Planos() {
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [loading, setLoading] = useState<string | null>(null);
  const [checkoutPlano, setCheckoutPlano] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  const checkoutOptions = useMemo(() => (clientSecret ? { clientSecret } : undefined), [clientSecret]);

  async function assinar(planoId: string) {
    setErrorMsg("");
    if (!stripePromise) {
      setErrorMsg("Stripe ainda não configurado neste ambiente.");
      return;
    }

    setLoading(planoId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plano: planoId, interval, embedded: true }),
      });
      const d = await res.json();
      if (d.clientSecret) {
        setCheckoutPlano(planoId);
        setClientSecret(d.clientSecret);
        setTimeout(() => document.getElementById("checkout-wrapper")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      } else if (d.url) {
        window.location.href = d.url;
      } else {
        setErrorMsg(d.error || "Não foi possível iniciar o checkout.");
      }
    } catch {
      setErrorMsg("Erro ao conectar com o servidor.");
    }
    setLoading(null);
  }

  function fecharCheckout() {
    setClientSecret(null);
    setCheckoutPlano(null);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F2E8E1", fontFamily: "system-ui" }}>
      <div style={{ background: "#1B2D5B", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "#E8B4A8", fontWeight: "800", fontSize: "20px" }}>CAA Neuro</span>
        <button
          onClick={() => router.push("/app")}
          style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "white", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}
        >
          ← Voltar ao app
        </button>
      </div>

      <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "40px 20px" }}>
        {!BILLING_UI_ENABLED && (
          <div style={{ background: "#dcfce7", border: "1px solid #86efac", color: "#14532d", borderRadius: "16px", padding: "18px 22px", marginBottom: "28px", textAlign: "center" }}>
            <div style={{ fontWeight: "900", fontSize: "16px", marginBottom: "4px" }}>
              ✨ Fase Aberta de Validação — 100% Gratuito Agora
            </div>
            <div style={{ fontSize: "13.5px", lineHeight: 1.5 }}>
              Todos os recursos de TEA, TDAH, AuDHD, CAA e Clínica estão liberados sem custo enquanto coletamos seu feedback. Não é necessário assinar nada agora!
            </div>
          </div>
        )}

        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ fontSize: "34px", fontWeight: "900", color: "#1B2D5B", marginBottom: "10px" }}>Planos CAA Neuro</h1>
          <p style={{ color: "#4b5563", fontSize: "15px", marginBottom: "20px" }}>
            Preços justos pensados para famílias brasileiras, profissionais autônomos e clínicas.
          </p>

          <div style={{ display: "inline-flex", background: "white", padding: "4px", borderRadius: "999px", border: "1px solid #d1d5db", gap: "4px" }}>
            <button
              onClick={() => setInterval("month")}
              style={{
                padding: "8px 18px",
                borderRadius: "999px",
                border: "none",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "13px",
                background: interval === "month" ? "#1B2D5B" : "transparent",
                color: interval === "month" ? "white" : "#4b5563",
              }}
            >
              Mensal
            </button>
            <button
              onClick={() => setInterval("year")}
              style={{
                padding: "8px 18px",
                borderRadius: "999px",
                border: "none",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "13px",
                background: interval === "year" ? "#1B2D5B" : "transparent",
                color: interval === "year" ? "white" : "#4b5563",
              }}
            >
              Anual <span style={{ color: interval === "year" ? "#E8B4A8" : "#059669" }}>(-20%)</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "12px", padding: "12px 16px", marginBottom: "20px", textAlign: "center", fontSize: "14px", fontWeight: "600" }}>
            {errorMsg}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "18px" }}>
          {PLANOS.map((p) => (
            <div
              key={p.id}
              style={{
                background: "white",
                borderRadius: "20px",
                border: `2px solid ${checkoutPlano === p.id ? p.cor : p.destaque ? p.cor : "#e5e7eb"}`,
                padding: "26px 22px",
                position: "relative",
                boxShadow: p.destaque ? `0 8px 32px ${p.cor}22` : "0 2px 8px rgba(0,0,0,0.05)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {p.destaque && (
                <div style={{ position: "absolute", top: "-13px", left: "50%", transform: "translateX(-50%)", background: p.cor, color: "white", padding: "4px 16px", borderRadius: "999px", fontSize: "12px", fontWeight: "700", whiteSpace: "nowrap" }}>
                  Mais popular
                </div>
              )}
              <div style={{ fontSize: "12px", fontWeight: "800", color: p.cor, marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {p.nome}
              </div>
              <div style={{ fontSize: "34px", fontWeight: "900", color: "#1B2D5B", marginBottom: "2px" }}>
                {interval === "year" ? p.precoAnual : p.precoMensal}
                <span style={{ fontSize: "14px", fontWeight: "500", color: "#6b7280" }}>/mês</span>
              </div>
              {interval === "year" && (
                <div style={{ fontSize: "12px", color: "#059669", fontWeight: "700", marginBottom: "6px" }}>
                  Cobrado {p.anualTotal}
                </div>
              )}
              <div style={{ color: "#6b7280", fontSize: "13px", marginBottom: "18px", minHeight: "36px" }}>{p.desc}</div>

              <button
                onClick={() => (checkoutPlano === p.id ? fecharCheckout() : assinar(p.id))}
                disabled={loading === p.id}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "12px",
                  border: "none",
                  background: checkoutPlano === p.id ? "#6b7280" : p.cor,
                  color: "white",
                  fontWeight: "700",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginBottom: "20px",
                  opacity: loading === p.id ? 0.7 : 1,
                }}
              >
                {loading === p.id ? "Aguarde..." : checkoutPlano === p.id ? "✕ Fechar" : BILLING_UI_ENABLED ? "Assinar agora" : "Grátis na validação (Admin: testar)"}
              </button>

              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "9px" }}>
                {p.features.map((f, i) => (
                  <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "13px", color: "#374151", lineHeight: 1.4 }}>
                    <span style={{ color: p.cor, fontWeight: "800", flexShrink: 0 }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {clientSecret && checkoutOptions && stripePromise && (
          <div id="checkout-wrapper" style={{ marginTop: "36px", background: "white", borderRadius: "20px", border: "2px solid #e5e7eb", padding: "28px", boxShadow: "0 8px 32px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#1B2D5B", margin: 0 }}>
                Finalizar assinatura — {PLANOS.find((p) => p.id === checkoutPlano)?.nome}
              </h2>
              <button onClick={fecharCheckout} style={{ background: "#f3f4f6", border: "none", borderRadius: "8px", padding: "8px 14px", cursor: "pointer", fontSize: "13px", color: "#374151" }}>
                ✕ Cancelar
              </button>
            </div>
            <EmbeddedCheckoutProvider key={clientSecret} stripe={stripePromise} options={checkoutOptions}>
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        )}

        <p style={{ textAlign: "center", marginTop: "28px", color: "#6b7280", fontSize: "13px" }}>
          Pagamento seguro via Stripe · Cancele quando quiser · Sem fidelidade
        </p>
      </div>
    </div>
  );
}
