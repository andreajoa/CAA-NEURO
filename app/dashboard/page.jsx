"use client";

import { useCallback, useEffect, useState } from "react";

const PERIODOS = [[1, "24 h"], [7, "7 dias"], [30, "30 dias"], [90, "90 dias"], [365, "1 ano"]];
const n = (v) => Number(v || 0).toLocaleString("pt-BR");
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : "—");
const quando = (ts) => {
  if (!ts) return "—";
  const d = new Date(String(ts).replace(" ", "T") + (String(ts).endsWith("Z") ? "" : "Z"));
  return isNaN(d) ? ts : d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};
const TIPO = { pageview: "abriu", click: "clicou", tempo: "ficou" };

function Login({ onOk }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);
  const entrar = async (e) => {
    e.preventDefault(); setBusy(true); setErro("");
    const r = await fetch("/api/dashboard/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha }) });
    setBusy(false);
    if (r.ok) onOk(); else setErro((await r.json().catch(() => ({}))).error || "Não foi possível entrar.");
  };
  return (
    <main className="pn-login">
      <form onSubmit={entrar} className="pn-card pn-login-box">
        <div className="pn-marca">CAA Neuro</div>
        <h1>Painel do app</h1>
        <p className="pn-muted">Acesso restrito. Digite a senha do painel.</p>
        <input type="password" autoFocus autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" aria-label="Senha" />
        {erro && <p className="pn-erro">{erro}</p>}
        <button disabled={busy || !senha}>{busy ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}

function Kpi({ rotulo, valor, sub }) {
  return (
    <div className="pn-card pn-kpi">
      <span className="pn-muted">{rotulo}</span>
      <strong>{valor}</strong>
      {sub && <small className="pn-muted">{sub}</small>}
    </div>
  );
}

function Barras({ linhas, chave, rotulo, valor, vazio = "Sem dados ainda." }) {
  const max = Math.max(1, ...linhas.map((l) => Number(l[valor] || 0)));
  if (!linhas.length) return <p className="pn-muted">{vazio}</p>;
  return (
    <ul className="pn-barras">
      {linhas.map((l, i) => (
        <li key={(l[chave] ?? "") + i}>
          <div className="pn-barra-txt"><span title={l[rotulo]}>{l[rotulo] || "—"}</span><b>{n(l[valor])}</b></div>
          <div className="pn-barra"><i style={{ width: `${(100 * Number(l[valor] || 0)) / max}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function Secao({ titulo, children, largo }) {
  return (
    <section className={`pn-card ${largo ? "pn-largo" : ""}`}>
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

function PorDia({ dias, cadastros }) {
  const cad = Object.fromEntries((cadastros || []).map((c) => [c.dia, c.n]));
  const max = Math.max(1, ...dias.map((d) => Number(d.visitantes || 0)));
  if (!dias.length) return <p className="pn-muted">As visitas começam a aparecer assim que alguém abrir o site.</p>;
  return (
    <div className="pn-dias">
      {dias.map((d) => (
        <div key={d.dia} className="pn-dia" title={`${d.dia}: ${d.visitantes} visitantes · ${d.paginas} páginas · ${cad[d.dia] || 0} cadastros`}>
          <span className="pn-dia-cad">{cad[d.dia] ? `+${cad[d.dia]}` : ""}</span>
          <i style={{ height: `${(100 * Number(d.visitantes || 0)) / max}%` }} />
          <small>{d.dia.slice(8, 10)}/{d.dia.slice(5, 7)}</small>
        </div>
      ))}
    </div>
  );
}

function Leituras({ d }) {
  const r = d.resumo?.[0] || {};
  const f = d.funil?.[0] || {};
  const out = [];
  const cad = Number(d.cadastros?.[0]?.n || 0);
  if (r.visitantes) out.push(`Taxa de cadastro no período: ${pct(cad, r.visitantes)} (${n(cad)} cadastros para ${n(r.visitantes)} visitantes).`);
  if (f.foram_cadastro && f.visitaram) out.push(`${pct(f.foram_cadastro, f.visitaram)} dos visitantes chegaram à página de cadastro ou planos; destes, ${pct(f.cadastraram, f.foram_cadastro)} concluíram.`);
  const ap = d.aparelhos?.[0];
  if (ap) out.push(`Aparelho mais usado: ${ap.device} (${pct(ap.pessoas, r.visitantes)} dos visitantes). Priorizar testes nele.`);
  const or = d.origens?.[0];
  if (or) out.push(`Principal origem de visitas: ${or.origem}.`);
  const lenta = [...(d.tempo || [])].sort((a, b) => b.seg - a.seg)[0];
  if (lenta) out.push(`Página onde as pessoas ficam mais tempo: ${lenta.path} (${lenta.seg}s em média).`);
  const semClique = (d.paginas || []).filter((p) => p.vistas >= 5 && !(d.cliques || []).some((c) => c.path === p.path)).slice(0, 3);
  if (semClique.length) out.push(`Páginas visitadas sem nenhum clique: ${semClique.map((p) => p.path).join(", ")}. Revisar chamada para ação.`);
  if (!out.length) return <p className="pn-muted">As leituras aparecem quando houver visitas no período.</p>;
  return <ul className="pn-leituras">{out.map((t) => <li key={t}>{t}</li>)}</ul>;
}

export default function Painel() {
  const [estado, setEstado] = useState("carregando");
  const [dias, setDias] = useState(30);
  const [d, setD] = useState(null);

  const carregar = useCallback(async (p = dias) => {
    const r = await fetch(`/api/dashboard/data?dias=${p}`, { cache: "no-store" });
    if (r.status === 401) { setEstado("login"); return; }
    if (!r.ok) { setEstado("erro"); return; }
    setD(await r.json()); setEstado("ok");
  }, [dias]);

  useEffect(() => { carregar(dias); }, [dias]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (estado !== "ok") return;
    const t = setInterval(() => carregar(dias), 60000);
    return () => clearInterval(t);
  }, [estado, dias, carregar]);

  const sair = async () => { await fetch("/api/dashboard/logout", { method: "POST" }); setEstado("login"); setD(null); };

  if (estado === "login") return <><style>{CSS}</style><Login onOk={() => carregar(dias)} /></>;
  if (estado !== "ok" || !d) return <><style>{CSS}</style><main className="pn"><p className="pn-muted">{estado === "erro" ? "Erro ao carregar. Tente atualizar." : "Carregando…"}</p></main></>;

  const r = d.resumo?.[0] || {};
  const f = d.funil?.[0] || {};
  const uso = d.uso?.[0] || {};
  const funil = [["Visitaram o site", f.visitaram], ["Abriram cadastro/planos", f.foram_cadastro], ["Cadastraram", f.cadastraram], ["Usaram o app logados", f.usaram_app]];
  const fmax = Math.max(1, ...funil.map(([, v]) => Number(v || 0)));

  return (
    <>
      <style>{CSS}</style>
      <main className="pn">
        <header className="pn-topo">
          <div>
            <div className="pn-marca">CAA Neuro</div>
            <h1>Painel do app</h1>
            <p className="pn-muted">Atualizado {quando(d.geradoEm)} · atualiza sozinho a cada minuto</p>
          </div>
          <div className="pn-acoes">
            <div className="pn-tabs" role="tablist">
              {PERIODOS.map(([v, t]) => <button key={v} role="tab" aria-selected={dias === v} className={dias === v ? "on" : ""} onClick={() => setDias(v)}>{t}</button>)}
            </div>
            <button className="pn-sec" onClick={() => carregar(dias)}>Atualizar</button>
            <button className="pn-sec" onClick={sair}>Sair</button>
          </div>
        </header>

        <div className="pn-kpis">
          <Kpi rotulo="Visitantes" valor={n(r.visitantes)} sub={`${n(r.sessoes)} sessões`} />
          <Kpi rotulo="Páginas vistas" valor={n(r.paginas)} sub={r.sessoes ? `${(r.paginas / r.sessoes).toFixed(1)} por sessão` : null} />
          <Kpi rotulo="Cliques" valor={n(r.cliques)} />
          <Kpi rotulo="Cadastros no período" valor={n(d.cadastros?.[0]?.n)} sub={`${n(d.totalUsuarios?.[0]?.n)} no total`} />
          <Kpi rotulo="Usuários logados ativos" valor={n(r.logados)} />
          <Kpi rotulo="Sessões de terapia" valor={n(uso.sessoes_periodo)} sub={`${n(uso.sessoes_terapia)} no total`} />
        </div>

        <div className="pn-grade">
          <Secao titulo="Leituras para melhorar" largo><Leituras d={d} /></Secao>

          <Secao titulo="Visitantes por dia (+ cadastros)" largo><PorDia dias={d.porDia || []} cadastros={d.cadastrosPorDia} /></Secao>

          <Secao titulo="Funil">
            <ul className="pn-barras">
              {funil.map(([t, v]) => (
                <li key={t}>
                  <div className="pn-barra-txt"><span>{t}</span><b>{n(v)}</b></div>
                  <div className="pn-barra pn-barra-funil"><i style={{ width: `${(100 * Number(v || 0)) / fmax}%` }} /></div>
                </li>
              ))}
            </ul>
          </Secao>

          <Secao titulo="De onde vieram"><Barras linhas={d.origens || []} chave="origem" rotulo="origem" valor="pessoas" /></Secao>

          <Secao titulo="Páginas mais vistas" largo>
            <table className="pn-tab">
              <thead><tr><th>Página</th><th>Vistas</th><th>Pessoas</th><th>Tempo médio</th></tr></thead>
              <tbody>
                {(d.paginas || []).map((p) => {
                  const t = (d.tempo || []).find((x) => x.path === p.path);
                  return <tr key={p.path}><td>{p.path}</td><td>{n(p.vistas)}</td><td>{n(p.pessoas)}</td><td>{t ? `${t.seg}s` : "—"}</td></tr>;
                })}
                {!d.paginas?.length && <tr><td colSpan={4} className="pn-muted">Sem visitas no período.</td></tr>}
              </tbody>
            </table>
          </Secao>

          <Secao titulo="Onde clicaram" largo>
            <table className="pn-tab">
              <thead><tr><th>Botão / link</th><th>Em qual página</th><th>Leva para</th><th>Cliques</th><th>Pessoas</th></tr></thead>
              <tbody>
                {(d.cliques || []).map((c, i) => <tr key={i}><td>{c.label}</td><td>{c.path}</td><td>{c.href || "—"}</td><td>{n(c.n)}</td><td>{n(c.pessoas)}</td></tr>)}
                {!d.cliques?.length && <tr><td colSpan={5} className="pn-muted">Sem cliques no período.</td></tr>}
              </tbody>
            </table>
          </Secao>

          <Secao titulo="Aparelhos"><Barras linhas={d.aparelhos || []} chave="device" rotulo="device" valor="pessoas" /></Secao>
          <Secao titulo="Navegadores"><Barras linhas={d.navegadores || []} chave="browser" rotulo="browser" valor="pessoas" /></Secao>
          <Secao titulo="Países"><Barras linhas={d.paises || []} chave="country" rotulo="country" valor="pessoas" /></Secao>
          <Secao titulo="Campanhas (UTM)">
            <Barras linhas={(d.campanhas || []).map((c) => ({ ...c, nome: [c.utm_source, c.utm_medium, c.utm_campaign].filter(Boolean).join(" · ") }))} chave="nome" rotulo="nome" valor="pessoas" vazio="Nenhum link com utm_campaign no período." />
          </Secao>

          <Secao titulo="Quem se cadastrou" largo>
            <table className="pn-tab">
              <thead><tr><th>E-mail</th><th>Plano</th><th>Cadastro</th><th>Último acesso</th><th>Páginas</th></tr></thead>
              <tbody>
                {(d.novosUsuarios || []).map((u, i) => <tr key={i}><td>{u.email || "—"}</td><td>{u.plano}</td><td>{quando(u.created_at)}</td><td>{quando(u.ultimo_acesso)}</td><td>{n(u.paginas)}</td></tr>)}
              </tbody>
            </table>
          </Secao>

          <Secao titulo="Quem usou o app no período" largo>
            <table className="pn-tab">
              <thead><tr><th>Usuário</th><th>Sessões</th><th>Páginas</th><th>Cliques</th><th>Último acesso</th></tr></thead>
              <tbody>
                {(d.ativos || []).map((u) => <tr key={u.user_id}><td>{u.email || u.user_id}</td><td>{n(u.sessoes)}</td><td>{n(u.paginas)}</td><td>{n(u.cliques)}</td><td>{quando(u.ultimo)}</td></tr>)}
                {!d.ativos?.length && <tr><td colSpan={5} className="pn-muted">Nenhum usuário logado no período.</td></tr>}
              </tbody>
            </table>
          </Secao>

          <Secao titulo="Uso do app">
            <ul className="pn-lista">
              <li><span>Pacientes cadastrados</span><b>{n(uso.pacientes)}</b></li>
              <li><span>Sessões de terapia</span><b>{n(uso.sessoes_terapia)}</b></li>
              <li><span>Cartões de comunicação</span><b>{n(uso.cartoes)}</b></li>
              <li><span>Erros registrados no período</span><b>{n(d.erros?.[0]?.n)}</b></li>
            </ul>
          </Secao>
          <Secao titulo="Planos"><Barras linhas={d.planos || []} chave="plano" rotulo="plano" valor="n" /></Secao>

          <Secao titulo="Atividade recente" largo>
            <table className="pn-tab pn-tab-mini">
              <thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Página</th><th>Aparelho</th></tr></thead>
              <tbody>
                {(d.recentes || []).map((e, i) => (
                  <tr key={i}>
                    <td>{quando(e.ts)}</td>
                    <td>{e.email || `visitante ${String(e.visitor_id || "").slice(0, 6)}`}</td>
                    <td>{TIPO[e.type] || e.type}{e.label ? ` “${e.label}”` : ""}</td>
                    <td>{e.path}</td>
                    <td>{e.device}{e.country ? ` · ${e.country}` : ""}</td>
                  </tr>
                ))}
                {!d.recentes?.length && <tr><td colSpan={5} className="pn-muted">Ainda sem atividade registrada.</td></tr>}
              </tbody>
            </table>
          </Secao>
        </div>
        {Object.keys(d.falhas || {}).length > 0 && <p className="pn-muted pn-rodape">Alguns blocos não carregaram: {Object.keys(d.falhas).join(", ")}.</p>}
      </main>
    </>
  );
}

const CSS = `
.pn,.pn-login{--azul:#1B2D5B;--terra:#C76B4A;--creme:#F2E8E1;--teal:#0D9488;--txt:#1d2433;--mut:#6b7280;--linha:#e7e1da;
  min-height:100vh;background:#faf7f4;color:var(--txt);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.pn{max-width:1240px;margin:0 auto;padding:28px 20px 60px}
.pn h1{font-size:28px;margin:2px 0 4px;color:var(--azul);letter-spacing:-.01em}
.pn h2{font-size:15px;margin:0 0 14px;color:var(--azul)}
.pn-marca{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--terra)}
.pn-muted{color:var(--mut);font-size:13px}
.pn-card{background:#fff;border:1px solid var(--linha);border-radius:14px;padding:18px}
.pn-topo{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:20px}
.pn-acoes{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pn-tabs{display:flex;background:#fff;border:1px solid var(--linha);border-radius:10px;padding:3px}
.pn-tabs button{border:0;background:transparent;padding:7px 12px;border-radius:8px;font-size:13px;cursor:pointer;color:var(--txt)}
.pn-tabs button.on{background:var(--azul);color:#fff}
.pn-sec{border:1px solid var(--linha);background:#fff;padding:8px 12px;border-radius:10px;font-size:13px;cursor:pointer}
.pn-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:12px}
.pn-kpi{display:flex;flex-direction:column;gap:4px}
.pn-kpi strong{font-size:28px;color:var(--azul);font-variant-numeric:tabular-nums}
.pn-grade{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.pn-largo{grid-column:1/-1}
.pn-barras{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.pn-barra-txt{display:flex;justify-content:space-between;gap:10px;font-size:13px;margin-bottom:4px}
.pn-barra-txt span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pn-barra{height:8px;background:var(--creme);border-radius:99px;overflow:hidden}
.pn-barra i{display:block;height:100%;background:var(--teal);border-radius:99px}
.pn-barra-funil i{background:var(--terra)}
.pn-dias{display:flex;align-items:flex-end;gap:4px;height:180px;overflow-x:auto;padding-top:18px}
.pn-dia{flex:1;min-width:18px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;position:relative}
.pn-dia i{display:block;width:100%;background:var(--teal);border-radius:4px 4px 0 0;min-height:2px}
.pn-dia small{font-size:10px;color:var(--mut)}
.pn-dia-cad{font-size:10px;font-weight:700;color:var(--terra)}
.pn-tab{width:100%;border-collapse:collapse;font-size:13px}
.pn-tab th{text-align:left;color:var(--mut);font-weight:600;padding:6px 8px;border-bottom:1px solid var(--linha)}
.pn-tab td{padding:7px 8px;border-bottom:1px solid #f2ede8;word-break:break-word}
.pn-tab-mini td{font-size:12px}
.pn-largo{overflow-x:auto}
.pn-lista{list-style:none;margin:0;padding:0}
.pn-lista li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f2ede8;font-size:14px}
.pn-leituras{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px}
.pn-rodape{margin-top:16px}
.pn-login{display:grid;place-items:center;padding:20px}
.pn-login-box{width:100%;max-width:360px;display:flex;flex-direction:column;gap:10px}
.pn-login h1{font-size:24px;margin:0;color:var(--azul)}
.pn-login input{padding:12px;border:1px solid var(--linha);border-radius:10px;font-size:16px}
.pn-login button{padding:12px;border:0;border-radius:10px;background:var(--azul);color:#fff;font-size:15px;font-weight:600;cursor:pointer}
.pn-login button:disabled{opacity:.6}
.pn-erro{color:#b42318;font-size:13px;margin:0}
@media (max-width:760px){.pn-grade{grid-template-columns:1fr}.pn h1{font-size:24px}}
`;
