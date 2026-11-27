export const BILLING_PLANS = {
  familia: {
    id: "familia",
    nome: "Família & Pessoal",
    desc: "Para pais, cuidadores e adultos neurodivergentes",
    cor: "#059669",
    precoMensal: "R$ 19,90",
    precoAnual: "R$ 15,90",
    totalAnual: "R$ 190,80/ano",
    maxProf: 1,
    maxPac: 5,
    priceEnvMonthly: "STRIPE_PRICE_ID_FAMILIA",
    priceEnvYearly: "STRIPE_PRICE_ID_FAMILIA_YEARLY",
    features: [
      "Prancha CAA 100% offline com voz dos pais",
      "Modo Paciente travado com PIN",
      "Modo TDAH / AuDHD completo (rotina, foco, IA)",
      "Diário ABA (Tríade ABC) + QR Code de Emergência",
      "Curva de medicação e SOS sensorial",
      "Até 5 perfis familiares",
    ],
  },
  individual: {
    id: "individual",
    nome: "Profissional",
    desc: "Para terapeutas, fonos e neuropsicopedagogos autônomos",
    cor: "#C76B4A",
    precoMensal: "R$ 35",
    precoAnual: "R$ 28",
    totalAnual: "R$ 336/ano",
    maxProf: 1,
    maxPac: 50,
    priceEnvMonthly: "STRIPE_PRICE_ID",
    priceEnvYearly: "STRIPE_PRICE_ID_YEARLY",
    features: [
      "Tudo do plano Família",
      "Até 50 pacientes com prontuário criptografado (LGPD)",
      "Pranchoteca completa + Pranchas Terapêuticas",
      "Jogos terapêuticos integrados ao prontuário",
      "Análise clínica IA anonimizada (Llama 3.3)",
      "Relatório PDF com registro profissional e assinatura",
      "TTS Google Neural 6 idiomas + link ao vivo p/ famílias",
    ],
  },
  clinica: {
    id: "clinica",
    nome: "Clínica",
    desc: "Para clínicas e consultórios multidisciplinares",
    cor: "#6366f1",
    destaque: true,
    precoMensal: "R$ 149",
    precoAnual: "R$ 119",
    totalAnual: "R$ 1.428/ano",
    maxProf: 5,
    maxPac: 200,
    priceEnvMonthly: "STRIPE_PRICE_ID_CLINICA",
    priceEnvYearly: "STRIPE_PRICE_ID_CLINICA_YEARLY",
    features: [
      "Até 5 profissionais na mesma organização",
      "Até 200 pacientes compartilhados pela equipe",
      "Tudo do plano Profissional",
      "Pranchas e sessões compartilhadas entre terapeutas",
      "Convites por e-mail e painel da equipe",
      "Visão consolidada do administrador",
    ],
  },
  instituicao: {
    id: "instituicao",
    nome: "Instituição",
    desc: "Para escolas, APAEs, centros e prefeituras",
    cor: "#0891b2",
    precoMensal: "R$ 399",
    precoAnual: "R$ 319",
    totalAnual: "R$ 3.828/ano",
    maxProf: 20,
    maxPac: 9999,
    priceEnvMonthly: "STRIPE_PRICE_ID_INSTITUICAO",
    priceEnvYearly: "STRIPE_PRICE_ID_INSTITUICAO_YEARLY",
    features: [
      "Até 20 profissionais + pacientes ilimitados",
      "Tudo do plano Clínica",
      "Relatório consolidado institucional",
      "LGPD — DPA disponível e suporte prioritário",
      "Onboarding dedicado para a equipe",
    ],
  },
};

export function isBillingUiEnabled() {
  return (
    process.env.BILLING_UI_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_BILLING_UI_ENABLED === "true"
  );
}

export function isFreeBetaMode() {
  if (process.env.FREE_BETA_MODE === "false" && isBillingUiEnabled()) {
    return false;
  }
  return !isBillingUiEnabled();
}

export function resolveStripePriceId(planId, interval = "monthly") {
  const plan = BILLING_PLANS[planId] || BILLING_PLANS.individual;
  const key = interval === "yearly" ? plan.priceEnvYearly : plan.priceEnvMonthly;
  const configured = process.env[key]?.trim();
  if (configured) return configured;
  return process.env[plan.priceEnvMonthly]?.trim() || "";
}

export function getBillingProvider() {
  if (typeof window !== "undefined" && window.Capacitor?.isNativePlatform?.()) {
    return "native_iap_pending";
  }
  return "stripe";
}
