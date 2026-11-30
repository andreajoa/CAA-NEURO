"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Analytics próprio para o /dashboard: página vista, clique (rótulo do botão/link, nunca texto digitado) e tempo na página.
const FORA = /^\/(dashboard|api|__clerk)/;

function id(store, chave) {
  try {
    let v = store.getItem(chave);
    if (!v) { v = (crypto.randomUUID?.() || String(Math.random()).slice(2)).slice(0, 36); store.setItem(chave, v); }
    return v;
  } catch { return null; }
}

function aparelho() {
  try {
    if (window.Capacitor?.isNativePlatform?.()) return "app nativo";
    if (window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone) return "app instalado (PWA)";
  } catch {}
  const ua = navigator.userAgent || "";
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "celular";
  return "computador";
}

let fila = [];
function enviar(final) {
  if (!fila.length) return;
  const body = JSON.stringify({ v: id(localStorage, "caa_vid"), s: id(sessionStorage, "caa_sid"), device: aparelho(), events: fila.splice(0, 40) });
  try {
    if (final && navigator.sendBeacon) { navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" })); return; }
    fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
  } catch {}
}

function rotulo(el) {
  const t = el.getAttribute("data-track") || el.getAttribute("aria-label") || el.getAttribute("title")
    || (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim() || el.querySelector?.("img")?.alt || el.tagName.toLowerCase();
  return t.slice(0, 120);
}

export default function Analytics() {
  const pathname = usePathname();
  const inicio = useRef({ path: null, t: 0 });

  useEffect(() => {
    const clique = (ev) => {
      try {
        const el = ev.target?.closest?.("a,button,[role=button],[data-track],summary,label");
        if (!el || FORA.test(location.pathname)) return;
        let href = null;
        if (el.tagName === "A" && el.href) {
          const u = new URL(el.href, location.href);
          href = u.origin === location.origin ? u.pathname : u.host + u.pathname;
        }
        fila.push({ type: "click", path: location.pathname, label: rotulo(el), href });
        if (fila.length >= 10) enviar(false);
      } catch {}
    };
    const sair = () => {
      if (document.visibilityState === "hidden") {
        const c = inicio.current;
        if (c.path && c.t) { fila.push({ type: "tempo", path: c.path, duration_ms: Date.now() - c.t }); c.t = Date.now(); }
        enviar(true);
      }
    };
    const timer = setInterval(() => enviar(false), 15000);
    document.addEventListener("click", clique, true);
    document.addEventListener("visibilitychange", sair);
    window.addEventListener("pagehide", sair);
    return () => { clearInterval(timer); document.removeEventListener("click", clique, true); document.removeEventListener("visibilitychange", sair); window.removeEventListener("pagehide", sair); };
  }, []);

  useEffect(() => {
    try {
      const c = inicio.current;
      if (c.path && c.t && c.path !== pathname) fila.push({ type: "tempo", path: c.path, duration_ms: Date.now() - c.t });
      inicio.current = { path: pathname, t: Date.now() };
      if (!pathname || FORA.test(pathname)) return;
      const q = new URLSearchParams(location.search);
      let ref = null;
      try { if (document.referrer) { const r = new URL(document.referrer); if (r.host !== location.host) ref = r.host.replace(/^www\./, ""); } } catch {}
      fila.push({ type: "pageview", path: pathname, referrer: ref, utm_source: q.get("utm_source"), utm_medium: q.get("utm_medium"), utm_campaign: q.get("utm_campaign") });
      enviar(false);
    } catch {}
  }, [pathname]);

  return null;
}
