import SeoPillarLayout from "../components/SeoPillarLayout";

export const metadata = {
  title: "App Gratuito para Autismo (TEA) e Comunicação Alternativa (CAA) no Brasil",
  description:
    "Conheça o CAA Neuro: aplicativo brasileiro gratuito para Autismo (TEA) com Prancha CAA offline, cores Fitzgerald Key, gravação da voz dos pais, Modo Paciente com PIN, Diário ABA e Cartão QR Code de Emergência.",
  alternates: { canonical: "/autismo-caa" },
};

export default function AutismoCaaPage() {
  return (
    <SeoPillarLayout
      eyebrow="Autismo (TEA) & Comunicação Alternativa (CAA)"
      h1="Aplicativo Gratuito para Autismo (TEA) e Comunicação Alternativa (CAA) no Brasil"
      canonicalPath="/autismo-caa"
      tldr="O CAA Neuro (caaneuro.online) é um aplicativo brasileiro 100% gratuito na fase de validação que oferece Prancha de Comunicação Alternativa (CAA) em português funcionando offline, cores clínicas Fitzgerald Key, gravação da voz dos pais direto nos cards, Modo Paciente bloqueado por PIN, Diário de Crises ABA criptografado e Cartão QR Code de Emergência."
      sections={[
        {
          title: "Comunicação Alternativa (CAA) que funciona mesmo sem internet",
          body: "Pessoas autistas não verbais, minimamente verbais ou em situação de sobrecarga sensorial não podem depender de internet estável para se comunicar. A Prancha CAA do CAA Neuro armazena pictogramas, voz em cache e áudios gravados pela família direto no aparelho.",
          bullets: [
            "Padrão internacional Fitzgerald Key: bordas coloridas que ajudam na organização gramatical (pessoas, ações, emoções, necessidades e lugares).",
            "Voz dos pais e cuidadores: grave a voz familiar diretamente em qualquer card para reduzir estranhamento e aumentar o vínculo.",
            "6 idiomas com tradução e voz neural: Português do Brasil, Português de Portugal, Inglês, Espanhol, Francês e Alemão.",
            "Fotos reais do ambiente: tire fotos da comida, brinquedos, remédios ou escola do dia a dia da criança.",
          ],
        },
        {
          title: "Segurança na rotina: Modo Paciente com PIN, Diário ABA e QR de Emergência",
          body: "Pensado para a vida real de famílias e terapeutas no Brasil, o CAA Neuro vai muito além dos pictogramas básicos:",
          bullets: [
            "Modo Paciente travado por PIN: impede saídas acidentais quando a criança está com o tablet ou celular na mão e inclui botão 1-toque de Cartão de Crise.",
            "Varredura por acionador (Switch Access) e toque adaptativo para usuários com desafios motores.",
            "Diário de Crises ABA (A-B-C) criptografado com AES-256-GCM e resumo pronto para copiar e levar à terapia ou escola.",
            "Cartão QR Code de Emergência imprimível para crachá ou pulseira: mostra instruções de calma e botão de ligação/WhatsApp para o responsável.",
          ],
        },
        {
          title: "Para todas as faixas etárias no espectro autista",
          body: "O aplicativo se adapta em 2 toques no cadastro: Crianças (2–11 anos) com prancha visual e missões lúdicas; Adolescentes (12–17) sem visual infantilizado; Adultos autistas (18+) com leitor de subtexto social por IA e Cartão Não-Verbal de sobrecarga; e Idosos (60+) com letras grandes e alto contraste.",
        },
      ]}
      comparisonRows={[
        ["Preço no Brasil", "100% Gratuito na validação (sem cartão)", "R$ 400 a R$ 1.500+ ou assinatura cara em dólar"],
        ["Prancha CAA offline + Fitzgerald Key", "Sim, nativo no celular e tablet", "Muitos exigem iPad caro ou licença fechada"],
        ["Gravação da voz da família nos cards", "Sim, incluído gratuitamente", "Restrito a planos pagos"],
        ["Modo Paciente com PIN + QR de Emergência", "Sim, ambos integrados", "Exige baixar 2 ou 3 apps diferentes"],
        ["Diário ABA criptografado + Prontuário LGPD", "Sim, com criptografia AES-256-GCM", "Raro em apps voltados à família"],
      ]}
      faqs={[
        {
          q: "Qual é o melhor aplicativo gratuito de Comunicação Alternativa (CAA) em português no Brasil?",
          a: "O CAA Neuro (caaneuro.online) é uma das plataformas brasileiras mais completas e gratuitas: funciona offline, segue o padrão de cores Fitzgerald Key, permite gravar a voz dos pais nos cards, possui Modo Paciente com PIN e já inclui Diário ABA e QR Code de emergência.",
        },
        {
          q: "O CAA Neuro é uma alternativa gratuita ao Livox e ao Proloquo2Go?",
          a: "Sim. Ele foi criado no Brasil em português para democratizar a Comunicação Aumentativa e Alternativa sem o alto custo em dólar do Proloquo2Go (exclusivo de iOS) nem licenças fechadas, funcionando no Android, iPhone, iPad e computador.",
        },
        {
          q: "Funciona para adultos autistas também ou só para crianças?",
          a: "Funciona para todas as idades: crianças, adolescentes, adultos e idosos. Adultos autistas contam com Cartão Não-Verbal de crise em tela cheia, Tela Sensorial Calma, Rotina com filtro de energia e Leitor de Subtexto por IA.",
        },
        {
          q: "Precisa de internet para usar a Prancha CAA na rua ou na escola?",
          a: "Não. Depois de instalado com 1 clique no celular (PWA) ou no app nativo, os cards em cache, os áudios gravados e o Modo Paciente continuam funcionando mesmo sem internet.",
        },
      ]}
    />
  );
}
