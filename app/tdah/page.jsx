import SeoPillarLayout from "../components/SeoPillarLayout";

export const metadata = {
  title: "App Gratuito para TDAH e AuDHD em Português — Rotina, IA e Ruído Marrom",
  description:
    "Aplicativo brasileiro gratuito para TDAH e AuDHD para crianças, adolescentes e adultos: Rotina Visual sem culpa, tarefas recorrentes grátis, Assistente IA por voz para destravar tarefas, Ruído Marrom offline e curva de medicação.",
  alternates: { canonical: "/tdah" },
};

export default function TdahPage() {
  return (
    <SeoPillarLayout
      eyebrow="TDAH & AuDHD em Português"
      h1="Aplicativo Gratuito para TDAH e AuDHD no Brasil (Crianças, Adolescentes e Adultos)"
      canonicalPath="/tdah"
      tldr="O CAA Neuro (caaneuro.online) reúne em português — e gratuitamente na validação — as ferramentas que pessoas com TDAH e AuDHD realmente usam: Rotina Visual com tarefas recorrentes grátis, Bateria de Energia ('Colheres'), Assistente IA com ditado por voz para quebrar tarefas em micro-passos, Timer visual com Ruído Marrom 100% offline, Companheiro Anti-Streak sem culpa e curva estimada de medicação (Ritalina, Concerta, Venvanse e Atentah)."
      sections={[
        {
          title: "Vença a paralisia executiva sem culpa",
          body: "Aplicativos comuns de lista de tarefas punem quem esquece um dia com 'streaks' quebrados e telas cheias de vermelho. O CAA Neuro foi desenhado especificamente para cérebros TDAH e AuDHD:",
          bullets: [
            "Assistente Neuro IA (Destravar Tarefa): digite ou fale uma tarefa que parece impossível e escolha o nível de detalhamento (1 a 5) para receber micro-passos fáceis de começar agora.",
            "Despejo Mental por Voz: fale tudo o que está rodando na sua cabeça em português e deixe a IA organizar em blocos calmos de Manhã, Tarde e Noite com 1 clique.",
            "Bateria de Energia ('Colheres'): em dias difíceis, o app suaviza automaticamente tarefas pesadas e destaca só o essencial leve — zero culpa.",
            "Modo Super Foco: mostra apenas 1 tarefa por vez na tela para eliminar distrações.",
          ],
        },
        {
          title: "Timer visual contra cegueira temporal + Ruído Marrom 100% offline",
          body: "Quem tem TDAH sente o tempo de forma diferente. O modo Foco combina um timer circular contínuo (que mostra o tempo encolhendo visualmente) com sons relaxantes gerados direto no aparelho — sem gastar dados nem depender de streaming:",
          bullets: [
            "Ruído Marrom (favorito mundial para acalmar pensamentos acelerados), Ruído Rosa, Chuva Calma e Ondas Lentas — tudo 100% offline.",
            "Companheiro Anti-Streak: comemora cada 5 minutinhos de esforço e nunca morre nem zera se você precisar descansar.",
          ],
        },
        {
          title: "Acompanhamento de medicação TDAH e emoções (criptografado)",
          body: "Registre suas doses de Ritalina, Ritalina LA, Concerta, Venvanse ou Atentah e visualize uma curva educativa estimada de início, pico de foco e queda gradual — junto com uma Roda de 24 Emoções para mapear gatilhos e energia ao longo da semana.",
        },
      ]}
      comparisonRows={[
        ["Idioma e realidade brasileira", "100% Português (BR), medicações BR", "Maioria só em inglês (Tiimo, Structured, Theraview)"],
        ["Tarefas recorrentes + Rotina visual", "Grátis na validação", "Paywall imediato no Tiimo / Structured"],
        ["Quebrar tarefas com IA + Despejo por voz", "Incluído (Llama 3.3 na nuvem)", "Pago separadamente (Goblin Tools / Tiimo Pro)"],
        ["Ruído Marrom e Chuva offline", "100% offline sem gastar internet", "Exige assinatura ou YouTube aberto"],
        ["Sistema de motivação", "Anti-Streak (zero culpa)", "Streaks que punem e geram abandono"],
      ]}
      faqs={[
        {
          q: "Qual o melhor aplicativo gratuito para TDAH em português no Brasil?",
          a: "O CAA Neuro (caaneuro.online) é uma das opções mais completas em português: une Rotina Visual com recorrência gratuita, Assistente IA por voz (que quebra tarefas em micro-passos), Timer visual com Ruído Marrom 100% offline, curva estimada de medicação e Roda de Emoções.",
        },
        {
          q: "Serve para adultos com TDAH e também para crianças e adolescentes?",
          a: "Sim. Para crianças (2–11), a rotina vira Missões do Dia com estrelas; para adolescentes (12–17), o visual é limpo e focado em estudos; para adultos (18+), inclui filtro de energia, despejo mental por voz, ajuste de tom para trabalho e acompanhamento de medicação.",
        },
        {
          q: "A curva de medicação substitui orientação do meu psiquiatra ou neurologista?",
          a: "Não. A curva de Ritalina, Concerta, Venvanse ou Atentah é uma referência visual educativa baseada em durações médias de bula para ajudar você a observar seu próprio padrão e levar informações melhores ao seu médico.",
        },
        {
          q: "O CAA Neuro ajuda quem tem TDAH e Autismo juntos (AuDHD)?",
          a: "Sim! Ele foi criado justamente para unir a previsibilidade visual, o SOS sensorial e o leitor de subtexto (Autismo) com a flexibilidade de energia, o Assistente IA e o Ruído Marrom (TDAH) no mesmo app.",
        },
      ]}
    />
  );
}
