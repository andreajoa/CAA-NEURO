import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import InstallAppButton from "./InstallAppButton";

export default function SeoPillarLayout({
  eyebrow,
  h1,
  tldr,
  canonicalPath,
  updatedLabel = "Novembro de 2026",
  sections = [],
  comparisonRows = [],
  faqs = [],
}) {
  const canonicalUrl = `https://caaneuro.online${canonicalPath}`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "CAA Neuro", item: "https://caaneuro.online" },
          { "@type": "ListItem", position: 2, name: h1, item: canonicalUrl },
        ],
      },
      {
        "@type": "Article",
        headline: h1,
        description: tldr,
        inLanguage: "pt-BR",
        datePublished: "2026-11-27",
        dateModified: "2026-11-27",
        mainEntityOfPage: canonicalUrl,
        author: {
          "@type": "Person",
          name: "Margareth Almeida",
          jobTitle: "Neuropsicopedagoga",
        },
        publisher: {
          "@type": "Organization",
          name: "CAA Neuro",
          url: "https://caaneuro.online",
          logo: { "@type": "ImageObject", url: "https://caaneuro.online/icon-512-v2.png" },
        },
      },
      ...(faqs.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main
      className={GeistSans.className}
      style={{ minHeight: "100vh", background: "#FAF6F2", color: "#1B2D5B", lineHeight: 1.65 }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* Top Bar */}
      <header
        style={{
          borderBottom: "1px solid rgba(27,45,91,0.12)",
          background: "#FFFFFF",
          padding: "14px 20px",
        }}
      >
        <div
          style={{
            maxWidth: "960px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "#1B2D5B" }}>
            <img src="/logo.png" alt="CAA Neuro" style={{ height: "34px", width: "auto" }} />
            <span style={{ fontWeight: 900, fontSize: "18px", letterSpacing: "-0.03em" }}>
              CAA <span style={{ color: "#C76B4A" }}>Neuro</span>
            </span>
          </Link>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Link
              href="/sign-in"
              style={{ padding: "8px 16px", borderRadius: "10px", border: "1.5px solid #1B2D5B", color: "#1B2D5B", textDecoration: "none", fontWeight: 700, fontSize: "13.5px" }}
            >
              Entrar
            </Link>
            <Link
              href="/sign-up"
              style={{ padding: "9px 18px", borderRadius: "10px", background: "#C76B4A", color: "#FFFFFF", textDecoration: "none", fontWeight: 800, fontSize: "13.5px" }}
            >
              Cadastrar grátis
            </Link>
          </div>
        </div>
      </header>

      <article style={{ maxWidth: "900px", margin: "0 auto", padding: "36px 20px 64px" }}>
        {/* Breadcrumb */}
        <nav aria-label="Navegação estrutural" style={{ fontSize: "12.5px", color: "#64748b", marginBottom: "14px" }}>
          <Link href="/" style={{ color: "#0D9488", textDecoration: "none", fontWeight: 700 }}>
            CAA Neuro
          </Link>{" "}
          / <span>{eyebrow}</span>
        </nav>

        <div
          style={{
            display: "inline-block",
            background: "#DCFCE7",
            color: "#166534",
            padding: "5px 12px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 800,
            marginBottom: "14px",
          }}
        >
          {eyebrow} · 100% Gratuito no Brasil
        </div>

        <h1 style={{ fontSize: "clamp(2rem, 4.2vw, 3rem)", lineHeight: 1.08, fontWeight: 900, letterSpacing: "-0.035em", margin: "0 0 18px" }}>
          {h1}
        </h1>

        {/* TL;DR box — optimized for Google AI Overview, ChatGPT & Perplexity extraction */}
        <section
          aria-label="Resumo direto"
          style={{
            background: "#FFFFFF",
            borderLeft: "5px solid #0D9488",
            borderRadius: "14px",
            padding: "18px 20px",
            marginBottom: "28px",
            boxShadow: "0 4px 18px rgba(27,45,91,0.05)",
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: 800, color: "#0D9488", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>
            Resumo direto
          </div>
          <p style={{ margin: 0, fontSize: "16px", color: "#1B2D5B", fontWeight: 500 }}>{tldr}</p>
        </section>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "38px" }}>
          <Link
            href="/sign-up"
            style={{ background: "#C76B4A", color: "white", textDecoration: "none", padding: "14px 24px", borderRadius: "12px", fontWeight: 800, fontSize: "15px" }}
          >
            Criar conta grátis agora →
          </Link>
          <InstallAppButton
            className=""
          >
            <span
              style={{
                display: "inline-block",
                background: "white",
                color: "#1B2D5B",
                border: "1.5px solid #1B2D5B",
                padding: "13px 20px",
                borderRadius: "12px",
                fontWeight: 800,
                fontSize: "14.5px",
              }}
            >
              🦕 Baixar App no celular (PWA)
            </span>
          </InstallAppButton>
        </div>

        {/* Main educational sections */}
        {sections.map((sec) => (
          <section key={sec.title} style={{ marginBottom: "32px" }}>
            <h2 style={{ fontSize: "23px", fontWeight: 850, letterSpacing: "-0.02em", margin: "0 0 10px", color: "#1B2D5B" }}>
              {sec.title}
            </h2>
            <p style={{ margin: "0 0 12px", color: "#334155", fontSize: "15.5px" }}>{sec.body}</p>
            {sec.bullets?.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "7px", color: "#334155", fontSize: "15px" }}>
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* Comparison Table — high citation value for GEO */}
        {comparisonRows.length > 0 && (
          <section style={{ marginBottom: "38px" }}>
            <h2 style={{ fontSize: "23px", fontWeight: 850, margin: "0 0 14px", color: "#1B2D5B" }}>
              Comparativo direto no Brasil
            </h2>
            <div style={{ overflowX: "auto", background: "white", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead>
                  <tr style={{ background: "#1B2D5B", color: "white", textAlign: "left" }}>
                    <th style={{ padding: "12px 14px" }}>Recurso</th>
                    <th style={{ padding: "12px 14px" }}>CAA Neuro (Brasil)</th>
                    <th style={{ padding: "12px 14px" }}>Apps tradicionais pagos / em inglês</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map(([feat, caa, other]) => (
                    <tr key={feat} style={{ borderTop: "1px solid #e2e8f0" }}>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: "#1B2D5B" }}>{feat}</td>
                      <td style={{ padding: "11px 14px", color: "#0F766E", fontWeight: 700 }}>{caa}</td>
                      <td style={{ padding: "11px 14px", color: "#64748b" }}>{other}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <section style={{ marginBottom: "40px" }}>
            <h2 style={{ fontSize: "23px", fontWeight: 850, margin: "0 0 14px", color: "#1B2D5B" }}>
              Perguntas frequentes
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {faqs.map((f) => (
                <div key={f.q} style={{ background: "white", borderRadius: "14px", border: "1px solid #e2e8f0", padding: "16px 18px" }}>
                  <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: "#1B2D5B" }}>{f.q}</h3>
                  <p style={{ margin: 0, fontSize: "14.5px", color: "#475569" }}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* E-E-A-T Author & Cross-links */}
        <section
          style={{
            background: "#1B2D5B",
            color: "#FAF6F2",
            borderRadius: "18px",
            padding: "22px 24px",
            marginBottom: "28px",
          }}
        >
          <div style={{ fontSize: "11.5px", fontWeight: 800, color: "#E8B4A8", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Responsabilidade técnica · Atualizado em {updatedLabel}
          </div>
          <div style={{ fontSize: "20px", fontWeight: 900, marginTop: "4px" }}>Margareth Almeida — Neuropsicopedagoga</div>
          <p style={{ margin: "8px 0 0", fontSize: "14px", color: "rgba(255,250,246,0.8)" }}>
            Conteúdo revisado para famílias, pessoas neurodivergentes e profissionais do Brasil. O CAA Neuro é uma ferramenta assistiva e educacional — não substitui diagnóstico médico.
          </p>
        </section>

        <nav aria-label="Guias relacionados" style={{ display: "flex", gap: "10px", flexWrap: "wrap", fontSize: "13.5px" }}>
          {[
            ["/autismo-caa", "Autismo (TEA) e CAA"],
            ["/tdah", "TDAH e AuDHD"],
            ["/para-familias", "Para Famílias"],
            ["/clinicas-e-escolas", "Clínicas e Escolas"],
            ["/duvidas", "Dúvidas Frequentes"],
            ["/prancha", "Material Impresso (R$ 9,90)"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              style={{
                background: "white",
                border: "1px solid #d1d5db",
                borderRadius: "999px",
                padding: "7px 14px",
                color: "#1B2D5B",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </article>
    </main>
  );
}
