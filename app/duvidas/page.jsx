import PublicShell from "../../components/PublicShell";
import Link from "next/link";

export const metadata = {
  title: "Dúvidas Frequentes — Autismo (TEA), TDAH e Comunicação Alternativa (CAA)",
  description:
    "Respostas diretas sobre o aplicativo gratuito CAA Neuro: como funciona offline, instalação em 1 clique no celular (Android/iOS), LGPD, idades atendidas e recursos para TEA, TDAH e CAA.",
  alternates: { canonical: "/duvidas" },
};

const FAQS = [
  [
    "O CAA Neuro é realmente gratuito?",
    "Sim! Durante toda a fase aberta de validação no Brasil, todos os recursos de Autismo (TEA), TDAH, AuDHD, Comunicação Alternativa (CAA) e área clínica estão liberados gratuitamente, sem cartão de crédito.",
  ],
  [
    "Posso instalar no celular com um toque (Android e iPhone)?",
    "Sim! O CAA Neuro é um aplicativo instalável (PWA) com um toque direto pelo navegador no Android, iPhone, iPad ou computador — com o ícone do nosso dinossauro na tela inicial e base nativa já pronta para Apple App Store e Google Play.",
  ],
  [
    "O CAA Neuro funciona sem internet?",
    "Sim! A Prancha CAA, os áudios gravados pelos pais, o Modo Paciente travado por PIN e os sons de foco (Ruído Marrom, Ruído Rosa, Chuva e Ondas) funcionam mesmo offline.",
  ],
  [
    "Serve para quais idades e perfis?",
    "Atende crianças (2–11 anos), adolescentes (12–17), adultos (18+) e idosos (60+), com modos separados para uso pessoal (TEA/TDAH/AuDHD), famílias/cuidadores e profissionais/clínicas.",
  ],
  [
    "O app ajuda com TDAH e AuDHD além de Autismo e CAA?",
    "Sim! Inclui Rotina Visual com tarefas recorrentes gratuitas, Bateria de Energia ('Colheres'), Assistente Neuro IA com ditado por voz para destravar tarefas, Timer visual com Ruído Marrom offline, curva estimada de medicação TDAH (Ritalina, Concerta, Venvanse, Atentah) e Roda de Emoções.",
  ],
  [
    "Posso usar fotos reais e gravar minha própria voz nos cards?",
    "Sim. Mães, pais e terapeutas podem enviar fotos reais do dia a dia e gravar a própria voz diretamente nos cards da Prancha CAA.",
  ],
  [
    "Meus dados e os dados dos pacientes são protegidos pela LGPD?",
    "Sim. Prontuários, sessões, Diário ABA, medicações e emoções usam criptografia AES-256-GCM, autenticação Clerk e pseudonimização automática antes de qualquer análise por IA — nenhum dado pessoal de menores é enviado a modelos de IA.",
  ],
  [
    "Como funciona o Cartão QR Code de Emergência?",
    "No menu Diário & QR, você preenche nome, instruções de calma e telefone do responsável. O app gera um QR Code imprimível para crachá ou pulseira que abre uma ficha limpa de emergência com botão de ligação e WhatsApp.",
  ],
  [
    "O CAA Neuro substitui diagnóstico médico ou terapia?",
    "Não. Ele é uma ferramenta assistiva, educacional e de apoio terapêutico que potencializa — sem nunca substituir — o acompanhamento profissional.",
  ],
  [
    "Quem é a responsável técnica pelo CAA Neuro?",
    "O CAA Neuro foi idealizado sob responsabilidade técnica da Neuropsicopedagoga Margareth Almeida, unindo experiência clínica real e tecnologia acessível no Brasil.",
  ],
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function DuvidasPage() {
  return (
    <PublicShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <main style={{ minHeight: "100vh", fontFamily: "system-ui,sans-serif", background: "#FAF6F2" }}>
        <div style={{ maxWidth: 820, margin: "0 auto", padding: "48px 24px 64px" }}>
          <h1 style={{ color: "#1B2D5B", fontSize: 34, fontWeight: 900, marginBottom: 10 }}>Dúvidas frequentes</h1>
          <p style={{ color: "#405074", fontSize: 16, lineHeight: 1.7, marginBottom: 32 }}>
            Respostas claras sobre o aplicativo brasileiro gratuito <strong>CAA Neuro</strong> para Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa (CAA).
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {FAQS.map(([q, a]) => (
              <div key={q} style={{ background: "white", borderRadius: 14, border: "1px solid #e2e8f0", padding: "18px 20px" }}>
                <h2 style={{ color: "#1B2D5B", margin: "0 0 8px", fontSize: 16.5, fontWeight: 800 }}>{q}</h2>
                <p style={{ color: "#475569", fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 36, display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {[
              ["/autismo-caa", "Autismo & CAA"],
              ["/tdah", "TDAH & AuDHD"],
              ["/para-familias", "Para Famílias"],
              ["/clinicas-e-escolas", "Clínicas e Escolas"],
              ["/prancha", "Material Impresso (R$ 9,90)"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                style={{ background: "white", border: "1px solid #cbd5e1", color: "#1B2D5B", padding: "9px 16px", borderRadius: 999, textDecoration: "none", fontWeight: 700, fontSize: 13.5 }}
              >
                {label}
              </Link>
            ))}
          </div>

          <div style={{ marginTop: 32, textAlign: "center" }}>
            <Link
              href="/sign-up"
              style={{ background: "#C76B4A", color: "white", padding: "14px 32px", borderRadius: 12, textDecoration: "none", fontWeight: 800, fontSize: 16, display: "inline-block" }}
            >
              Criar conta grátis →
            </Link>
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
