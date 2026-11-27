import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const privateDisallow = [
    "/api/",
    "/admin",
    "/pacientes",
    "/agenda",
    "/perfil",
    "/emergencia/",
    "/prancha/",
    "/aceitar-convite",
    "/upgrade/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/prancha$", "/autismo-caa", "/tdah", "/para-familias", "/clinicas-e-escolas", "/duvidas", "/llms.txt", "/llms-full.txt"],
        disallow: privateDisallow,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "GPTBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Applebot-Extended",
        ],
        allow: "/",
        disallow: privateDisallow,
      },
    ],
    sitemap: "https://caaneuro.online/sitemap.xml",
    host: "https://caaneuro.online",
  };
}
