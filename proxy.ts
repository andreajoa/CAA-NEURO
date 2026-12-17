import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/autismo-caa(.*)",
  "/tdah(.*)",
  "/para-familias(.*)",
  "/clinicas-e-escolas(.*)",
  "/institucional(.*)",
  "/recursos(.*)",
  "/para-quem(.*)",
  "/beneficios(.*)",
  "/como-funciona(.*)",
  "/depoimentos(.*)",
  "/duvidas(.*)",
  "/planos(.*)",
  "/privacidade(.*)",
  "/seguranca(.*)",
  "/suporte(.*)",
  "/termos(.*)",
  "/emergencia(.*)",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/opengraph-image(.*)",
  "/twitter-image(.*)",
  "/dashboard(.*)",
  "/api/dashboard/(.*)",
  "/api/track",
  "/api/emergency",
  "/api/feedback",
  "/api/testimonials",
  "/api/images/search",
  "/api/images/file",
  "/api/health",
  "/api/share",
  "/api/tts",
  "/api/stripe/webhook",
  "/api/stripe/prancha/(.*)",
  "/api/backup-auto",
  "/api/clerk/webhook",
  "/api/clerk-webhook",
  "/api/templates(.*)",
  "/api/export-board(.*)",
  "/profissionais(.*)",
  "/prancha-ia(.*)",
  "/prefeituras(.*)",
  "/excluir-conta(.*)",
  "/api/ai-board",
  "/prancha",
  "/prancha/(.*)",
  "/aceitar-convite(.*)",
  "/__clerk(.*)",
]);

const isStatic = createRouteMatcher([
  "/manifest.json",
  "/sw.js",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
  "/favicon(.*)",
  "/icon-(.*)",
  "/cards/(.*)",
  "/hero-(.*)",
  "/logo(.*)",
  "/(.*).png",
  "/(.*).jpg",
  "/(.*).svg",
  "/(.*).webp",
  "/(.*).txt",
]);

export default clerkMiddleware(async (auth, req) => {
  const proto = req.headers.get("x-forwarded-proto");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  if (proto === "http" && /(^|\.)caaneuro\.online$/i.test(host)) {
    const httpsUrl = new URL(req.url);
    httpsUrl.protocol = "https:";
    httpsUrl.host = host;
    return NextResponse.redirect(httpsUrl, 308);
  }
  if (isStatic(req)) return;
  if (!isPublicRoute(req)) await auth.protect();
}, {
  // Login na página do próprio site (em português). No app das lojas o portal
  // externo do Clerk mostraria "Continuar com Google", que o Google bloqueia em WebView.
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|__clerk).*)"],
};
