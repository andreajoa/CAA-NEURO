import { NextResponse } from "next/server";
import { d1Query } from "../../../../lib/d1";
import { autorizado, garantirTabela } from "../../../../lib/painel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!autorizado(req)) return NextResponse.json({ error: "login" }, { status: 401 });
  const dias = [1, 7, 30, 90, 365].includes(Number(req.nextUrl.searchParams.get("dias")))
    ? Number(req.nextUrl.searchParams.get("dias")) : 30;
  const desde = `datetime('now','-${dias} days')`;
  const E = `analytics_events WHERE ts >= ${desde}`;

  try { await garantirTabela(d1Query); } catch (e) { console.error("painel tabela:", e?.message); }

  const consultas = {
    resumo: `SELECT COUNT(DISTINCT visitor_id) visitantes, COUNT(DISTINCT session_id) sessoes,
               SUM(type='pageview') paginas, SUM(type='click') cliques,
               COUNT(DISTINCT user_id) logados FROM ${E}`,
    cadastros: `SELECT COUNT(*) n FROM users WHERE created_at >= ${desde}`,
    totalUsuarios: `SELECT COUNT(*) n FROM users`,
    planos: `SELECT COALESCE(plano,'gratuito') plano, COUNT(*) n FROM users GROUP BY 1 ORDER BY 2 DESC`,
    porDia: `SELECT date(ts) dia, COUNT(DISTINCT visitor_id) visitantes, SUM(type='pageview') paginas,
               SUM(type='click') cliques FROM ${E} GROUP BY 1 ORDER BY 1`,
    cadastrosPorDia: `SELECT date(created_at) dia, COUNT(*) n FROM users WHERE created_at >= ${desde} GROUP BY 1 ORDER BY 1`,
    paginas: `SELECT path, COUNT(*) vistas, COUNT(DISTINCT visitor_id) pessoas FROM ${E} AND type='pageview'
               GROUP BY path ORDER BY vistas DESC LIMIT 25`,
    tempo: `SELECT path, ROUND(AVG(duration_ms)/1000.0,1) seg, COUNT(*) n FROM ${E} AND type='tempo'
               AND duration_ms > 0 GROUP BY path HAVING n >= 2 ORDER BY n DESC LIMIT 25`,
    cliques: `SELECT label, path, href, COUNT(*) n, COUNT(DISTINCT visitor_id) pessoas FROM ${E} AND type='click'
               GROUP BY label, path, href ORDER BY n DESC LIMIT 40`,
    origens: `SELECT COALESCE(NULLIF(utm_source,''), NULLIF(referrer,''), 'direto') origem,
               COUNT(DISTINCT visitor_id) pessoas FROM ${E} AND type='pageview' GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    campanhas: `SELECT utm_source, utm_medium, utm_campaign, COUNT(DISTINCT visitor_id) pessoas FROM ${E}
               AND utm_campaign IS NOT NULL AND utm_campaign != '' GROUP BY 1,2,3 ORDER BY 4 DESC LIMIT 15`,
    aparelhos: `SELECT COALESCE(device,'?') device, COUNT(DISTINCT visitor_id) pessoas FROM ${E} GROUP BY 1 ORDER BY 2 DESC`,
    navegadores: `SELECT COALESCE(browser,'?') browser, COUNT(DISTINCT visitor_id) pessoas FROM ${E} GROUP BY 1 ORDER BY 2 DESC`,
    paises: `SELECT COALESCE(country,'?') country, COUNT(DISTINCT visitor_id) pessoas FROM ${E} GROUP BY 1 ORDER BY 2 DESC LIMIT 10`,
    funil: `SELECT
               (SELECT COUNT(DISTINCT visitor_id) FROM ${E} AND type='pageview') visitaram,
               (SELECT COUNT(DISTINCT visitor_id) FROM ${E} AND type='pageview' AND (path LIKE '/sign-up%' OR path LIKE '/planos%')) foram_cadastro,
               (SELECT COUNT(*) FROM users WHERE created_at >= ${desde}) cadastraram,
               (SELECT COUNT(DISTINCT user_id) FROM ${E} AND user_id IS NOT NULL AND path NOT IN ('/','/sign-in','/sign-up')) usaram_app`,
    novosUsuarios: `SELECT u.email, COALESCE(u.plano,'gratuito') plano, u.created_at,
               (SELECT MAX(ts) FROM analytics_events a WHERE a.user_id = u.id) ultimo_acesso,
               (SELECT COUNT(*) FROM analytics_events a WHERE a.user_id = u.id AND a.type='pageview') paginas
               FROM users u ORDER BY u.created_at DESC LIMIT 60`,
    ativos: `SELECT a.user_id, u.email, COUNT(*) eventos, SUM(a.type='pageview') paginas, SUM(a.type='click') cliques,
               MAX(a.ts) ultimo, COUNT(DISTINCT a.session_id) sessoes
               FROM analytics_events a LEFT JOIN users u ON u.id = a.user_id
               WHERE a.ts >= ${desde} AND a.user_id IS NOT NULL GROUP BY a.user_id ORDER BY ultimo DESC LIMIT 60`,
    recentes: `SELECT a.ts, a.type, a.path, a.label, a.href, a.device, a.country, u.email, a.visitor_id
               FROM analytics_events a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT 120`,
    uso: `SELECT (SELECT COUNT(*) FROM patients) pacientes, (SELECT COUNT(*) FROM sessions) sessoes_terapia,
               (SELECT COUNT(*) FROM cards) cartoes,
               (SELECT COUNT(*) FROM sessions WHERE created_at >= ${desde}) sessoes_periodo`,
    erros: `SELECT COUNT(*) n FROM app_logs WHERE created_at >= ${desde}`,
  };

  const nomes = Object.keys(consultas);
  const res = await Promise.allSettled(nomes.map((k) => d1Query(consultas[k])));
  const out = { dias, geradoEm: new Date().toISOString(), falhas: {} };
  res.forEach((r, i) => {
    if (r.status === "fulfilled") out[nomes[i]] = r.value;
    else { out[nomes[i]] = []; out.falhas[nomes[i]] = String(r.reason?.message || r.reason).slice(0, 120); }
  });
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}
