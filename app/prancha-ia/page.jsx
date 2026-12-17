import PublicShell from "../../components/PublicShell";
import PranchaIA from "./PranchaIA";

export const metadata = {
  title: "Prancha de CAA com IA grátis — escreva a situação e imprima | CAA Neuro",
  description:
    "Escreva uma frase como “consulta no dentista” e a inteligência artificial do CAA Neuro monta a prancha de comunicação alternativa com pictogramas, voz e cores Fitzgerald. Grátis, para usar no celular ou imprimir em A4 e em placa.",
  alternates: { canonical: "https://caaneuro.online/prancha-ia" },
  openGraph: {
    title: "Prancha de CAA com IA grátis | CAA Neuro",
    description: "Escreva a situação e a IA monta a prancha de comunicação pronta para falar ou imprimir.",
    url: "https://caaneuro.online/prancha-ia",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Prancha de CAA com IA — CAA Neuro",
  url: "https://caaneuro.online/prancha-ia",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web, Android",
  inLanguage: "pt-BR",
  offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  description:
    "Gerador gratuito de pranchas de Comunicação Aumentativa e Alternativa (CAA) por inteligência artificial, com pictogramas ARASAAC, voz e impressão em A4 ou placa.",
};

export default function Page() {
  return (
    <PublicShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PranchaIA />
    </PublicShell>
  );
}
