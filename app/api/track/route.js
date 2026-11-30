import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { d1Query } from "../../../lib/d1";
import { garantirTabela } from "../../../lib/painel";

export const runtime = "nodejs";

// Analytics próprio (sem IP, sem texto digitado): visitas, cliques e tempo por página para o /dashboard.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|python|curl|wget/i;
const TIPOS = new Set(["pageview", "click", "tempo"]);
const corta = (v, n) => (v == null ? null : String(v).slice(0, n));

function navegador(ua) {
  if (/edg\//i.test(ua)) return "Edge";
  if (/samsungbrowser/i.test(ua)) return "Samsung";
  if (/instagram/i.test(ua)) return "Instagram";
  if (/fban|fbav/i.test(ua)) return "Facebook";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua)) return "Safari";
  return "Outro";
}

export async function POST(req) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  let body;
  try { body = JSON.parse(await req.text()); } catch { return new NextResponse(null, { status: 400 }); }
  const lista = (Array.isArray(body?.events) ? body.events : []).filter((e) => TIPOS.has(e?.type)).slice(0, 40);
  if (!lista.length) return new NextResponse(null, { status: 204 });

  let userId = null;
  try { userId = (await auth()).userId || null; } catch {}
  const pais = req.headers.get("cf-ipcountry") || null;
  const nav = navegador(ua);
  const linhas = lista.map((e) => ({
    type: e.type,
    path: corta(e.path, 300),
    label: corta(e.label, 120),
    href: corta(e.href, 300),
    referrer: corta(e.referrer, 120),
    utm_source: corta(e.utm_source, 80),
    utm_medium: corta(e.utm_medium, 80),
    utm_campaign: corta(e.utm_campaign, 120),
    visitor_id: corta(body.v, 40),
    session_id: corta(body.s, 40),
    user_id: userId,
    device: corta(body.device, 30),
    browser: nav,
    country: corta(pais, 4),
    duration_ms: Number.isFinite(e.duration_ms) ? Math.min(Math.max(0, Math.round(e.duration_ms)), 3600000) : null,
  }));

  try {
    await garantirTabela(d1Query);
    const cols = Object.keys(linhas[0]);
    await d1Query(
      `INSERT INTO analytics_events (${cols.join(",")})
       SELECT ${cols.map((c) => `json_extract(value,'$.${c}')`).join(",")} FROM json_each(?)`,
      [JSON.stringify(linhas)]
    );
  } catch (e) {
    console.error("track:", e?.message);
  }
  return new NextResponse(null, { status: 204 });
}
