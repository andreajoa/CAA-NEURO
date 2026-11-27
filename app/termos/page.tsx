import PublicShell from "../../components/PublicShell";
export const metadata = { title: "Termos de Uso — CAA Neuro" };

export default function TermosPage() {
  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">Termos de Uso</h1>
        <p className="text-sm text-gray-500 mb-8">Última atualização: novembro de 2026</p>

        {[
          {
            title: "1. Aceitação",
            content:
              "Ao criar uma conta no CAA Neuro (caaneuro.online), você concorda com estes Termos de Uso e com nossa Política de Privacidade.",
          },
          {
            title: "2. Sobre o serviço",
            content:
              "O CAA Neuro é uma plataforma digital de acessibilidade, Comunicação Aumentativa e Alternativa (CAA), apoio à rotina visual, foco, bem-estar e gestão clínica voltada a pessoas neurodivergentes (TEA, TDAH, AuDHD), famílias, cuidadores, escolas e profissionais de saúde.",
          },
          {
            title: "3. Ferramenta de apoio — não substitui diagnóstico médico",
            content:
              "O CAA Neuro é uma ferramenta educacional, assistiva e de organização clínica. Ele não realiza diagnóstico médico nem substitui o acompanhamento de médicos, fonoaudiólogos, psicólogos, terapeutas ocupacionais ou neuropsicopedagogos.",
          },
          {
            title: "4. Fase gratuita e planos futuros",
            content:
              "Durante a fase aberta de validação, todos os recursos estão liberados gratuitamente sujeitos apenas a limites razoáveis de uso justo para recursos de IA. Futuros planos pagos serão sempre comunicados previamente com transparência e opção de cancelamento sem fidelidade.",
          },
          {
            title: "5. Dados de pacientes e menores",
            content:
              "Quando utilizado por clínicas ou profissionais, o profissional é o controlador dos dados de seus pacientes nos termos da LGPD e responsável por obter consentimento dos responsáveis legais.",
          },
          {
            title: "6. Propriedade intelectual",
            content:
              "O código, design e marca CAA Neuro pertencem à plataforma. Os cards, pranchas personalizadas, rotinas e prontuários criados por você permanecem de sua titularidade.",
          },
          {
            title: "7. Cancelamento",
            content:
              "Você pode cancelar sua conta a qualquer momento. Após o encerramento, os dados são excluídos definitivamente em até 30 dias.",
          },
          {
            title: "8. Contato",
            content: "contato@caaneuro.online",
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
