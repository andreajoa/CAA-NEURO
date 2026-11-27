const CACHE = "caa-neuro-v13";

const CARDS_IMAGES = [
  "/cards/level-1/sim.webp?v=20260521-optimized",
  "/cards/level-1/nao.webp?v=20260521-optimized",
  "/cards/level-1/ajuda.webp?v=20260521-optimized",
  "/cards/level-1/mais.webp?v=20260521-optimized",
  "/cards/level-1/agua.webp?v=20260521-optimized",
  "/cards/level-1/comer.webp?v=20260521-optimized",
  "/cards/level-1/banheiro.webp?v=20260521-optimized",
  "/cards/level-1/dormir.webp?v=20260521-optimized",
  "/cards/level-1/feliz.webp?v=20260521-optimized",
  "/cards/level-1/triste.webp?v=20260521-optimized",
  "/cards/level-1/medo.webp?v=20260521-optimized",
  "/cards/level-1/bravo.webp?v=20260521-optimized",
  "/cards/level-1/brincar.webp?v=20260521-optimized",
  "/cards/level-1/parar.webp?v=20260521-optimized",
  "/cards/level-1/esperar.webp?v=20260521-optimized",
  "/cards/level-1/dor.webp?v=20260521-optimized",
  "/cards/level-1/remedio.webp?v=20260521-optimized",
  "/cards/level-1/escola.webp?v=20260521-optimized",
  "/cards/level-1/tomar-banho.webp?v=20260521-optimized",
  "/cards/level-1/sair.webp?v=20260521-optimized",
  "/cards/level-1/passear.webp?v=20260521-optimized",
  "/cards/level-1/cansado.webp?v=20260521-optimized",
  "/cards/level-1/acabou.webp?v=20260521-optimized",
  "/cards/level-1/me-da.webp?v=20260521-optimized",
  "/cards/level-1/nao-quero.webp?v=20260521-optimized",
];

const STATIC = [
  "/manifest.json",
  "/logo.png",
  "/dino-mascot.png",
  "/icon-192-v2.png",
  "/icon-512-v2.png",
];

// Rotas seguras para abrir offline (prancha, modo paciente, rotina, foco, sos, diário, emergência)
const OFFLINE_SHELL_PREFIXES = [
  "/inicio",
  "/dino",
  "/app",
  "/paciente",
  "/diario",
  "/emergencia",
  "/rotina",
  "/assistente",
  "/foco",
  "/bem-estar",
  "/sos",
  "/prancha/",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        await cache.addAll(STATIC).catch(() => {});
        await Promise.allSettled(
          CARDS_IMAGES.map((url) =>
            fetch(url)
              .then((res) => {
                if (res.ok) return cache.put(url, res);
              })
              .catch(() => {})
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);

  if (url.origin !== self.location.origin) return;
  if (url.protocol === "chrome-extension:" || url.protocol === "moz-extension:") return;
  if (e.request.method !== "GET") return;

  // Imagens de cards e arquivos R2: cache-first (instantâneo e funciona offline)
  if (url.pathname.startsWith("/cards/") || url.pathname === "/api/images/file") {
    e.respondWith(
      caches.match(e.request).then((cached) => {
        if (cached) return cached;
        return fetch(e.request)
          .then((res) => {
            if (res.ok && res.body) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => new Response("", { status: 404 }));
      })
    );
    return;
  }

  // Demais APIs clínicas: nunca cacheadas no SW (proteção LGPD multi-usuário)
  if (url.pathname.startsWith("/api/")) {
    e.respondWith(
      fetch(e.request).catch(
        () =>
          new Response(JSON.stringify({ error: "offline" }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          })
      )
    );
    return;
  }

  // Assets estáticos Next e PWA: cache-first
  if (url.pathname.startsWith("/_next/static/") || STATIC.includes(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then((cached) => {
        if (cached) return cached;
        return fetch(e.request).then((res) => {
          if (res.ok && res.body) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Navegação nas telas de uso diário offline: network-first com fallback para cache
  const isOfflineRoute = OFFLINE_SHELL_PREFIXES.some((p) => url.pathname.startsWith(p));
  if (e.request.mode === "navigate" && isOfflineRoute) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok && res.body) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(e.request);
          if (cached) return cached;
          const fallbackPath = url.pathname.startsWith("/paciente") ? "/paciente" : "/app";
          const shell = await caches.match(fallbackPath);
          if (shell) return shell;
          return new Response(
            `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAA Neuro Offline</title></head><body style="font-family:system-ui;padding:32px;text-align:center;background:#F2E8E1;color:#1B2D5B"><h2>Sem conexão no momento</h2><p>Abra a Prancha CAA ou o Modo Paciente uma vez com internet para deixá-los prontos offline.</p><button onclick="location.reload()" style="background:#C76B4A;color:#fff;border:none;padding:12px 24px;border-radius:10px;font-weight:700;font-size:15px">Tentar novamente</button></body></html>`,
            { headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        })
    );
    return;
  }

  e.respondWith(fetch(e.request));
});
