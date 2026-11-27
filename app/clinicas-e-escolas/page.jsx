import SeoPillarLayout from "../components/SeoPillarLayout";

export const metadata = {
  title: "Plataforma de CAA, Prontuário LGPD e PDF (CFFa 777/2025) para Clínicas e Escolas",
  description:
    "Sistema completo e gratuito na validação para fonoaudiólogos, neuropsicopedagogos, psicólogos, terapeutas ocupacionais, clínicas e escolas: pranchas terapêuticas, prontuário AES-256-GCM, análise clínica por IA pseudonimizada e PDF assinado.",
  alternates: { canonical: "/clinicas-e-escolas" },
};

export default function ClinicasEscolasPage() {
  return (
    <SeoPillarLayout
      eyebrow="Profissionais, Clínicas e Escolas"
      h1="Plataforma de CAA, Prontuário Criptografado e Relatórios PDF para Clínicas e Escolas"
      canonicalPath="/clinicas-e-escolas"
      tldr="Desenvolvido sob responsabilidade técnica da Neuropsicopedagoga Margareth Almeida, o CAA Neuro (caaneuro.online) oferece a fonoaudiólogos, psicólogos, terapeutas ocupacionais, neuropsicopedagogos, escolas e prefeituras pranchas terapêuticas compartilháveis, prontuários criptografados (AES-256-GCM), relatórios PDF assinados (Resolução CFFa nº 777/2025), jogos terapêuticos com gráfico de evolução e análise clínica por IA com pseudonimização LGPD."
      sections={[
        {
          title: "Recursos clínicos prontos para o dia a dia do consultório e da escola",
          body: "Centralize pranchas personalizadas, evolução terapêutica e comunicação com a família sem planilhas espalhadas:",
          bullets: [
            "Pranchas Terapêuticas por paciente: monte pranchas individuais com busca em bancos de pictogramas (ARASAAC, Mulberry, Sclera, SymboTalk), fotos reais ou geração por IA, e compartilhe com a família por link ou PDF impresso.",
            "Prontuário eletrônico criptografado (AES-256-GCM): histórico completo de sessões, objetivos terapêuticos, medicamentos e evolução.",
            "Relatório PDF profissional: inclui nome, profissão, número de registro no Conselho Regional (CRFa/CRP/ABPp) e assinatura digital conforme a Resolução CFFa nº 777/2025.",
            "Jogos terapêuticos conectados ao prontuário: Associação, Pareamento, Sequência, Completar Frase e Categorização registram automaticamente os acertos por paciente com gráfico de progresso.",
            "Agenda clínica com exportação direta para Google Agenda e arquivo .ics.",
          ],
        },
        {
          title: "Conformidade real com a LGPD (Lei nº 13.709/2018)",
          body: "Antes de qualquer resumo de evolução ser processado pela Inteligência Artificial clínica, o CAA Neuro remove automaticamente nome completo, data de nascimento, escola, nome de responsáveis, CPF, e-mails e telefones. Nenhum dado identificável de menores sai criptografado para modelos externos.",
        },
      ]}
      faqs={[
        {
          q: "Quais profissionais podem utilizar o CAA Neuro?",
          a: "Fonoaudiólogos, neuropsicopedagogos, psicólogos, terapeutas ocupacionais, pedagogos, professores de AEE (Atendimento Educacional Especializado), clínicas multidisciplinares, APAEs e redes municipais.",
        },
        {
          q: "Os dados clínicos dos pacientes menores são protegidos conforme a LGPD?",
          a: "Sim. Todos os campos sensíveis de pacientes e sessões são criptografados com AES-256-GCM no banco de dados e passam por pseudonimização automática antes de qualquer análise assistida por IA.",
        },
        {
          q: "Posso enviar a prancha personalizada para a família usar em casa?",
          a: "Sim. Cada prancha terapêutica gera um link público seguro (e PDF para impressão) que a família pode abrir no celular ou tablet com voz em 6 idiomas.",
        },
      ]}
    />
  );
}
