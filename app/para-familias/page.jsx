import SeoPillarLayout from "../components/SeoPillarLayout";

export const metadata = {
  title: "App Gratuito para Mães, Pais e Famílias de Crianças com Autismo (TEA) e TDAH",
  description:
    "Organize a comunicação e a rotina do seu filho com o CAA Neuro: Prancha CAA com voz dos pais, Modo Paciente travado por PIN, Missões do Dia com estrelas, Diário de Crises ABA e Cartão QR Code de Emergência.",
  alternates: { canonical: "/para-familias" },
};

export default function ParaFamiliasPage() {
  return (
    <SeoPillarLayout
      eyebrow="Para Mães, Pais e Cuidadores"
      h1="App Gratuito para Famílias de Crianças e Adolescentes com Autismo e TDAH"
      canonicalPath="/para-familias"
      tldr="O CAA Neuro (caaneuro.online) ajuda mães, pais e cuidadores no Brasil a dar voz, previsibilidade e segurança para crianças e adolescentes com Autismo (TEA) e TDAH — com Prancha CAA offline usando a própria voz da família, Modo Paciente com PIN, Missões do Dia com estrelas, Diário ABA criptografado e Cartão QR Code de Emergência."
      sections={[
        {
          title: "Tudo pensado para a rotina real de casa, escola e passeios",
          body: "Quem cuida de uma criança neurodivergente não tem tempo para aplicativos complicados ou em inglês. No CAA Neuro, cada ferramenta tem explicação simples em português e funciona com um toque:",
          bullets: [
            "Prancha CAA com a voz da mãe ou do pai: grave áudios curtos nos cards para a criança ouvir uma voz acolhedora e familiar.",
            "Modo Paciente com PIN: entregue o celular ou tablet com tranquilidade — a criança não consegue sair da prancha nem apagar cards por acidente.",
            "Missões do Dia com estrelas: escovar os dentes, arrumar a mochila e hora de dormir viram passos visuais claros e sem brigas.",
            "Diário de Crises ABA (A-B-C): anote em 30 segundos o que aconteceu antes, durante e o que acalmou — e copie o resumo pronto para enviar ao terapeuta ou à escola.",
            "Cartão QR Code de Emergência: imprima para colocar no crachá, mochila ou pulseira da criança, com orientações de calma e botão de ligação/WhatsApp para o responsável.",
          ],
        },
        {
          title: "Instale no celular em 1 clique — funciona offline",
          body: "Não precisa esperar aprovação de loja para começar hoje: abra caaneuro.online no celular e toque em Baixar App para instalar o ícone do dinossauro do CAA Neuro direto na tela inicial do Android, iPhone ou iPad.",
        },
      ]}
      faqs={[
        {
          q: "Preciso pagar alguma assinatura para usar com meu filho?",
          a: "Não! Durante toda a fase aberta de validação, todos os recursos de CAA, rotina infantil, Diário ABA e QR Code de emergência são 100% gratuitos e sem cartão de crédito.",
        },
        {
          q: "Como evito que meu filho saia da Prancha CAA ou mexa em outros botões?",
          a: "Basta abrir o Modo Paciente: a tela fica limpa só com os cards de comunicação e exige um PIN de 4 dígitos (que você define no seu perfil) para sair.",
        },
        {
          q: "Posso compartilhar o histórico de crises e evolução com a fonoaudióloga ou psicóloga?",
          a: "Sim. O Diário ABA tem um botão de copiar resumo organizado por data, gatilho e estratégia que funcionou, pronto para enviar no WhatsApp ou levar impresso à consulta.",
        },
      ]}
    />
  );
}
