import Link from "next/link";
import PublicShell from "../../components/PublicShell";
import PrintButton from "./PrintButton";

export const metadata = {
  title: "Guia para prefeituras: como cumprir a Lei 15.249/2025 de CAA sem custo de licença | CAA Neuro",
  description:
    "Guia prático para secretarias de Educação e Saúde implantarem a Comunicação Aumentativa e Alternativa (CAA) na rede municipal com o CAA Neuro: o que a Lei 15.249/2025 exige, passo a passo em 90 dias, LGPD e modelo de ofício.",
  alternates: { canonical: "https://caaneuro.online/prefeituras" },
  openGraph: {
    title: "Guia para prefeituras — CAA na rede municipal | CAA Neuro",
    description: "Como implantar pranchas de CAA nas escolas, UBS e praças, como pede a Lei 15.249/2025, sem custo de licença.",
    url: "https://caaneuro.online/prefeituras",
  },
};

const PLANALTO = "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15249.htm";

const faq = [
  {
    q: "A Lei 15.249/2025 obriga a prefeitura a oferecer CAA?",
    a: "A lei manda o poder público instalar pranchas de CAA de baixa tecnologia (com pictogramas) em praças, parques e espaços públicos, inclui essas pranchas no atendimento educacional especializado e determina que os serviços públicos de saúde as implementem e capacitem suas equipes. O art. 4º diz que a implantação observa a disponibilidade financeira e orçamentária de cada ente.",
  },
  {
    q: "Quanto custa usar o CAA Neuro na rede municipal?",
    a: "Não há custo de licença, contrato ou instalação. A prefeitura só arca com o que é físico: impressão, plastificação, placas em material resistente e, se quiser, tablets.",
  },
  {
    q: "O que é CAA de baixa tecnologia?",
    a: "São pranchas impressas com figuras (pictogramas) que a pessoa aponta para se comunicar, sem precisar de aparelho eletrônico. O CAA Neuro gera essas pranchas por situação e imprime em A4 ou em formato de placa.",
  },
  {
    q: "Precisa cadastrar dados dos alunos?",
    a: "Não para gerar e imprimir pranchas. O cadastro de pacientes ou alunos no aplicativo é opcional, feito pelo profissional responsável, com os campos clínicos criptografados.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HowTo",
      name: "Como implantar a Comunicação Aumentativa e Alternativa na rede municipal com o CAA Neuro",
      totalTime: "P90D",
      step: [
        "Nomear um responsável na Secretaria",
        "Escolher as unidades piloto",
        "Formar as equipes",
        "Gerar e imprimir as pranchas de cada ambiente",
        "Usar o aplicativo nos tablets e celulares",
        "Medir e ampliar para toda a rede",
      ].map((name, i) => ({ "@type": "HowToStep", position: i + 1, name })),
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

const lei = [
  {
    onde: "Escolas — Atendimento Educacional Especializado (AEE)",
    artigo: "Lei 13.146/2015, art. 28, inciso XIX (incluído pela Lei 15.249/2025)",
    texto: "Sistemas de comunicação aumentativa e alternativa de baixa tecnologia para o atendimento educacional especializado de estudantes com necessidades complexas de comunicação.",
  },
  {
    onde: "Saúde — UBS, hospitais, CAPS, odontologia",
    artigo: "Lei 13.146/2015, art. 24, parágrafo único",
    texto: "Os serviços públicos de saúde implementarão sistemas de CAA de baixa tecnologia e promoverão a capacitação permanente das suas equipes.",
  },
  {
    onde: "Praças, parques e espaços públicos",
    artigo: "Lei 13.146/2015, art. 62-A, e Lei 10.098/2000, art. 17, parágrafo único",
    texto: "O poder público instalará placas com pranchas de baixa tecnologia com pictogramas, adaptadas a cada contexto e feitas em material resistente ao tempo e ao uso.",
  },
  {
    onde: "Museus, exposições e monumentos",
    artigo: "Lei 13.146/2015, art. 42, § 3º",
    texto: "O poder público incentivará o uso de técnicas de CAA para a acessibilidade de pessoas com necessidades complexas de comunicação.",
  },
];

const passos = [
  {
    t: "Nomeie um responsável na Secretaria",
    d: "Uma pessoa da Educação Especial (ou da Atenção Primária, na Saúde) coordena a implantação. Se o piloto incluir praça ou parque, envolva também a secretaria responsável pelos espaços públicos (Obras, Serviços Urbanos ou Meio Ambiente), que cuida da instalação das placas.",
    prazo: "Semana 1",
  },
  {
    t: "Escolha as unidades piloto",
    d: "Sugestão: 2 salas de recursos multifuncionais (AEE), 1 UBS e 1 praça ou parque. Começar pequeno ajuda a medir e ajustar.",
    prazo: "Semana 1",
  },
  {
    t: "Forme as equipes (2 horas)",
    d: "Professores de AEE, mediadores, recepção e profissionais da UBS aprendem a montar, imprimir e usar as pranchas. A própria rede conduz a formação com o app aberto no projetor; se quiser, peça à equipe do CAA Neuro uma apresentação online gratuita, conforme a agenda disponível.",
    prazo: "Semanas 2 e 3",
  },
  {
    t: "Gere e imprima as pranchas de cada ambiente",
    d: "Em caaneuro.online/prancha-ia a equipe escreve a situação (ex.: “recepção da UBS”, “hora do lanche”, “parquinho”) e imprime em A4 ou em formato de placa. As placas externas são confeccionadas em material resistente, como pede o art. 62-A.",
    prazo: "Semanas 3 a 6",
  },
  {
    t: "Use o aplicativo nos tablets e celulares",
    d: "Para os estudantes que já usam CAA no dia a dia, o app tem voz, gravação da voz da família, varredura para quem usa acionador e Modo Paciente, que mantém a criança na prancha (com a Fixação de tela no Android ou o Acesso Guiado no iPhone e iPad).",
    prazo: "Semanas 4 a 10",
  },
  {
    t: "Meça e amplie para toda a rede",
    d: "Indicadores simples: número de estudantes atendidos com CAA, unidades com pranchas instaladas, profissionais formados e relatos das famílias. Com os resultados do piloto, amplie para as demais unidades.",
    prazo: "Semanas 10 a 13",
  },
];

const oficio = `Ofício nº ___/____ — Secretaria Municipal de ____________

Assunto: Adesão ao CAA Neuro para implantação da Comunicação Aumentativa e Alternativa (CAA) na rede municipal

Prezada equipe do CAA Neuro,

Considerando a Lei nº 15.249, de 3 de novembro de 2025, que dispõe sobre sistemas de comunicação aumentativa e alternativa de baixa tecnologia no atendimento educacional especializado, nos serviços públicos de saúde e em espaços públicos, a Secretaria Municipal de ____________ do município de ____________/___ manifesta interesse em utilizar o CAA Neuro, sem custo de licença, nas seguintes unidades piloto:

1. ______________________________
2. ______________________________
3. ______________________________

Responsável pela implantação: ______________________ (cargo: ____________)
E-mail: ______________________ Telefone: ______________________

Solicitamos, se houver agenda disponível, uma apresentação online do aplicativo para as equipes.

____________, ___ de ____________ de ______.

______________________________
Secretário(a) Municipal de ____________`;

export default function Page() {
  return (
    <PublicShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <style>{css}</style>
      <main className="gp">
        <header className="gp-hero">
          <span className="gp-badge">Guia para secretarias de Educação e Saúde</span>
          <h1>Como implantar a Comunicação Alternativa na sua rede municipal, como pede a Lei 15.249/2025</h1>
          <p className="gp-lead">
            Um passo a passo de 90 dias para levar pranchas de CAA às escolas, UBS e praças do município, usando o CAA Neuro sem
            custo de licença.
          </p>
          <div className="gp-cta no-print">
            <Link href="/prancha-ia" className="gp-btn gp-primary">Gerar uma prancha agora</Link>
            <PrintButton />
            <a href="mailto:contato@caaneuro.online?subject=Ades%C3%A3o%20da%20prefeitura%20ao%20CAA%20Neuro" className="gp-btn">
              Falar com a equipe
            </a>
          </div>
        </header>

        <section className="gp-sec">
          <h2>Em uma frase</h2>
          <p className="gp-quote">
            A Lei 15.249/2025 pede pranchas de CAA com pictogramas na educação especial, na saúde pública e nos espaços públicos. O
            CAA Neuro gera, imprime e põe essas pranchas no tablet ou celular, e a prefeitura não paga licença.
          </p>
        </section>

        <section className="gp-sec">
          <h2>O que a lei diz</h2>
          <p>
            A <a href={PLANALTO} target="_blank" rel="noopener noreferrer">Lei nº 15.249, de 3 de novembro de 2025</a>, alterou a Lei da
            Acessibilidade (10.098/2000) e o Estatuto da Pessoa com Deficiência (13.146/2015). Ela criou a definição de{" "}
            <strong>pessoa com necessidades complexas de comunicação</strong>: quem tem dificuldade significativa para compreender ou
            expressar mensagens pela fala, escrita ou gestos e precisa de recursos alternativos. Isso inclui pessoas com autismo,
            paralisia cerebral, síndrome de Down, afasia após AVC, entre outras.
          </p>
          <div className="gp-table" role="table" aria-label="O que a Lei 15.249/2025 prevê">
            {lei.map((l) => (
              <div className="gp-row" role="row" key={l.onde}>
                <div role="cell">
                  <strong>{l.onde}</strong>
                  <small>{l.artigo}</small>
                </div>
                <div role="cell">{l.texto}</div>
              </div>
            ))}
          </div>
          <p className="gp-note">
            O art. 4º diz que a implantação observa a disponibilidade financeira e orçamentária de cada ente. Por isso uma ferramenta
            sem custo de licença ajuda a cumprir a lei mesmo com orçamento apertado. A lei está em vigor desde a publicação, em 4 de
            novembro de 2025.
          </p>
        </section>

        <section className="gp-sec">
          <h2>Como o CAA Neuro ajuda em cada setor</h2>
          <div className="gp-cards">
            <div>
              <h3>🏫 Educação (AEE)</h3>
              <p>
                Pranchas impressas por situação (lanche, recreio, banheiro, educação física) e o app no tablet da sala de recursos,
                com voz, cores Fitzgerald e varredura para quem usa acionador.
              </p>
            </div>
            <div>
              <h3>🏥 Saúde</h3>
              <p>
                Pranchas para recepção, triagem, vacina, consultório odontológico e enfermaria. A equipe escreve a situação e imprime em
                minutos. Para a capacitação permanente que a lei pede, a formação pode ser repetida sempre que entrar gente nova.
              </p>
            </div>
            <div>
              <h3>🌳 Praças e parques</h3>
              <p>
                No formato “placa”, a prancha sai pronta para a gráfica produzir em material resistente, adaptada a cada lugar
                (parquinho, quadra, banheiro público, ponto de ônibus).
              </p>
            </div>
            <div>
              <h3>🏛️ Cultura</h3>
              <p>Pranchas para museus, bibliotecas e exposições, com as palavras de cada espaço.</p>
            </div>
          </div>
        </section>

        <section className="gp-sec">
          <h2>Passo a passo em 90 dias</h2>
          <ol className="gp-steps">
            {passos.map((p, i) => (
              <li key={p.t}>
                <span className="gp-num">{i + 1}</span>
                <div>
                  <h3>
                    {p.t} <small>{p.prazo}</small>
                  </h3>
                  <p>{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="gp-sec">
          <h2>O que a prefeitura gasta</h2>
          <ul className="gp-list">
            <li><strong>Licença do CAA Neuro:</strong> nenhuma.</li>
            <li><strong>Impressão e plastificação</strong> das pranchas em A4 para salas e consultórios.</li>
            <li><strong>Placas externas</strong> em material resistente ao sol e à chuva, quando instaladas em praças e parques.</li>
            <li><strong>Tablets ou celulares</strong> (opcional), para estudantes que usam CAA digital.</li>
          </ul>
        </section>

        <section className="gp-sec">
          <h2>Dados e LGPD</h2>
          <ul className="gp-list">
            <li>Para gerar e imprimir pranchas <strong>não é preciso informar nenhum dado de aluno ou paciente</strong>.</li>
            <li>O cadastro de estudantes no app é opcional e feito pelo profissional responsável, com os campos clínicos criptografados.</li>
            <li>
              A política de privacidade está em <Link href="/privacidade">caaneuro.online/privacidade</Link> e as medidas de segurança
              em <Link href="/seguranca">caaneuro.online/seguranca</Link>.
            </li>
            <li>
              As figuras vêm do banco público ARASAAC, de uso livre sem fins comerciais desde que se cite a autoria. O CAA Neuro já
              imprime esse crédito no rodapé de cada prancha.
            </li>
          </ul>
        </section>

        <section className="gp-sec">
          <h2>Modelo de ofício de adesão</h2>
          <p>Copie, preencha e envie para <a href="mailto:contato@caaneuro.online">contato@caaneuro.online</a>.</p>
          <pre className="gp-oficio">{oficio}</pre>
        </section>

        <section className="gp-sec">
          <h2>Perguntas frequentes</h2>
          {faq.map((f) => (
            <details key={f.q} className="gp-faq" open>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="gp-final no-print">
          <h2>Comece hoje</h2>
          <p>Gere a primeira prancha da sua escola ou UBS em 1 minuto, sem cadastro.</p>
          <Link href="/prancha-ia" className="gp-btn gp-primary">Criar prancha com IA</Link>
        </section>
        <p className="gp-src">
          Fonte: texto oficial da Lei nº 15.249/2025 no Planalto ({PLANALTO}), publicado no DOU de 4/11/2025 e retificado no DOU de
          14/11/2025. Este guia é informativo e não substitui orientação jurídica do município.
        </p>
      </main>
    </PublicShell>
  );
}

const css = `
.gp{background:#FFF9F4;color:#1B2D5B;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;padding:0 16px 56px}
.gp a{color:#C76B4A;font-weight:700}
.gp-hero{max-width:860px;margin:0 auto;padding:clamp(32px,6vw,64px) 0 8px}
.gp-badge{display:inline-block;background:#1B2D5B;color:#fde68a;font-weight:800;font-size:12px;padding:6px 12px;border-radius:999px;margin-bottom:14px}
.gp-hero h1{font-size:clamp(28px,5.5vw,44px);line-height:1.12;margin:0 0 14px;font-weight:900;text-wrap:balance}
.gp-lead{font-size:18px;line-height:1.6;color:#405047;margin:0 0 20px}
.gp-cta{display:flex;gap:10px;flex-wrap:wrap}
.gp-btn{display:inline-block;background:white;border:1px solid #d6c3bb;color:#1B2D5B!important;border-radius:12px;padding:12px 16px;font-weight:800;font-size:15px;text-decoration:none;cursor:pointer;font-family:inherit}
.gp-primary{background:#C76B4A;border-color:#C76B4A;color:white!important}
.gp-sec{max-width:860px;margin:36px auto 0}
.gp-sec h2{font-size:clamp(22px,4vw,30px);margin:0 0 12px;font-weight:900}
.gp-sec p{font-size:16px;line-height:1.7;color:#334155;margin:0 0 12px}
.gp-quote{background:#1B2D5B;color:white!important;border-radius:18px;padding:18px 20px;font-size:18px!important;font-weight:700}
.gp-table{border:1px solid #f0dcd3;border-radius:16px;overflow:hidden;background:white;margin:14px 0}
.gp-row{display:grid;grid-template-columns:minmax(180px,1fr) 2fr;gap:14px;padding:14px 16px;border-top:1px solid #f5e8e2}
.gp-row:first-child{border-top:none}
.gp-row strong{display:block;font-size:15px}
.gp-row small{display:block;color:#6b7280;font-size:12px;margin-top:4px}
.gp-row>div:last-child{font-size:15px;line-height:1.6;color:#334155}
.gp-note{font-size:14px!important;color:#6b7280!important}
.gp-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.gp-cards>div{background:white;border:1px solid #f0dcd3;border-radius:16px;padding:16px}
.gp-cards h3{margin:0 0 6px;font-size:17px}
.gp-cards p{font-size:14px!important;margin:0!important}
.gp-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.gp-steps li{display:flex;gap:14px;background:white;border:1px solid #f0dcd3;border-radius:16px;padding:14px 16px}
.gp-num{flex:0 0 36px;height:36px;border-radius:50%;background:#C76B4A;color:white;font-weight:900;display:flex;align-items:center;justify-content:center}
.gp-steps h3{margin:0 0 4px;font-size:17px}
.gp-steps h3 small{font-size:12px;color:#6b7280;font-weight:700;margin-left:6px}
.gp-steps p{margin:0!important;font-size:15px!important}
.gp-list{margin:0;padding-left:20px;line-height:1.8;font-size:16px;color:#334155}
.gp-oficio{white-space:pre-wrap;background:white;border:1px dashed #C76B4A;border-radius:14px;padding:16px;font-size:14px;line-height:1.6;color:#1B2D5B;font-family:ui-monospace,Menlo,monospace;overflow-x:auto}
.gp-faq{background:white;border:1px solid #f0dcd3;border-radius:14px;padding:12px 16px;margin-bottom:8px}
.gp-faq summary{font-weight:800;cursor:pointer;font-size:16px}
.gp-faq p{margin:8px 0 0!important;font-size:15px!important}
.gp-final{max-width:860px;margin:40px auto 0;background:#1B2D5B;color:white;border-radius:20px;padding:24px;text-align:center}
.gp-final h2{margin:0 0 8px;font-size:26px;font-weight:900}
.gp-final p{color:#E8B4A8;margin:0 0 16px}
.gp-src{max-width:860px;margin:24px auto 0;font-size:12px;color:#6b7280;line-height:1.5;word-break:break-word}
@media (max-width:640px){.gp-row{grid-template-columns:1fr;gap:6px}}
@media print{
  .no-print,header.publicHeader,header.landingNav,footer,nav{display:none!important}
  .gp{padding:0}
  .gp-sec{break-inside:avoid-page}
  .gp-quote,.gp-num{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
`;
