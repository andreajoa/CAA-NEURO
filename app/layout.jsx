import { ClerkProvider } from "@clerk/nextjs";
import { ptBR } from "@clerk/localizations";
import "./globals.css";
import ErrorTracker from "./providers/ErrorTracker";
import Analytics from "./providers/Analytics";
import PwaUpdateBanner from "./components/PwaUpdateBanner";
import PWABanner from "./components/PWABanner";
import NativeInit from "./components/NativeInit";
import Script from "next/script";

export const metadata = {
  metadataBase: new URL("https://caaneuro.online"),
  title: {
    default: "CAA Neuro — App Gratuito para Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa (CAA)",
    template: "%s | CAA Neuro",
  },
  description:
    "Aplicativo brasileiro gratuito para Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa (CAA). Prancha offline com voz dos pais, rotina visual, Assistente IA em português, ruído marrom, diário ABA e prontuário LGPD — para crianças, adolescentes, adultos e clínicas.",
  keywords: [
    "app autismo gratuito",
    "aplicativo TDAH português",
    "comunicação alternativa e aumentativa",
    "prancha CAA gratuita offline",
    "app para autista não verbal",
    "rotina visual TDAH",
    "AuDHD aplicativo Brasil",
    "alternativa gratuita Livox",
    "diário de crises ABA",
    "ruído marrom TDAH",
    "prontuário fonoaudiologia CAA",
    "neuropsicopedagogia",
    "CAA Neuro",
  ],
  authors: [{ name: "Margareth Almeida", url: "https://caaneuro.online" }],
  creator: "Margareth Almeida — Neuropsicopedagoga",
  publisher: "CAA Neuro",
  applicationName: "CAA Neuro",
  category: "health",
  alternates: {
    canonical: "/",
    languages: {
      "pt-BR": "https://caaneuro.online",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://caaneuro.online",
    siteName: "CAA Neuro",
    title: "CAA Neuro — App Gratuito para Autismo (TEA), TDAH, AuDHD e CAA no Brasil",
    description:
      "Prancha de Comunicação Alternativa offline, rotina visual TDAH, Assistente IA em português, ruído marrom e prontuário LGPD para todas as idades.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CAA Neuro — App Gratuito para Autismo (TEA), TDAH e CAA",
    description:
      "Comunicação Alternativa offline, rotina visual sem culpa, Assistente IA e ruído marrom para crianças, adolescentes, adultos e clínicas no Brasil.",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192-v2.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon-180-v2.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CAA Neuro",
  },
};

export const viewport = {
  themeColor: "#0D9488",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const GLOBAL_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://caaneuro.online/#organization",
      name: "CAA Neuro",
      url: "https://caaneuro.online",
      logo: "https://caaneuro.online/icon-512-v2.png",
      description:
        "Plataforma brasileira gratuita para Autismo (TEA), TDAH, AuDHD e Comunicação Aumentativa e Alternativa (CAA).",
      areaServed: { "@type": "Country", name: "Brazil" },
      founder: {
        "@type": "Person",
        name: "Margareth Almeida",
        jobTitle: "Neuropsicopedagoga",
      },
      contactPoint: {
        "@type": "ContactPoint",
        email: "contato@caaneuro.online",
        contactType: "customer support",
        availableLanguage: ["Portuguese"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://caaneuro.online/#website",
      url: "https://caaneuro.online",
      name: "CAA Neuro",
      inLanguage: "pt-BR",
      publisher: { "@id": "https://caaneuro.online/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://caaneuro.online/#app",
      name: "CAA Neuro",
      url: "https://caaneuro.online",
      applicationCategory: "HealthApplication",
      applicationSubCategory: "Assistive Technology, Autism AAC & ADHD Support",
      operatingSystem: "Web, PWA, Android, iOS",
      inLanguage: "pt-BR",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "BRL",
        availability: "https://schema.org/InStock",
      },
      author: {
        "@type": "Person",
        name: "Margareth Almeida",
        jobTitle: "Neuropsicopedagoga",
      },
      audience: {
        "@type": "PeopleAudience",
        audienceType: "Pessoas com Autismo (TEA), TDAH, AuDHD, famílias, cuidadores, escolas e profissionais de saúde no Brasil",
      },
      featureList: [
        "Prancha de Comunicação Alternativa (CAA) offline com Fitzgerald Key",
        "Gravação da voz dos pais e cuidadores nos cards",
        "Modo Paciente bloqueado por PIN e varredura por acionador",
        "Rotina Visual TDAH e AuDHD com tarefas recorrentes gratuitas e filtro de energia",
        "Assistente Neuro IA em português (quebrar tarefas, despejo mental por voz, ajustar tom e ler subtexto)",
        "Timer visual com Ruído Marrom, Rosa, Chuva e Ondas 100% offline",
        "Curva estimada de medicação TDAH e Roda de 24 Emoções",
        "Diário de Crises ABA (A-B-C) criptografado e Cartão QR Code de Emergência",
        "Prontuário clínico criptografado (AES-256-GCM) e relatório PDF (Resolução CFFa 777/2025)",
      ],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider localization={ptBR}>
      <html lang="pt-BR">
        <head>
          <link rel="icon" href="/favicon.ico" sizes="any" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="manifest" href="/manifest.json" />
          <script
            dangerouslySetInnerHTML={{
              __html:
                'if(location.protocol==="http:"&&/(^|\\.)caaneuro\\.online$/i.test(location.hostname)){location.replace("https://"+location.host+location.pathname+location.search+location.hash);}',
            }}
          />
          <link rel="apple-touch-icon" href="/icon-180-v2.png" />
          <link rel="apple-touch-icon" sizes="180x180" href="/icon-180-v2.png" />
          <link rel="apple-touch-icon" sizes="167x167" href="/icon-167-v2.png" />
          <link rel="apple-touch-icon" sizes="152x152" href="/icon-152-v2.png" />
          <link rel="apple-touch-icon" sizes="120x120" href="/icon-120-v2.png" />
          <link rel="apple-touch-icon" sizes="76x76" href="/icon-76-v2.png" />
          <link rel="apple-touch-icon" sizes="57x57" href="/icon-57-v2.png" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="apple-mobile-web-app-title" content="CAA Neuro" />
          <meta name="mobile-web-app-capable" content="yes" />
          <meta name="theme-color" content="#0D9488" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(GLOBAL_JSON_LD) }}
          />
        </head>
        <body>
          <ErrorTracker />
          <Analytics />
          <NativeInit />
          <PwaUpdateBanner />
          <PWABanner />
          <ServiceWorkerRegister />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}

function ServiceWorkerRegister() {
  return (
    <Script id="caa-register-service-worker" strategy="afterInteractive">
      {`
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js')
                .then(function(reg) { console.log('SW registrado:', reg.scope); })
                .catch(function(err) { console.log('SW erro:', err); });
            });
          }
        `}
    </Script>
  );
}
