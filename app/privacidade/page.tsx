import PublicShell from "../../components/PublicShell";
export const metadata = { title: "Política de Privacidade — CAA Neuro" };

export default function PrivacidadePage() {
  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">Política de Privacidade</h1>
        <p className="text-sm text-gray-500 mb-8">Última atualização: novembro de 2026</p>

        {[
          {
            title: "1. Quem somos",
            content:
              "O CAA Neuro (caaneuro.online) é uma plataforma de apoio à neurodivergência (TEA, TDAH, AuDHD) e Comunicação Aumentativa e Alternativa (CAA), desenvolvida para pessoas neurodivergentes, famílias e profissionais de saúde e educação. Operamos em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).",
          },
          {
            title: "2. Dados que coletamos",
            content:
              "Coletamos dados de conta (nome e e-mail via Clerk), preferências de acessibilidade e faixa etária, cards de comunicação, rotinas, diários comportamentais e dados clínicos de pacientes inseridos pelo profissional ou responsável. Dados sensíveis de prontuário e diário ABA são criptografados com AES-256-GCM antes do armazenamento.",
          },
          {
            title: "3. Uso de Inteligência Artificial com pseudonimização",
            content:
              "Quando você aciona recursos de IA (análise clínica ou assistente de organização), aplicamos pseudonimização automática antes do envio ao provedor de modelo de linguagem em nuvem (Llama 3.3 / gateway OpenAI-compatível), removendo nome completo, data de nascimento, nome de responsáveis, escola e e-mails. Nenhum dado identificável de menores é enviado a modelos de IA.",
          },
          {
            title: "4. Armazenamento e segurança",
            content:
              "Os dados são armazenados na infraestrutura Cloudflare (D1 e R2) com criptografia em trânsito (TLS 1.3) e criptografia em repouso. Áudios gravados para cards e cache offline de pranchas ficam armazenados localmente no seu dispositivo (IndexedDB) para funcionamento sem internet.",
          },
          {
            title: "5. Seus direitos (LGPD)",
            content:
              "Você tem direito a acessar, corrigir, exportar ou solicitar a exclusão definitiva de todos os seus dados a qualquer momento. Para exercer seus direitos, entre em contato: privacidade@caaneuro.online. Para apagar a conta você mesmo, use caaneuro.online/excluir-conta (também em Perfil → Excluir conta).",
          },
          {
            title: "6. Retenção e exclusão",
            content:
              "Seus dados são mantidos enquanto sua conta estiver ativa. Ao solicitar a exclusão da conta, todos os registros são removidos permanentemente em até 30 dias.",
          },
          {
            title: "7. Cookies e rastreamento",
            content:
              "Utilizamos apenas cookies essenciais para autenticação (Clerk) e funcionamento offline (PWA). Não exibimos anúncios de terceiros nem vendemos dados para publicidade.",
          },
          {
            title: "8. Contato do Encarregado (DPO)",
            content: "Para dúvidas sobre privacidade ou proteção de dados: privacidade@caaneuro.online",
          },
        ].map((s) => (
          <div key={s.title} className="mb-6">
            <h2 className="text-base font-semibold text-gray-800 mb-2">{s.title}</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{s.content}</p>
          </div>
        ))}
      </div>
    </PublicShell>
  );
}
