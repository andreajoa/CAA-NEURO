import type { MetadataRoute } from "next";

const BASE = "https://caaneuro.online";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: Array<{ path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
    { path: "", priority: 1.0, freq: "daily" },
    { path: "/prancha-ia", priority: 0.96, freq: "weekly" },
    { path: "/prefeituras", priority: 0.93, freq: "monthly" },
    { path: "/autismo-caa", priority: 0.95, freq: "weekly" },
    { path: "/tdah", priority: 0.95, freq: "weekly" },
    { path: "/para-familias", priority: 0.92, freq: "weekly" },
    { path: "/clinicas-e-escolas", priority: 0.92, freq: "weekly" },
    { path: "/duvidas", priority: 0.88, freq: "weekly" },
    { path: "/prancha", priority: 0.88, freq: "weekly" },
    { path: "/recursos", priority: 0.82, freq: "monthly" },
    { path: "/como-funciona", priority: 0.8, freq: "monthly" },
    { path: "/para-quem", priority: 0.8, freq: "monthly" },
    { path: "/beneficios", priority: 0.78, freq: "monthly" },
    { path: "/profissionais", priority: 0.78, freq: "monthly" },
    { path: "/depoimentos", priority: 0.72, freq: "monthly" },
    { path: "/seguranca", priority: 0.7, freq: "monthly" },
    { path: "/privacidade", priority: 0.6, freq: "monthly" },
    { path: "/termos", priority: 0.6, freq: "monthly" },
    { path: "/suporte", priority: 0.6, freq: "monthly" },
  ];

  return routes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
