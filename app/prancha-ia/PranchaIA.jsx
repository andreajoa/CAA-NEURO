"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getFitzgeraldStyle } from "../components/AccessibilityEngine";

const EXEMPLOS = [
  "Consulta no dentista",
  "Hora do lanche na escola",
  "Recepção da UBS",
  "Corte de cabelo",
  "Brincar no parquinho da praça",
  "Banho e hora de dormir",
  "Supermercado com a mamãe",
  "Aula de educação física",
];

const PUBLICOS = [
  { id: "crianca", label: "Criança" },
  { id: "escolar", label: "Escola / AEE" },
  { id: "adolescente", label: "Adolescente" },
  { id: "adulto", label: "Adulto / idoso" },
  { id: "publico", label: "Placa em espaço público" },
];

const QTDS = [9, 12, 16, 20, 24, 30];
const STORE_KEY = "caa-pranchas-ia";

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
  } catch {
    return [];
  }
}

function persist(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 40)));
  } catch {}
}

export default function PranchaIA() {
  const [texto, setTexto] = useState("");
  const [publico, setPublico] = useState("crianca");
  const [quantidade, setQuantidade] = useState(16);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [board, setBoard] = useState(null);
  const [editando, setEditando] = useState(false);
  const [tela, setTela] = useState(false);
  const [frase, setFrase] = useState([]);
  // iPhone/iPad (Safari ou app da App Store) usam o Acesso Guiado; Android usa a fixação de tela.
  const [apple, setApple] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent || "";
    setApple(/iPhone|iPad|iPod/i.test(ua) || window.Capacitor?.getPlatform?.() === "ios");
  }, []);
  const [printMode, setPrintMode] = useState("a4");
  const [salvas, setSalvas] = useState([]);
  const audioRef = useRef(null);

  useEffect(() => {
    setSalvas(loadSaved());
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setTexto(q.slice(0, 300));
  }, []);

  async function gerar(e) {
    e?.preventDefault?.();
    if (texto.trim().length < 3) {
      setErro("Escreva a situação em poucas palavras. Ex.: consulta no dentista.");
      return;
    }
    setLoading(true);
    setErro("");
    setBoard(null);
    setFrase([]);
    try {
      const res = await fetch("/api/ai-board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto, publico, quantidade }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não consegui montar a prancha agora.");
      const novo = { ...data, id: Date.now(), texto, criadoEm: new Date().toISOString() };
      setBoard(novo);
      const lista = [novo, ...loadSaved().filter((b) => b.texto !== texto)];
      persist(lista);
      setSalvas(lista.slice(0, 40));
      setTimeout(() => document.getElementById("prancha-gerada")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  }

  function falarNavegador(t) {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "pt-BR";
    u.rate = 0.9;
    const v = window.speechSynthesis.getVoices().find((x) => x.lang === "pt-BR");
    if (v) u.voice = v;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  async function falar(t) {
    if (!t) return;
    if (!navigator.onLine) return falarNavegador(t);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: t, lang: "pt-BR" }),
      });
      const data = await res.json();
      if (data.audio) {
        audioRef.current?.pause?.();
        audioRef.current = new Audio(`data:audio/mp3;base64,${data.audio}`);
        await audioRef.current.play();
        return;
      }
    } catch {}
    falarNavegador(t);
  }

  function tocar(card) {
    if (editando) return;
    setFrase((f) => [...f, card.rotulo].slice(-8));
    falar(card.fala || card.rotulo);
  }

  function atualizar(idx, patch) {
    setBoard((b) => {
      const cartoes = b.cartoes.map((c, i) => (i === idx ? { ...c, ...patch } : c));
      const novo = { ...b, cartoes };
      const lista = loadSaved().map((x) => (x.id === b.id ? novo : x));
      persist(lista);
      setSalvas(lista);
      return novo;
    });
  }

  function trocarFigura(idx) {
    const c = board.cartoes[idx];
    const alts = c.alternativas || [];
    if (!alts.length) return;
    atualizar(idx, { image: alts[0], alternativas: [...alts.slice(1), c.image].filter(Boolean) });
  }

  function remover(idx) {
    setBoard((b) => {
      const novo = { ...b, cartoes: b.cartoes.filter((_, i) => i !== idx) };
      const lista = loadSaved().map((x) => (x.id === b.id ? novo : x));
      persist(lista);
      setSalvas(lista);
      return novo;
    });
  }

  function imprimir(modo) {
    setPrintMode(modo);
    setTimeout(() => window.print(), 120);
  }

  function apagarSalva(id) {
    const lista = loadSaved().filter((b) => b.id !== id);
    persist(lista);
    setSalvas(lista);
    if (board?.id === id) setBoard(null);
  }

  async function abrirTela() {
    setTela(true);
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {}
  }

  async function fecharTela() {
    setTela(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {}
  }

  const cols = printMode === "placa" ? 3 : board && board.cartoes.length <= 12 ? 3 : 4;

  return (
    <main className="pia">
      <style>{css(cols, printMode)}</style>

      {!tela && (
        <section className="pia-hero no-print">
          <span className="pia-badge">✨ Inteligência artificial · 100% grátis</span>
          <h1>Escreva a situação. A IA monta a prancha.</h1>
          <p>
            Digite algo como <strong>“consulta no dentista”</strong> e receba uma prancha de Comunicação Alternativa pronta: figuras,
            voz ao tocar e cores Fitzgerald. Use no celular ou imprima em A4 e em placa para escola, UBS e praça.
          </p>

          <form onSubmit={gerar} className="pia-form">
            <label htmlFor="pia-texto" className="pia-label">Qual é a situação?</label>
            <textarea
              id="pia-texto"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="Ex.: ir ao dentista pela primeira vez"
            />
            <div className="pia-chips">
              {EXEMPLOS.map((ex) => (
                <button type="button" key={ex} onClick={() => setTexto(ex)} className="pia-chip">
                  {ex}
                </button>
              ))}
            </div>
            <div className="pia-row">
              <label>
                Para quem
                <select value={publico} onChange={(e) => setPublico(e.target.value)}>
                  {PUBLICOS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </label>
              <label>
                Cartões
                <select value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))}>
                  {QTDS.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={loading} className="pia-go">
                {loading ? "Montando a prancha…" : "✨ Criar prancha"}
              </button>
            </div>
            {loading && <p className="pia-wait">A IA está escolhendo as palavras e buscando as figuras. Leva uns 10 segundos.</p>}
            {erro && (
              <p className="pia-erro">
                {erro}{" "}
                {/cadastro|conta grátis/i.test(erro) && <Link href="/sign-up">Criar conta grátis →</Link>}
              </p>
            )}
          </form>
        </section>
      )}

      {board && (
        <section id="prancha-gerada" className={tela ? "pia-board pia-full" : "pia-board"}>
          <div className="pia-toolbar no-print">
            <h2>{board.titulo}</h2>
            <div className="pia-actions">
              {tela ? (
                <button onClick={fecharTela} className="pia-btn">✕ Sair da tela cheia</button>
              ) : (
                <>
                  <button onClick={abrirTela} className="pia-btn pia-primary">▶ Usar como comunicador</button>
                  <button onClick={() => imprimir("a4")} className="pia-btn">🖨️ Imprimir A4 / PDF</button>
                  <button onClick={() => imprimir("placa")} className="pia-btn">🪧 Imprimir placa</button>
                  <button onClick={() => setEditando((v) => !v)} className="pia-btn">{editando ? "✓ Pronto" : "✏️ Editar"}</button>
                </>
              )}
            </div>
          </div>

          {(tela || frase.length > 0) && (
            <div className="pia-frase no-print">
              <span>{frase.join(" · ") || "Toque nas figuras para falar"}</span>
              {frase.length > 0 && (
                <>
                  <button onClick={() => falar(frase.join(" "))} className="pia-btn pia-primary">🔊 Falar</button>
                  <button onClick={() => setFrase([])} className="pia-btn">Limpar</button>
                </>
              )}
            </div>
          )}

          <div className="pia-print-title">{board.titulo}</div>
          <div className="pia-grid">
            {board.cartoes.map((c, i) => {
              const fz = getFitzgeraldStyle(c.categoria);
              return (
                <div key={`${c.rotulo}-${i}`} className="pia-card" style={{ borderColor: fz.border, background: fz.bg }}>
                  <button type="button" onClick={() => tocar(c)} className="pia-card-hit" aria-label={`Falar: ${c.fala || c.rotulo}`}>
                    {c.image ? <img src={c.image} alt="" loading="lazy" crossOrigin="anonymous" /> : <span className="pia-noimg">🗣️</span>}
                    {editando ? null : <span className="pia-rot">{c.rotulo}</span>}
                  </button>
                  {editando && (
                    <div className="pia-edit no-print">
                      <input value={c.rotulo} onChange={(e) => atualizar(i, { rotulo: e.target.value.slice(0, 32) })} aria-label="Nome do cartão" />
                      <input value={c.fala} onChange={(e) => atualizar(i, { fala: e.target.value.slice(0, 90) })} aria-label="Frase falada" />
                      <div>
                        <button type="button" onClick={() => trocarFigura(i)} disabled={!c.alternativas?.length}>🔄 Figura</button>
                        <button type="button" onClick={() => remover(i)}>🗑️</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="pia-creditos">
            Prancha feita no CAA Neuro · caaneuro.online — {board.creditos}
          </p>
          {!tela && !board.logado && (
            <div className="pia-cta no-print">
              <strong>Quer a prancha com a voz da família, travada no celular e sem internet?</strong>
              <span>Crie sua conta grátis e use o Modo Paciente.</span>
              <Link href="/sign-up" className="pia-btn pia-primary">Criar conta grátis</Link>
            </div>
          )}
        </section>
      )}

      {!tela && salvas.length > 0 && (
        <section className="pia-salvas no-print">
          <h3>Pranchas que você já criou neste aparelho</h3>
          <ul>
            {salvas.map((b) => (
              <li key={b.id}>
                <button onClick={() => { setBoard(b); setFrase([]); setTimeout(() => document.getElementById("prancha-gerada")?.scrollIntoView({ behavior: "smooth" }), 60); }}>
                  {b.titulo} <small>({b.cartoes?.length || 0} cartões)</small>
                </button>
                <button onClick={() => apagarSalva(b.id)} aria-label={`Apagar ${b.titulo}`} className="pia-del">✕</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!tela && (
        <section className="pia-info no-print">
          <div>
            <h3>Para escolas e prefeituras</h3>
            <p>
              A Lei 15.249/2025 prevê pranchas de CAA de baixa tecnologia (impressas, com pictogramas) no atendimento educacional
              especializado, nos serviços públicos de saúde e em praças e parques. Aqui você gera e imprime essas pranchas de graça.
            </p>
            <Link href="/prefeituras">Ver o guia para prefeituras →</Link>
          </div>
          <div>
            <h3>No celular, sem sair do app</h3>
            <p>
              {apple
                ? "No iPhone e no iPad, ligue o Acesso Guiado (Ajustes → Acessibilidade) e use o Modo Paciente: a criança fica na prancha e só o responsável sai, com o PIN."
                : "No app CAA Neuro para Android, o Modo Paciente fixa a prancha na tela: Início e Recentes ficam bloqueados até o responsável digitar o PIN."}
            </p>
            <Link href="/sign-up">Começar grátis →</Link>
          </div>
        </section>
      )}
    </main>
  );
}

function css(cols, printMode) {
  return `
.pia{background:#FFF9F4;min-height:100vh;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1B2D5B;padding-bottom:48px}
.pia-hero{max-width:860px;margin:0 auto;padding:clamp(28px,5vw,56px) 16px 8px;text-align:center}
.pia-badge{display:inline-block;background:#1B2D5B;color:#fde68a;font-weight:800;font-size:12px;padding:6px 12px;border-radius:999px;margin-bottom:14px}
.pia-hero h1{font-size:clamp(28px,6vw,44px);line-height:1.1;margin:0 0 14px;font-weight:900;text-wrap:balance}
.pia-hero p{font-size:16px;line-height:1.6;color:#405047;margin:0 auto 22px;max-width:680px}
.pia-form{background:white;border:1px solid #f0dcd3;border-radius:20px;padding:18px;text-align:left;box-shadow:0 10px 30px rgba(27,45,91,.06)}
.pia-label{font-weight:800;font-size:14px;display:block;margin-bottom:8px}
.pia-form textarea{width:100%;box-sizing:border-box;border:2px solid #E8B4A8;border-radius:14px;padding:14px;font-size:18px;font-family:inherit;resize:vertical;color:#1B2D5B}
.pia-form textarea:focus{outline:3px solid #fde68a;border-color:#C76B4A}
.pia-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.pia-chip{background:#FFF5F2;border:1px solid #E8B4A8;color:#1B2D5B;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:700;cursor:pointer}
.pia-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}
.pia-row label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:800}
.pia-row select{padding:11px 12px;border-radius:10px;border:1px solid #d1d5db;font-size:15px;background:white;color:#1B2D5B}
.pia-go{flex:1;min-width:200px;background:#C76B4A;color:white;border:none;border-radius:12px;padding:14px 18px;font-size:17px;font-weight:900;cursor:pointer}
.pia-go:disabled{opacity:.7;cursor:wait}
.pia-wait{font-size:13px;color:#6b7280;margin:10px 0 0}
.pia-erro{color:#b91c1c;font-weight:700;font-size:14px;margin:10px 0 0}
.pia-board{max-width:1100px;margin:28px auto 0;padding:0 16px}
.pia-full{position:fixed;inset:0;z-index:2000;background:#FFF9F4;margin:0;max-width:none;overflow:auto;padding:12px 16px}
.pia-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.pia-toolbar h2{margin:0;font-size:clamp(20px,4vw,28px);font-weight:900}
.pia-actions{display:flex;gap:8px;flex-wrap:wrap}
.pia-btn{background:white;border:1px solid #d6c3bb;color:#1B2D5B;border-radius:10px;padding:10px 14px;font-weight:800;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block}
.pia-primary{background:#1B2D5B;color:white;border-color:#1B2D5B}
.pia-frase{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:white;border:2px solid #1B2D5B;border-radius:14px;padding:10px 12px;margin-bottom:12px;font-size:18px;font-weight:800;min-height:28px}
.pia-frase span{flex:1;min-width:160px}
.pia-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.pia-full .pia-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.pia-card{border:4px solid;border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.pia-card-hit{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 8px;min-height:150px;box-sizing:border-box;width:100%}
.pia-card-hit:focus-visible{outline:4px solid #fde68a}
.pia-card-hit:active{transform:scale(.97)}
.pia-card img{width:100%;max-width:120px;aspect-ratio:1;object-fit:contain}
.pia-noimg{font-size:48px}
.pia-rot{font-size:16px;font-weight:900;text-transform:uppercase;text-align:center;line-height:1.15}
.pia-edit{display:flex;flex-direction:column;gap:6px;padding:0 8px 8px}
.pia-edit input{border:1px solid #d1d5db;border-radius:8px;padding:6px 8px;font-size:13px;width:100%;box-sizing:border-box}
.pia-edit div{display:flex;gap:6px}
.pia-edit button{flex:1;border:1px solid #d1d5db;background:white;border-radius:8px;padding:6px;font-size:12px;font-weight:700;cursor:pointer}
.pia-creditos{font-size:11px;color:#6b7280;margin:14px 0 0;line-height:1.5}
.pia-cta{margin-top:18px;background:#1B2D5B;color:white;border-radius:16px;padding:16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.pia-cta span{flex:1;min-width:200px;color:#E8B4A8}
.pia-cta .pia-primary{background:#C76B4A;border-color:#C76B4A}
.pia-salvas{max-width:860px;margin:32px auto 0;padding:0 16px}
.pia-salvas h3{font-size:16px;margin:0 0 10px}
.pia-salvas ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.pia-salvas li{display:flex;gap:6px}
.pia-salvas li button{background:white;border:1px solid #f0dcd3;border-radius:10px;padding:10px 12px;text-align:left;font-weight:700;color:#1B2D5B;cursor:pointer;flex:1;font-size:14px}
.pia-salvas li .pia-del{flex:0 0 auto}
.pia-info{max-width:1000px;margin:40px auto 0;padding:0 16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.pia-info>div{background:white;border:1px solid #f0dcd3;border-radius:18px;padding:18px}
.pia-info h3{margin:0 0 8px;font-size:18px}
.pia-info p{margin:0 0 10px;color:#405047;line-height:1.6;font-size:14px}
.pia-info a{color:#C76B4A;font-weight:800;text-decoration:none}
.pia-print-title{display:none}
@media print{
  @page{size:A4 ${printMode === "placa" ? "landscape" : "portrait"};margin:10mm}
  body *{visibility:hidden}
  #prancha-gerada,#prancha-gerada *{visibility:visible}
  #prancha-gerada{position:absolute;left:0;top:0;width:100%;margin:0;padding:0}
  .no-print{display:none!important}
  .pia-print-title{display:block;text-align:center;font-size:${printMode === "placa" ? "30px" : "22px"};font-weight:900;margin:0 0 8mm;color:#1B2D5B}
  .pia-grid{grid-template-columns:repeat(${cols},1fr)!important;gap:${printMode === "placa" ? "6mm" : "4mm"}}
  .pia-card{break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pia-card-hit{min-height:${printMode === "placa" ? "62mm" : "44mm"};padding:3mm}
  .pia-card img{max-width:${printMode === "placa" ? "48mm" : "32mm"}}
  .pia-rot{font-size:${printMode === "placa" ? "22px" : "15px"}}
  .pia-creditos{font-size:8px}
}
`;
}
