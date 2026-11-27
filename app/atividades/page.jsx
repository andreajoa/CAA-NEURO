"use client";
import React from "react";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { earnDinoLeaves } from "../../lib/dinoBuddy";


// ═══════════════════════════════════════════════════════════════════════════
// MAPA GLOBAL ÚNICO — usado por TODAS as atividades
// Corrigir aqui corrige em tudo. API nunca sobrescreve isso.
// ═══════════════════════════════════════════════════════════════════════════
const CARDS_FIXOS = {
  "sim":       { label:"Sim",          image:"/cards/level-1/sim.webp?v=20260521-optimized" },
  "nao":       { label:"Não",          image:"/cards/level-1/nao.webp?v=20260521-optimized" },
  "ajuda":     { label:"Ajuda",        image:"/cards/level-1/ajuda.webp?v=20260521-optimized" },
  "mais":      { label:"Mais",         image:"/cards/level-1/mais.webp?v=20260521-optimized" },
  "agua":      { label:"Água",         image:"/cards/level-1/agua.webp?v=20260521-optimized" },
  "comer":     { label:"Comer",        image:"/cards/level-1/comer.webp?v=20260521-optimized" },
  "banheiro":  { label:"Banheiro",     image:"/cards/level-1/banheiro.webp?v=20260521-optimized" },
  "dormir":    { label:"Dormir",       image:"/cards/level-1/dormir.webp?v=20260521-optimized" },
  "feliz":     { label:"Feliz",        image:"/cards/level-1/feliz.webp?v=20260521-optimized" },
  "triste":    { label:"Triste",       image:"/cards/level-1/triste.webp?v=20260521-optimized" },
  "medo":      { label:"Medo",         image:"/cards/level-1/medo.webp?v=20260521-optimized" },
  "bravo":     { label:"Bravo",        image:"/cards/level-1/bravo.webp?v=20260521-optimized" },
  "brincar":   { label:"Brincar",      image:"/cards/level-1/brincar.webp?v=20260521-optimized" },
  "parar":     { label:"Parar",        image:"/cards/level-1/parar.webp?v=20260521-optimized" },
  "esperar":   { label:"Esperar",      image:"/cards/level-1/esperar.webp?v=20260521-optimized" },
  "dor":       { label:"Dor",          image:"/cards/level-1/dor.webp?v=20260521-optimized" },
  "remedio":   { label:"Remédio",      image:"/cards/level-1/remedio.webp?v=20260521-optimized" },
  "escola":    { label:"Escola",       image:"/cards/level-1/escola.webp?v=20260521-optimized" },
  "tomar-banho":{ label:"Tomar banho", image:"/cards/level-1/tomar-banho.webp?v=20260521-optimized" },
  "sair":      { label:"Sair",         image:"/cards/level-1/sair.webp?v=20260521-optimized" },
  "passear":   { label:"Passear",      image:"/cards/level-1/passear.webp?v=20260521-optimized" },
  "cansado":   { label:"Cansado",      image:"/cards/level-1/cansado.webp?v=20260521-optimized" },
  "acabou":    { label:"Acabou",       image:"/cards/level-1/acabou.webp?v=20260521-optimized" },
  "me-da":     { label:"Me dá",        image:"/cards/level-1/me-da.webp?v=20260521-optimized" },
  "nao-quero": { label:"Não quero",    image:"/cards/level-1/nao-quero.webp?v=20260521-optimized" },
};
// Helper: dado um id, retorna { id, label, image } sempre correto
function cardFixo(id) {
  const f = CARDS_FIXOS[id];
  if (!f) return { id, label: id, image: `/cards/level-1/${id}.webp?v=20260521-optimized` };
  return { id, label: f.label, image: f.image };
}

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

export default function Atividades() {
  const [cards, setCards] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedNotice, setSavedNotice] = useState("");
  const router = useRouter();

  const FALLBACK = [
    {id:"sim",label:"Sim",image:"/cards/level-1/sim.webp?v=20260521-optimized",cat:"core"},
    {id:"nao",label:"Não",image:"/cards/level-1/nao.webp?v=20260521-optimized",cat:"core"},
    {id:"ajuda",label:"Ajuda",image:"/cards/level-1/ajuda.webp?v=20260521-optimized",cat:"core"},
    {id:"mais",label:"Mais",image:"/cards/level-1/mais.webp?v=20260521-optimized",cat:"core"},
    {id:"agua",label:"Água",image:"/cards/level-1/agua.webp?v=20260521-optimized",cat:"necessidades"},
    {id:"comer",label:"Comer",image:"/cards/level-1/comer.webp?v=20260521-optimized",cat:"necessidades"},
    {id:"banheiro",label:"Banheiro",image:"/cards/level-1/banheiro.webp?v=20260521-optimized",cat:"necessidades"},
    {id:"dormir",label:"Dormir",image:"/cards/level-1/dormir.webp?v=20260521-optimized",cat:"necessidades"},
    {id:"feliz",label:"Feliz",image:"/cards/level-1/feliz.webp?v=20260521-optimized",cat:"emocoes"},
    {id:"triste",label:"Triste",image:"/cards/level-1/triste.webp?v=20260521-optimized",cat:"emocoes"},
    {id:"medo",label:"Medo",image:"/cards/level-1/medo.webp?v=20260521-optimized",cat:"emocoes"},
    {id:"bravo",label:"Bravo",image:"/cards/level-1/bravo.webp?v=20260521-optimized",cat:"emocoes"},
    {id:"brincar",label:"Brincar",image:"/cards/level-1/brincar.webp?v=20260521-optimized",cat:"acoes"},
    {id:"parar",label:"Parar",image:"/cards/level-1/parar.webp?v=20260521-optimized",cat:"acoes"},
    {id:"esperar",label:"Esperar",image:"/cards/level-1/esperar.webp?v=20260521-optimized",cat:"acoes"},
    {id:"dor",label:"Dor",image:"/cards/level-1/dor.webp?v=20260521-optimized",cat:"saude"},
    {id:"remedio",label:"Remédio",image:"/cards/level-1/remedio.webp?v=20260521-optimized",cat:"saude"},
    {id:"escola",label:"Escola",image:"/cards/level-1/escola.webp?v=20260521-optimized",cat:"lugares"},
  ];

  // Mapa fixo de imagens confiáveis para os 18 ids do FALLBACK
  // Ignora completamente o campo image da API — evita imagem errada no card
  const IMAGEM_FIXA = {
    "sim":"/cards/level-1/sim.webp?v=20260521-optimized",
    "nao":"/cards/level-1/nao.webp?v=20260521-optimized",
    "ajuda":"/cards/level-1/ajuda.webp?v=20260521-optimized",
    "mais":"/cards/level-1/mais.webp?v=20260521-optimized",
    "agua":"/cards/level-1/agua.webp?v=20260521-optimized",
    "comer":"/cards/level-1/comer.webp?v=20260521-optimized",
    "banheiro":"/cards/level-1/banheiro.webp?v=20260521-optimized",
    "dormir":"/cards/level-1/dormir.webp?v=20260521-optimized",
    "feliz":"/cards/level-1/feliz.webp?v=20260521-optimized",
    "triste":"/cards/level-1/triste.webp?v=20260521-optimized",
    "medo":"/cards/level-1/medo.webp?v=20260521-optimized",
    "bravo":"/cards/level-1/bravo.webp?v=20260521-optimized",
    "brincar":"/cards/level-1/brincar.webp?v=20260521-optimized",
    "parar":"/cards/level-1/parar.webp?v=20260521-optimized",
    "esperar":"/cards/level-1/esperar.webp?v=20260521-optimized",
    "dor":"/cards/level-1/dor.webp?v=20260521-optimized",
    "remedio":"/cards/level-1/remedio.webp?v=20260521-optimized",
    "escola":"/cards/level-1/escola.webp?v=20260521-optimized",
    "me-da":"/cards/level-1/me-da.webp?v=20260521-optimized",
    "acabou":"/cards/level-1/acabou.webp?v=20260521-optimized",
    "nao-quero":"/cards/level-1/nao-quero.webp?v=20260521-optimized",
    "oi":"/cards/level-1/oi.webp?v=20260521-optimized",
    "tchau":"/cards/level-1/tchau.webp?v=20260521-optimized",
    "obrigado":"/cards/level-1/obrigado.webp?v=20260521-optimized",
    "desculpa":"/cards/level-1/desculpa.webp?v=20260521-optimized",
    "calor":"/cards/level-1/calor.webp?v=20260521-optimized",
    "frio":"/cards/level-1/frio.webp?v=20260521-optimized",
    "cansado":"/cards/level-1/cansado.webp?v=20260521-optimized",
    "animado":"/cards/level-1/animado.webp?v=20260521-optimized",
    "tomar-banho":"/cards/level-1/tomar-banho.webp?v=20260521-optimized",
    "escovar-dentes":"/cards/level-1/escovar-dentes.webp?v=20260521-optimized",
    "vestir":"/cards/level-1/vestir.webp?v=20260521-optimized",
    "sentar":"/cards/level-1/sentar.webp?v=20260521-optimized",
    "levantar":"/cards/level-1/levantar.webp?v=20260521-optimized",
    "sair":"/cards/level-1/sair.webp?v=20260521-optimized",
    "casa":"/cards/level-1/casa.webp?v=20260521-optimized",
    "carro":"/cards/level-1/carro.webp?v=20260521-optimized",
    "passear":"/cards/level-1/passear.webp?v=20260521-optimized",
  };

  // ── PRELOAD: carrega todas as imagens na memória do browser logo na abertura
  useEffect(() => {
    const urls = Object.values(CARDS_FIXOS).map(c => c.image);
    // Usa link rel=preload para prioridade alta no browser
    urls.forEach(url => {
      const link = document.createElement("link");
      link.rel  = "preload";
      link.as   = "image";
      link.href = url;
      document.head.appendChild(link);
    });
    // Fallback: Image() garante download mesmo sem suporte a link preload
    urls.forEach(url => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  useEffect(() => {
    fetch("/api/cards?profile=infantil&level=emergente")
      .then(r => r.json())
      .then(d => {
        const raw = (d.cards || []).filter(c => c.image || c.image_url || c.label);
        const mapped = raw.map(c => {
          const id = String(c.id || "").trim().normalize("NFC");
          // Se o id é conhecido, usa sempre a imagem confiável do mapa fixo
          // Nunca confia no campo image da API para ids conhecidos
          const image = IMAGEM_FIXA[id]
            || c.image
            || c.image_url
            || `/cards/level-1/${id}.webp?v=20260521-optimized`;
          return {
            ...c,
            id,
            label: String(c.label || "").trim(),
            image,
            cat: c.cat || c.category || "core",
          };
        });
        setCards(mapped.length >= 4 ? mapped : FALLBACK);
        setLoading(false);
      })
      .catch(() => { setCards(FALLBACK); setLoading(false); });
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search).get("patient");
      if (sp) setSelectedPatient(sp);
    }
    fetch("/api/patients")
      .then((r) => (r.ok ? r.json() : { patients: [] }))
      .then((d) => setPatients(d.patients || []))
      .catch(() => {});
  }, []);

  const recordResult = useCallback(
    async (gameMode, score, total) => {
      try {
        await fetch("/api/activity-results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            game_mode: gameMode,
            score,
            total,
            patient_id: selectedPatient ? Number(selectedPatient) : null,
          }),
        });
        earnDinoLeaves(12, "Atividade terapêutica concluída!", "voz");
        setSavedNotice("✅ Resultado salvo no histórico! (+12 🌿 pro seu Dino)");
        setTimeout(() => setSavedNotice(""), 3000);
      } catch {}
    },
    [selectedPatient]
  );

  if (loading) return (
    <AppShell>
      <div style={{minHeight:"60vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"system-ui"}}>
        <p style={{color:"#6b7280"}}>Carregando atividades...</p>
      </div>
    </AppShell>
  );

  if (cards.length < 4) return (
    <AppShell>
      <div style={{minHeight:"60vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"system-ui",flexDirection:"column",gap:"16px",padding:"24px",textAlign:"center"}}>
        <div style={{fontSize:"48px"}}>📚</div>
        <h2 style={{color:"#1B2D5B"}}>Adicione pelo menos 4 cards na prancha para usar as atividades.</h2>
        <Link href="/app" style={{background:"#C76B4A",color:"white",padding:"12px 24px",borderRadius:"10px",textDecoration:"none",fontWeight:"700"}}>← Ir para a Prancha</Link>
      </div>
    </AppShell>
  );

  if (!mode)
    return (
      <Menu
        setMode={setMode}
        router={router}
        total={cards.length}
        patients={patients}
        selectedPatient={selectedPatient}
        setSelectedPatient={setSelectedPatient}
        savedNotice={savedNotice}
      />
    );
  if (mode === "associacao") return <Associacao cards={cards} onBack={() => setMode(null)} onFinish={(s, t) => recordResult("associacao", s, t)} />;
  if (mode === "pareamento") return <Pareamento cards={cards} onBack={() => setMode(null)} onFinish={(s, t) => recordResult("pareamento", s, t)} />;
  if (mode === "sequencia") return <Sequencia cards={cards} onBack={() => setMode(null)} onFinish={(s, t) => recordResult("sequencia", s, t)} />;
  if (mode === "completar") return <CompletarFrase cards={cards} onBack={() => setMode(null)} onFinish={(s, t) => recordResult("completar", s, t)} />;
  if (mode === "categorizar") return <Categorizar cards={cards} onBack={() => setMode(null)} onFinish={(s, t) => recordResult("categorizar", s, t)} />;
}

function Menu({ setMode, router, total, patients, selectedPatient, setSelectedPatient, savedNotice }) {
  const modos = [
    { id:"associacao", emoji:"🔗", title:"Associação", desc:"Conecte a palavra à imagem correta (usa seus cards!)", cor:"#2563eb" },
    { id:"pareamento", emoji:"🃏", title:"Pareamento", desc:"Encontre os pares iguais (memória visual)", cor:"#0d9488" },
    { id:"sequencia",  emoji:"📖", title:"Sequência",  desc:"Ordene os cards para montar frases de CAA", cor:"#059669" },
    { id:"completar",  emoji:"💬", title:"Completar Frase", desc:"Escolha o card que completa a frase", cor:"#d97706" },
    { id:"categorizar",emoji:"🗂️", title:"Categorização", desc:"Separe os cards por categoria semântica", cor:"#C76B4A" },
  ];

  return (
    <AppShell>
      <div style={{maxWidth:"840px",margin:"0 auto",padding:"32px 22px 68px",fontFamily:"system-ui,sans-serif"}}>
        <PageIntro
          badge="🎯 Jogos Terapêuticos · Sem Anúncios"
          badgeBg="#eff6ff"
          badgeColor="#1d4ed8"
          title="Atividades Terapêuticas"
          subtitle={`${total} cartões disponíveis — as pontuações salvam automaticamente no histórico e dão +12 Folhinhas 🌿 para o seu Dino!`}
          steps={[
            "Escolha um dos 5 jogos calmos abaixo (Associação, Pareamento, Sequência, Completar ou Categorizar).",
            "Se for terapeuta ou escola, vincule ao paciente acima para alimentar o gráfico de evolução clínica.",
            "Cada jogo finalizado evolui o atributo Voz do Dino automaticamente!",
          ]}
        />

        {patients?.length > 0 && (
          <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:"14px",padding:"14px 16px",marginBottom:"20px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"10px"}}>
            <span style={{fontSize:"13px",fontWeight:"700",color:"#1B2D5B"}}>👤 Vincular progresso ao paciente:</span>
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              style={{padding:"8px 12px",borderRadius:"8px",border:"1.5px solid #d1d5db",fontSize:"13.5px",fontWeight:"600",color:"#1B2D5B",minWidth:"200px"}}
            >
              <option value="">Modo livre (apenas meu histórico)</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>
        )}

        {savedNotice && (
          <div style={{background:"#dcfce7",color:"#166534",padding:"10px 14px",borderRadius:"10px",textAlign:"center",fontWeight:"700",fontSize:"13px",marginBottom:"16px"}}>
            {savedNotice}
          </div>
        )}

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(100%, 250px),1fr))",gap:"16px"}}>
          {modos.map(m => (
            <button key={m.id} onClick={() => setMode(m.id)}
              style={{background:"white",border:"2px solid #e5e7eb",borderRadius:"16px",padding:"22px",textAlign:"left",cursor:"pointer",transition:"all 0.2s",display:"flex",gap:"16px",alignItems:"flex-start"}}>
              <div style={{fontSize:"34px",lineHeight:1}}>{m.emoji}</div>
              <div>
                <div style={{fontWeight:"800",fontSize:"16px",color:"#1B2D5B",marginBottom:"4px"}}>{m.title}</div>
                <div style={{fontSize:"13px",color:"#6b7280",lineHeight:"1.5"}}>{m.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function GameHeader({ title, score, total, onBack, onRestart }) {
  return (
    <div style={{background:"#1B2D5B",color:"white",padding:"12px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"12px",flexWrap:"wrap"}}>
      <button onClick={onBack} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"white",padding:"8px 14px",borderRadius:"8px",cursor:"pointer",fontSize:"13px"}}>← Voltar</button>
      <div style={{fontWeight:"700",fontSize:"16px"}}>{title}</div>
      <div style={{display:"flex",gap:"10px",alignItems:"center"}}>
        <span style={{background:"rgba(78,201,160,0.2)",border:"1px solid rgba(78,201,160,0.4)",padding:"6px 14px",borderRadius:"20px",fontSize:"14px",fontWeight:"700"}}>
          ✅ {score}/{total}
        </span>
        <button onClick={onRestart} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"white",padding:"8px 14px",borderRadius:"8px",cursor:"pointer",fontSize:"13px"}}>🔄</button>
      </div>
    </div>
  );
}

function Congratulations({ score, total, onRestart, onBack, onFinish }) {
  useEffect(() => {
    if (onFinish && total > 0) onFinish(score, total);
  }, []);
  const pct = Math.round((score/total)*100);
  return (
    <div style={{textAlign:"center",padding:"60px 24px"}}>
      <div style={{fontSize:"64px",marginBottom:"16px"}}>{pct===100?"🏆":pct>=70?"⭐":"💪"}</div>
      <h2 style={{fontSize:"28px",fontWeight:"800",color:"#1B2D5B",margin:"0 0 8px"}}>
        {pct===100?"Perfeito!":pct>=70?"Muito bem!":"Continue praticando!"}
      </h2>
      <p style={{color:"#6b7280",fontSize:"16px",margin:"0 0 32px"}}>{score} de {total} corretos · {pct}%</p>
      <div style={{display:"flex",gap:"12px",justifyContent:"center"}}>
        <button onClick={onRestart} style={{background:"#C76B4A",color:"white",border:"none",padding:"12px 28px",borderRadius:"10px",fontWeight:"700",cursor:"pointer",fontSize:"15px"}}>🔄 Tentar novamente</button>
        <button onClick={onBack} style={{background:"white",color:"#374151",border:"1px solid #e5e7eb",padding:"12px 24px",borderRadius:"10px",cursor:"pointer",fontSize:"15px"}}>← Outras atividades</button>
      </div>
    </div>
  );
}

function Associacao({ cards, onBack, onFinish }) {

  const FALLBACK = [
    { id:"sim",      label:"Sim",        image:"/cards/level-1/sim.webp?v=20260521-optimized" },
    { id:"nao",      label:"Não",        image:"/cards/level-1/nao.webp?v=20260521-optimized" },
    { id:"ajuda",    label:"Ajuda",      image:"/cards/level-1/ajuda.webp?v=20260521-optimized" },
    { id:"mais",     label:"Mais",       image:"/cards/level-1/mais.webp?v=20260521-optimized" },
    { id:"agua",     label:"Água",       image:"/cards/level-1/agua.webp?v=20260521-optimized" },
    { id:"comer",    label:"Comer",      image:"/cards/level-1/comer.webp?v=20260521-optimized" },
    { id:"banheiro", label:"Banheiro",   image:"/cards/level-1/banheiro.webp?v=20260521-optimized" },
    { id:"dormir",   label:"Dormir",     image:"/cards/level-1/dormir.webp?v=20260521-optimized" },
    { id:"feliz",    label:"Feliz",      image:"/cards/level-1/feliz.webp?v=20260521-optimized" },
    { id:"triste",   label:"Triste",     image:"/cards/level-1/triste.webp?v=20260521-optimized" },
    { id:"medo",     label:"Medo",       image:"/cards/level-1/medo.webp?v=20260521-optimized" },
    { id:"bravo",    label:"Bravo",      image:"/cards/level-1/bravo.webp?v=20260521-optimized" },
    { id:"brincar",  label:"Brincar",    image:"/cards/level-1/brincar.webp?v=20260521-optimized" },
    { id:"parar",    label:"Parar",      image:"/cards/level-1/parar.webp?v=20260521-optimized" },
    { id:"esperar",  label:"Esperar",    image:"/cards/level-1/esperar.webp?v=20260521-optimized" },
    { id:"dor",      label:"Dor",        image:"/cards/level-1/dor.webp?v=20260521-optimized" },
    { id:"remedio",  label:"Remédio",    image:"/cards/level-1/remedio.webp?v=20260521-optimized" },
    { id:"escola",   label:"Escola",     image:"/cards/level-1/escola.webp?v=20260521-optimized" },
  ];

  // Usa os cards reais da prancha do paciente quando houver >= 6 válidos, senão FALLBACK
  const pool = React.useMemo(() => {
    const validUser = (cards || []).filter((c) => c?.id && c?.label && c?.image);
    const unique = [];
    const seen = new Set();
    for (const c of validUser) {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        unique.push({ id: c.id, label: c.label, image: c.image });
      }
    }
    const source = unique.length >= 6 ? unique : FALLBACK;
    return shuffle([...source]).slice(0, 6);
  }, [cards]);

  const [items,       setItems]       = useState([]);
  const [words,       setWords]       = useState([]);
  const [matched,     setMatched]     = useState(new Set());
  const [selectedImg, setSelectedImg] = useState(null);
  const [wrongWord,   setWrongWord]   = useState(null);
  const [score,       setScore]       = useState(0);
  const [done,        setDone]        = useState(false);

  function init() {
    // items = pool em ordem fixa
    // words = mesmos 6 ids/labels, embaralhados separadamente
    const frozenItems = [...pool];
    const frozenWords = shuffle(frozenItems.map(c => ({ id: c.id, label: c.label })));
    setItems(frozenItems);
    setWords(frozenWords);
    setMatched(new Set());
    setSelectedImg(null);
    setWrongWord(null);
    setScore(0);
    setDone(false);
  }

  useEffect(() => { init(); }, []);

  function handleImageClick(id) {
    if (matched.has(id)) return;
    setSelectedImg(prev => prev === id ? null : id);
    setWrongWord(null);
  }

  function handleWordClick(wordId) {
    if (!selectedImg) return;
    if (matched.has(selectedImg) || matched.has(wordId)) return;

    if (selectedImg === wordId) {
      // ✅ match correto
      const next = new Set(matched);
      next.add(selectedImg);
      setMatched(next);
      setScore(s => s + 1);
      setSelectedImg(null);
      setWrongWord(null);
      if (next.size === items.length) setTimeout(() => setDone(true), 400);
    } else {
      // ❌ errou — pisca vermelho, deseleciona imagem após 700ms
      setWrongWord(wordId);
      setTimeout(() => {
        setWrongWord(null);
        setSelectedImg(null);
      }, 700);
    }
  }

  const selectedLabel = selectedImg
    ? (items.find(c => c.id === selectedImg)?.label ?? "")
    : "";

  if (done) return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <GameHeader title="🔗 Associação" score={score} total={items.length} onBack={onBack} onRestart={init} />
      <Congratulations score={score} total={items.length} onRestart={init} onBack={onBack} onFinish={onFinish} />
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui",paddingBottom:"40px"}}>
      <GameHeader title="🔗 Associação" score={score} total={items.length} onBack={onBack} onRestart={init} />

      {/* Instrução */}
      <p style={{
        textAlign:"center", margin:"14px 0 10px",
        fontSize:"15px", fontWeight: selectedImg ? "700" : "500",
        color: selectedImg ? "#C76B4A" : "#9ca3af",
        transition:"color 0.2s", padding:"0 16px"
      }}>
        {selectedImg
          ? `👆 Toque na palavra: "${selectedLabel}"`
          : "Toque em uma imagem para começar"}
      </p>

      {/* Grid lado-a-lado — funciona mobile e desktop */}
      <div style={{
        maxWidth:"680px", margin:"0 auto", padding:"0 12px",
        display:"grid",
        gridTemplateColumns:"1fr 1fr",
        gap:"10px",
        alignItems:"start"
      }}>

        {/* COLUNA ESQUERDA — Imagens */}
        <div>
          <p style={{
            fontWeight:"700", color:"#374151", fontSize:"11px",
            textTransform:"uppercase", letterSpacing:"0.06em",
            margin:"0 0 8px", textAlign:"center"
          }}>🖼️ Imagem</p>
          <div style={{display:"flex", flexDirection:"column", gap:"8px"}}>
            {items.map(card => {
              const isMatched = matched.has(card.id);
              const isSel     = selectedImg === card.id;
              return (
                <button key={card.id}
                  onClick={() => handleImageClick(card.id)}
                  disabled={isMatched}
                  style={{
                    background: isMatched ? "#f0fdf4" : isSel ? "#FFF5F2" : "white",
                    border: `2px solid ${isMatched ? "#16a34a" : isSel ? "#C76B4A" : "#e5e7eb"}`,
                    borderRadius:"12px",
                    padding:"8px",
                    display:"flex",
                    alignItems:"center",
                    justifyContent:"center",
                    gap:"6px",
                    cursor: isMatched ? "default" : "pointer",
                    transition:"all 0.2s",
                    minHeight:"64px",
                    boxShadow: isSel ? "0 0 0 3px rgba(199,107,74,0.25)" : "none",
                    width:"100%",
                  }}>
                  <img
                    src={card.image}
                    alt={card.label}
                    style={{width:"44px", height:"44px", objectFit:"contain", borderRadius:"6px", flexShrink:0}}
                  />
                  <span style={{fontSize:"18px"}}>
                    {isMatched ? "✅" : isSel ? "👆" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* COLUNA DIREITA — Palavras */}
        <div>
          <p style={{
            fontWeight:"700", color:"#374151", fontSize:"11px",
            textTransform:"uppercase", letterSpacing:"0.06em",
            margin:"0 0 8px", textAlign:"center"
          }}>🔤 Palavra</p>
          <div style={{display:"flex", flexDirection:"column", gap:"8px"}}>
            {words.map(word => {
              const isMatched = matched.has(word.id);
              const isWrong   = wrongWord === word.id;
              const isActive  = !!selectedImg && !isMatched;
              return (
                <button key={word.id}
                  onClick={() => handleWordClick(word.id)}
                  disabled={isMatched}
                  style={{
                    background: isMatched ? "#f0fdf4" : isWrong ? "#fef2f2" : isActive ? "#FFF5F2" : "white",
                    border: `2px solid ${isMatched ? "#16a34a" : isWrong ? "#dc2626" : isActive ? "#C76B4A" : "#e5e7eb"}`,
                    borderRadius:"12px",
                    padding:"8px 6px",
                    cursor: isMatched ? "default" : isActive ? "pointer" : "default",
                    fontWeight:"800",
                    fontSize:"13px",
                    color: isMatched ? "#16a34a" : isWrong ? "#dc2626" : "#1B2D5B",
                    textAlign:"center",
                    transition:"all 0.15s",
                    minHeight:"64px",
                    display:"flex",
                    alignItems:"center",
                    justifyContent:"center",
                    width:"100%",
                    lineHeight:"1.2",
                  }}>
                  {isMatched ? "✅ " : isWrong ? "❌ " : ""}{word.label}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}


function Pareamento({ cards, onBack, onFinish }) {
  const pool = shuffle(cards.filter(c => c && c.image && c.label)).slice(0, 6);
  const [pairs] = useState(() => shuffle([...pool, ...pool].map((c,i) => ({ ...c, uid: `${c.id}-${i}` }))));
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);

  function flip(uid) {
    if (flipped.length === 2 || matched.includes(uid) || flipped.includes(uid)) return;
    const next = [...flipped, uid];
    setFlipped(next);
    if (next.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = next.map(u => pairs.find(p => p.uid === u));
      if (a.id === b.id) {
        const newMatched = [...matched, a.uid, b.uid];
        setMatched(newMatched);
        setScore(s => s + 1);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  }

  const done = matched.length === pairs.length;
  function restart() { setFlipped([]); setMatched([]); setScore(0); setMoves(0); }

  return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <GameHeader title="🃏 Pareamento" score={score} total={pool.length} onBack={onBack} onRestart={restart} />
      {done
        ? <Congratulations score={pool.length} total={pool.length} onRestart={restart} onBack={onBack} onFinish={onFinish} />
        : <div style={{maxWidth:"600px",margin:"24px auto",padding:"0 24px"}}>
            <p style={{textAlign:"center",color:"#6b7280",marginBottom:"16px",fontSize:"14px"}}>Movimentos: {moves}</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"12px"}}>
              {pairs.map(card => {
                const isFlipped = flipped.includes(card.uid) || matched.includes(card.uid);
                return (
                  <button key={card.uid} onClick={() => flip(card.uid)}
                    style={{aspectRatio:"1",borderRadius:"12px",border:`2px solid ${matched.includes(card.uid)?"#16a34a":"#e5e7eb"}`,
                      background:matched.includes(card.uid)?"#f0fdf4":isFlipped?"white":"#1B2D5B",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",padding:"8px"}}>
                    {isFlipped
                      ? <img src={card.image} alt={card.label} style={{width:"100%",height:"100%",objectFit:"contain"}} />
                      : <span style={{fontSize:"24px",color:"rgba(255,255,255,0.3)"}}>?</span>}
                  </button>
                );
              })}
            </div>
          </div>
      }
    </div>
  );
}

function Sequencia({ cards, onBack, onFinish }) {

  // Frases completas de CAA — usando ids reais dos defaultCards
  // Cada sequencia forma uma frase com sentido real para comunicacao
  const SEQUENCIAS = [
    {
      titulo: "💧 Pedir água",
      frase: "Me dá → Água → Mais",
      instrucao: "Monte a frase para pedir água! Coloque os cards na ordem certa.",
      ids: ["me-da", "agua", "mais"],
    },
    {
      titulo: "🍽️ Pedir comida",
      frase: "Me dá → Comer → Mais",
      instrucao: "Monte a frase para pedir comida! Qual card vem primeiro?",
      ids: ["me-da", "comer", "mais"],
    },
    {
      titulo: "🏁 Acabou a comida",
      frase: "Comer → Mais → Acabou",
      instrucao: "O que acontece durante a refeição? Monte na ordem certa!",
      ids: ["comer", "mais", "acabou"],
    },
    {
      titulo: "🛁 Quero tomar banho",
      frase: "Me dá → Tomar banho → Acabou",
      instrucao: "Monte a frase sobre o banho! Coloque na ordem certa.",
      ids: ["me-da", "tomar-banho", "acabou"],
    },
    {
      titulo: "🌙 Hora de dormir",
      frase: "Tomar banho → Remédio → Dormir",
      instrucao: "O que fazemos antes de dormir? Monte a rotina na ordem certa!",
      ids: ["tomar-banho", "remedio", "dormir"],
    },
    {
      titulo: "🏫 Indo para a escola",
      frase: "Comer → Tomar banho → Escola",
      instrucao: "O que fazemos antes de ir para a escola? Monte na ordem!",
      ids: ["comer", "tomar-banho", "escola"],
    },
    {
      titulo: "🤕 Estou com dor",
      frase: "Dor → Ajuda → Remédio",
      instrucao: "O que fazer quando você está com dor? Monte na ordem certa!",
      ids: ["dor", "ajuda", "remedio"],
    },
    {
      titulo: "🎉 Quero brincar",
      frase: "Me dá → Brincar → Mais",
      instrucao: "Monte a frase para pedir para brincar!",
      ids: ["me-da", "brincar", "mais"],
    },
    {
      titulo: "🚶 Quero sair",
      frase: "Me dá → Sair → Passear",
      instrucao: "Monte a frase para pedir para sair! Qual card vem primeiro?",
      ids: ["me-da", "sair", "passear"],
    },
    {
      titulo: "🚫 Não quero esperar",
      frase: "Não quero → Esperar → Parar",
      instrucao: "Monte a frase para dizer que não quer esperar!",
      ids: ["nao-quero", "esperar", "parar"],
    },
  ];

  // Sequencias sempre disponíveis — cards vêm do mapa global CARDS_FIXOS
  // Não depende da API — imagens e labels sempre corretos
  const seqsDisponiveis = React.useMemo(() => {
    return SEQUENCIAS.map(seq => {
      const cardsCorretos = seq.ids.map(id => cardFixo(id));
      return { ...seq, cardsCorretos };
    });
  }, []);

  const [seqIdx,    setSeqIdx]    = useState(0);
  const [sequence,  setSequence]  = useState([]);
  const [phase,     setPhase]     = useState("escolha"); // escolha | playing | result
  const [score,     setScore]     = useState(0);

  const seqAtual = seqsDisponiveis[seqIdx] || null;
  const correct  = seqAtual ? seqAtual.cardsCorretos : [];
  const [bank, setBank] = useState([]);

  function escolherSequencia(idx) {
    setSeqIdx(idx);
    const seq = seqsDisponiveis[idx];
    setBank(shuffle([...seq.cardsCorretos]));
    setSequence([]);
    setScore(0);
    setPhase("playing");
  }

  function addCard(card) {
    if (sequence.find(s => s.id === card.id)) return;
    const pos  = sequence.length; // proxima posicao
    const ok   = correct[pos] && correct[pos].id === card.id;
    const next = [...sequence, { ...card, ok }];
    setSequence(next);
    setBank(prev => prev.filter(c => c.id !== card.id));
    if (next.length === correct.length) {
      const hits = next.filter(c => c.ok).length;
      setScore(hits);
      if (onFinish) onFinish(hits, correct.length);
      setTimeout(() => setPhase("result"), 900);
    }
  }

  function removeCard(idx) {
    const card = sequence[idx];
    if (card.ok) return; // nao pode remover card correto
    // Remove este card e todos os que vierem depois dele
    const removidos = sequence.slice(idx);
    const mantidos  = sequence.slice(0, idx);
    setSequence(mantidos);
    setBank(prev => shuffle([...prev, ...removidos.map(c => ({ ...c, ok: undefined }))]));
  }

  function restart() {
    setBank(shuffle([...correct]));
    setSequence([]);
    setScore(0);
    setPhase("playing");
  }

  function voltar() { setPhase("escolha"); }

  // ---- TELA: SEM SEQUENCIAS ----
  if (seqsDisponiveis.length === 0) return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px",textAlign:"center"}}>
      <div style={{fontSize:"48px",marginBottom:"16px"}}>📚</div>
      <h2 style={{color:"#1B2D5B",fontSize:"20px",fontWeight:"800",margin:"0 0 12px"}}>Poucos cards na prancha</h2>
      <p style={{color:"#6b7280",fontSize:"15px",margin:"0 0 24px"}}>Adicione mais cards como "Comer", "Banho", "Escola" e "Dormir" para usar esta atividade.</p>
      <button onClick={onBack} style={{background:"#C76B4A",color:"white",border:"none",padding:"12px 28px",borderRadius:"10px",fontWeight:"700",cursor:"pointer"}}>← Voltar</button>
    </div>
  );

  // ---- TELA: ESCOLHA DE SEQUENCIA ----
  if (phase === "escolha") return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <div style={{background:"#1B2D5B",color:"white",padding:"12px 20px",display:"flex",alignItems:"center",gap:"12px"}}>
        <button onClick={onBack} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"white",padding:"8px 14px",borderRadius:"8px",cursor:"pointer",fontSize:"13px"}}>← Voltar</button>
        <div style={{fontWeight:"700",fontSize:"16px"}}>📖 Sequência</div>
      </div>
      <div style={{maxWidth:"520px",margin:"0 auto",padding:"28px 20px"}}>
        <div style={{textAlign:"center",marginBottom:"28px"}}>
          <div style={{fontSize:"48px",marginBottom:"8px"}}>📖</div>
          <h2 style={{fontSize:"22px",fontWeight:"800",color:"#1B2D5B",margin:"0 0 8px"}}>Monte uma frase!</h2>
          <p style={{color:"#6b7280",fontSize:"14px",margin:0}}>Escolha uma frase e coloque os cards na ordem certa</p>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
          {seqsDisponiveis.map((seq, i) => (
            <button key={i} onClick={() => escolherSequencia(i)}
              style={{
                background:"white", border:"2px solid #e5e7eb",
                borderRadius:"16px", padding:"18px 20px",
                cursor:"pointer", textAlign:"left",
                display:"flex", alignItems:"center", gap:"16px",
                transition:"all 0.2s",
                boxShadow:"0 2px 8px rgba(0,0,0,0.04)"
              }}>
              <div style={{fontSize:"32px",flexShrink:0}}>{seq.titulo.split(" ")[0]}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:"800",color:"#1B2D5B",fontSize:"16px",marginBottom:"4px"}}>
                  {seq.titulo.split(" ").slice(1).join(" ")}
                </div>
                <div style={{
                  background:"#f0f4ff",borderRadius:"8px",padding:"6px 10px",
                  fontSize:"13px",fontWeight:"700",color:"#1B2D5B",
                  margin:"4px 0 6px",letterSpacing:"0.01em"
                }}>
                  🗣️ {seq.frase}
                </div>
                <div style={{color:"#6b7280",fontSize:"12px"}}>{seq.instrucao}</div>
              </div>
              <div style={{fontSize:"20px",color:"#C76B4A"}}>→</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ---- TELA RESULTADO ----
  if (phase === "result") {
    const pct = Math.round((score / correct.length) * 100);
    return (
      <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
        <div style={{background:"#1B2D5B",color:"white",padding:"12px 20px",display:"flex",alignItems:"center",gap:"12px"}}>
          <button onClick={voltar} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"white",padding:"8px 14px",borderRadius:"8px",cursor:"pointer",fontSize:"13px"}}>← Outras histórias</button>
          <div style={{fontWeight:"700",fontSize:"16px"}}>📖 Sequência</div>
        </div>
        <div style={{maxWidth:"600px",margin:"40px auto",padding:"0 24px",textAlign:"center"}}>
          <div style={{fontSize:"56px",marginBottom:"12px"}}>{pct===100?"🏆":pct>=60?"⭐":"💪"}</div>
          <h2 style={{fontSize:"22px",fontWeight:"800",color:"#1B2D5B",margin:"0 0 6px"}}>
            {pct===100?"Perfeito! Você acertou tudo!":pct>=60?"Muito bem! Quase lá!":"Continue praticando!"}
          </h2>
          <p style={{color:"#6b7280",margin:"0 0 8px"}}>{seqAtual.titulo}</p>
          <p style={{color:"#6b7280",margin:"0 0 28px",fontSize:"14px"}}>{score} de {correct.length} cards na posição certa</p>

          <div style={{marginBottom:"24px"}}>
            <p style={{fontWeight:"700",color:"#374151",marginBottom:"12px",fontSize:"13px",textTransform:"uppercase",letterSpacing:"0.05em"}}>Sua sequência</p>
            <div style={{display:"flex",gap:"8px",justifyContent:"center",flexWrap:"wrap"}}>
              {sequence.map((c, i) => {
                const ok = c.id === correct[i].id;
                return (
                  <div key={c.id} style={{background:ok?"#f0fdf4":"#fef2f2",border:`2px solid ${ok?"#16a34a":"#dc2626"}`,borderRadius:"10px",padding:"10px",textAlign:"center",minWidth:"80px"}}>
                    <div style={{fontSize:"11px",fontWeight:"700",color:ok?"#16a34a":"#dc2626",marginBottom:"4px"}}>{ok?"✅":"❌"} {i+1}º</div>
                    <img src={c.image} alt={c.label} style={{width:"44px",height:"44px",objectFit:"contain"}} />
                    <div style={{fontSize:"12px",color:"#374151",fontWeight:"600",marginTop:"4px"}}>{c.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {pct < 100 && (
            <div style={{marginBottom:"28px"}}>
              <p style={{fontWeight:"700",color:"#374151",marginBottom:"12px",fontSize:"13px",textTransform:"uppercase",letterSpacing:"0.05em"}}>Ordem correta</p>
              <div style={{display:"flex",gap:"8px",justifyContent:"center",flexWrap:"wrap"}}>
                {correct.map((c, i) => (
                  <div key={c.id} style={{background:"white",border:"2px solid #1B2D5B",borderRadius:"10px",padding:"10px",textAlign:"center",minWidth:"80px"}}>
                    <div style={{fontSize:"11px",fontWeight:"700",color:"#1B2D5B",marginBottom:"4px"}}>{i+1}º</div>
                    <img src={c.image} alt={c.label} style={{width:"44px",height:"44px",objectFit:"contain"}} />
                    <div style={{fontSize:"12px",color:"#374151",fontWeight:"600",marginTop:"4px"}}>{c.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{display:"flex",gap:"12px",justifyContent:"center",flexWrap:"wrap"}}>
            <button onClick={restart} style={{background:"#C76B4A",color:"white",border:"none",padding:"12px 28px",borderRadius:"10px",fontWeight:"700",cursor:"pointer",fontSize:"15px"}}>🔄 Tentar novamente</button>
            <button onClick={voltar} style={{background:"white",color:"#374151",border:"1px solid #e5e7eb",padding:"12px 24px",borderRadius:"10px",cursor:"pointer",fontSize:"15px"}}>← Outras histórias</button>
          </div>
        </div>
      </div>
    );
  }

  // ---- TELA DE JOGO ----
  return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <div style={{background:"#1B2D5B",color:"white",padding:"12px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"12px",flexWrap:"wrap"}}>
        <button onClick={voltar} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"white",padding:"8px 14px",borderRadius:"8px",cursor:"pointer",fontSize:"13px"}}>← Outras histórias</button>
        <div style={{fontWeight:"700",fontSize:"16px"}}>📖 Sequência</div>
        <div style={{display:"flex",gap:"10px",alignItems:"center"}}>
          <span style={{background:"rgba(255,255,255,0.1)",padding:"6px 14px",borderRadius:"20px",fontSize:"13px"}}>
            {sequence.length}/{correct.length} colocados
          </span>
          <button onClick={restart} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"white",padding:"8px 14px",borderRadius:"8px",cursor:"pointer",fontSize:"13px"}}>🔄</button>
        </div>
      </div>

      <div style={{maxWidth:"700px",margin:"0 auto",padding:"20px"}}>

        {/* OBJETIVO DA SEQUENCIA */}
        <div style={{background:"#1B2D5B",borderRadius:"14px",padding:"14px 20px",marginBottom:"20px",textAlign:"center"}}>
          <div style={{color:"#E8B4A8",fontSize:"12px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:"4px"}}>
            {seqAtual.titulo}
          </div>
          <div style={{color:"white",fontSize:"15px",fontWeight:"600"}}>
            {seqAtual.instrucao}
          </div>
        </div>

        {/* ZONA DA SEQUENCIA */}
        <div style={{marginBottom:"24px"}}>
          <p style={{fontWeight:"700",color:"#374151",marginBottom:"10px",fontSize:"13px",textTransform:"uppercase",letterSpacing:"0.05em",textAlign:"center"}}>
            Sua sequência — toque em ✕ para remover
          </p>
          <div style={{
            display:"flex",gap:"8px",justifyContent:"center",flexWrap:"wrap",
            minHeight:"110px",background:"white",borderRadius:"16px",
            border:"2px dashed #e5e7eb",padding:"12px",alignItems:"center"
          }}>
            {sequence.length === 0 && (
              <div style={{textAlign:"center"}}>
                <p style={{color:"#9ca3af",fontSize:"14px",margin:"0 0 4px"}}>
                  👇 Toque nos cards abaixo para montar a frase
                </p>
                <p style={{color:"#C76B4A",fontSize:"13px",fontWeight:"700",margin:0}}>
                  ✅ Card certo = fica verde e travado!
                </p>
              </div>
            )}
            {sequence.map((c, i) => (
              <div key={c.id} style={{
                background: c.ok ? "#f0fdf4" : "#fef2f2",
                border: `2px solid ${c.ok ? "#16a34a" : "#dc2626"}`,
                borderRadius:"10px", padding:"8px", textAlign:"center",
                minWidth:"76px", position:"relative",
                transition:"all 0.3s"
              }}>
                {/* So mostra X se o card esta ERRADO */}
                {!c.ok && (
                  <button onClick={() => removeCard(i)}
                    style={{position:"absolute",top:"-8px",right:"-8px",background:"#dc2626",border:"none",color:"white",borderRadius:"50%",width:"22px",height:"22px",fontSize:"12px",cursor:"pointer",fontWeight:"800",display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>✕</button>
                )}
                {/* Badge de certo/errado */}
                <div style={{
                  fontSize:"11px", fontWeight:"800", marginBottom:"4px",
                  color: c.ok ? "#16a34a" : "#dc2626"
                }}>
                  {c.ok ? "✅ Certo!" : "❌ Errado"}
                </div>
                <img src={c.image} alt={c.label} style={{width:"44px",height:"44px",objectFit:"contain"}} />
                <div style={{fontSize:"11px",color: c.ok ? "#16a34a" : "#dc2626",fontWeight:"700",marginTop:"4px"}}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* BANCO DE CARDS */}
        <div>
          <p style={{fontWeight:"700",color:"#374151",marginBottom:"10px",fontSize:"13px",textTransform:"uppercase",letterSpacing:"0.05em",textAlign:"center"}}>
            Cards disponíveis — toque para adicionar
          </p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:"12px"}}>
            {bank.map(card => (
              <button key={card.id} onClick={() => addCard(card)}
                style={{background:"white",border:"2px solid #e5e7eb",borderRadius:"12px",padding:"12px 8px",cursor:"pointer",textAlign:"center",transition:"all 0.15s"}}>
                <img src={card.image} alt={card.label} style={{width:"56px",height:"56px",objectFit:"contain"}} />
                <div style={{fontSize:"12px",fontWeight:"700",color:"#1B2D5B",marginTop:"6px"}}>{card.label}</div>
              </button>
            ))}
            {bank.length === 0 && (
              <div style={{gridColumn:"1/-1",textAlign:"center",color:"#9ca3af",fontSize:"14px",padding:"20px 0"}}>
                Todos colocados! Confira sua sequência acima.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


function CompletarFrase({ cards, onBack, onFinish }) {

  // ── IDs VÁLIDOS: exatamente os 18 do FALLBACK ──────────────────────────
  // Qualquer card extra da API (lanche, cansado, tomar-banho...) é ignorado
  const IDS_VALIDOS = ["sim","nao","ajuda","mais","agua","comer","banheiro",
    "dormir","feliz","triste","medo","bravo","brincar","parar","esperar",
    "dor","remedio","escola"];

  // ── IMAGENS FIXAS por id ─────────────────────────────────────────────────
  // Labels fixos por id — ignora label corrompido da API
  const LABEL = {
    "sim":"Sim","nao":"Não","ajuda":"Ajuda","mais":"Mais",
    "agua":"Água","comer":"Comer","banheiro":"Banheiro","dormir":"Dormir",
    "feliz":"Feliz","triste":"Triste","medo":"Medo","bravo":"Bravo",
    "brincar":"Brincar","parar":"Parar","esperar":"Esperar",
    "dor":"Dor","remedio":"Remédio","escola":"Escola",
  };

  const IMG = {
    "sim":"/cards/level-1/sim.webp?v=20260521-optimized",
    "nao":"/cards/level-1/nao.webp?v=20260521-optimized",
    "ajuda":"/cards/level-1/ajuda.webp?v=20260521-optimized",
    "mais":"/cards/level-1/mais.webp?v=20260521-optimized",
    "agua":"/cards/level-1/agua.webp?v=20260521-optimized",
    "comer":"/cards/level-1/comer.webp?v=20260521-optimized",
    "banheiro":"/cards/level-1/banheiro.webp?v=20260521-optimized",
    "dormir":"/cards/level-1/dormir.webp?v=20260521-optimized",
    "feliz":"/cards/level-1/feliz.webp?v=20260521-optimized",
    "triste":"/cards/level-1/triste.webp?v=20260521-optimized",
    "medo":"/cards/level-1/medo.webp?v=20260521-optimized",
    "bravo":"/cards/level-1/bravo.webp?v=20260521-optimized",
    "brincar":"/cards/level-1/brincar.webp?v=20260521-optimized",
    "parar":"/cards/level-1/parar.webp?v=20260521-optimized",
    "esperar":"/cards/level-1/esperar.webp?v=20260521-optimized",
    "dor":"/cards/level-1/dor.webp?v=20260521-optimized",
    "remedio":"/cards/level-1/remedio.webp?v=20260521-optimized",
    "escola":"/cards/level-1/escola.webp?v=20260521-optimized",
  };

  // ── FRASES: construídas A PARTIR do card correto ─────────────────────────
  // id = card correto | t = template | d = 3 distratores | dica = situação
  // Todos os ids (id + d) pertencem a IDS_VALIDOS
  const FRASES_BASE = [
    { id:"agua",     t:"Eu quero ___",          d:["comer","brincar","dormir"],   dica:"Você está com sede. O que você quer?" },
    { id:"comer",    t:"Eu quero ___",          d:["agua","brincar","dormir"],    dica:"Sua barriga está roncando. O que você quer?" },
    { id:"dormir",   t:"Eu quero ___",          d:["comer","brincar","agua"],     dica:"Seus olhos estão pesados. O que você quer?" },
    { id:"brincar",  t:"Eu quero ___",          d:["comer","dormir","esperar"],   dica:"Você quer se divertir. O que você quer fazer?" },
    { id:"banheiro", t:"Eu preciso ir ao ___",  d:["escola","comer","dormir"],    dica:"Você precisa fazer xixi. Para onde você vai?" },
    { id:"escola",   t:"Eu vou para a ___",     d:["banheiro","comer","brincar"], dica:"É hora de estudar. Para onde você vai?" },
    { id:"ajuda",    t:"Eu preciso de ___",     d:["agua","comer","remedio"],     dica:"Você não consegue fazer sozinho. O que você pede?" },
    { id:"remedio",  t:"Eu preciso de ___",     d:["agua","ajuda","comer"],       dica:"Você está doente. O que você precisa tomar?" },
    { id:"dor",      t:"Eu estou com ___",      d:["medo","bravo","triste"],      dica:"Algo está machucando seu corpo. O que você sente?" },
    { id:"medo",     t:"Eu estou com ___",      d:["dor","bravo","triste"],       dica:"Algo te assustou. O que você está sentindo?" },
    { id:"feliz",    t:"Eu estou ___",          d:["triste","bravo","medo"],      dica:"Algo bom aconteceu. Como você está?" },
    { id:"triste",   t:"Eu estou ___",          d:["feliz","bravo","medo"],       dica:"Algo ruim aconteceu. Como você está?" },
    { id:"bravo",    t:"Eu estou ___",          d:["feliz","triste","medo"],      dica:"Algo te irritou muito. Como você está?" },
    { id:"esperar",  t:"Preciso ___",           d:["parar","brincar","dormir"],   dica:"Ainda não é sua vez. O que você faz?" },
    { id:"parar",    t:"Quero ___",             d:["esperar","brincar","dormir"], dica:"Você não quer mais continuar. O que você diz?" },
    { id:"mais",     t:"Eu quero ___",          d:["parar","esperar","dormir"],   dica:"Você gostou e quer repetir. O que você fala?" },
    { id:"sim",      t:"A resposta é ___",      d:["nao","parar","esperar"],      dica:"Você concorda. Qual card você usa?" },
    { id:"nao",      t:"A resposta é ___",      d:["sim","parar","esperar"],      dica:"Você não quer. Qual card você usa?" },
  ];

  // ── cardMap: SOMENTE ids em IDS_VALIDOS, imagem sempre do IMG fixo ───────
  const cardMap = React.useMemo(() => {
    const validSet = new Set(IDS_VALIDOS);
    const m = {};
    for (const c of (cards || [])) {
      if (!c || !c.id) continue;
      const id = String(c.id).trim();
      if (!validSet.has(id)) continue;          // bloqueia cansado, lanche, etc.
      m[id] = { ...c, id, image: IMG[id], label: LABEL[id] };  // imagem e label sempre fixos
    }
    return m;
  }, [cards]);

  // ── Frases disponíveis: correta + exatamente 3 distratores no cardMap ────
  const frasesDisponiveis = React.useMemo(() =>
    FRASES_BASE.filter(f =>
      !!cardMap[f.id] && f.d.length === f.d.filter(id => !!cardMap[id]).length
    )
  , [cardMap]);

  // ── Rodada: até 8 frases embaralhadas ────────────────────────────────────
  const rodada = React.useMemo(() => {
    if (!frasesDisponiveis.length) return [];
    return shuffle([...frasesDisponiveis]).slice(0, 8);
  }, [frasesDisponiveis.length]);

  const [idx,      setIdx]      = useState(0);
  const [score,    setScore]    = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [escolha,  setEscolha]  = useState(null);
  const [done,     setDone]     = useState(false);

  const frase = rodada[idx] ?? null;

  // ── Opções: 1 correta + 3 distratores, todos do cardMap filtrado ─────────
  const options = React.useMemo(() => {
    if (!frase) return [];
    const correta = cardMap[frase.id];
    if (!correta) return [];
    const dist = frase.d.map(id => cardMap[id]).filter(Boolean);
    return shuffle([correta, ...dist]);
  }, [frase, cardMap]);

  useEffect(() => { setFeedback(null); setEscolha(null); }, [idx]);

  function pick(card) {
    if (feedback || !card || !frase) return;
    const ok = String(card.id).trim() === frase.id;
    setEscolha(card.id);
    setFeedback(ok ? "correct" : "wrong");
    if (ok) setScore(s => s + 1);
    setTimeout(() => {
      if (idx + 1 >= rodada.length) setDone(true);
      else setIdx(i => i + 1);
    }, 1500);
  }

  function restart() {
    setIdx(0); setScore(0); setFeedback(null); setEscolha(null); setDone(false);
  }

  if (!frasesDisponiveis.length) return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px",textAlign:"center"}}>
      <div style={{fontSize:"48px",marginBottom:"16px"}}>💬</div>
      <h2 style={{color:"#1B2D5B",fontSize:"20px",fontWeight:"800",margin:"0 0 12px"}}>Poucos cards na prancha</h2>
      <p style={{color:"#6b7280",fontSize:"15px",margin:"0 0 24px"}}>Adicione cards como "Água", "Comer", "Feliz" e "Dor" para usar esta atividade.</p>
      <button onClick={onBack} style={{background:"#C76B4A",color:"white",border:"none",padding:"12px 28px",borderRadius:"10px",fontWeight:"700",cursor:"pointer"}}>← Voltar</button>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <GameHeader title="💬 Completar Frase" score={score} total={rodada.length} onBack={onBack} onRestart={restart} />
      {done
        ? <Congratulations score={score} total={rodada.length} onRestart={restart} onBack={onBack} onFinish={onFinish} />
        : frase && (
          <div style={{maxWidth:"520px",margin:"32px auto",padding:"0 20px"}}>

            <div style={{background:"white",border:"2px solid #e5e7eb",borderRadius:"20px",padding:"28px 24px",textAlign:"center",marginBottom:"24px",boxShadow:"0 2px 12px rgba(0,0,0,0.05)"}}>
              <div style={{fontSize:"12px",fontWeight:"700",color:"#C76B4A",marginBottom:"12px",textTransform:"uppercase",letterSpacing:"0.07em"}}>
                Pergunta {idx+1} de {rodada.length}
              </div>
              <div style={{fontSize:"26px",fontWeight:"800",color:"#1B2D5B",marginBottom:"12px",lineHeight:"1.3"}}>
                {frase.t}
              </div>
              <div style={{display:"inline-block",background:"#EEF2FF",borderRadius:"10px",padding:"8px 16px",fontSize:"14px",color:"#3730a3",fontWeight:"600",lineHeight:"1.4"}}>
                💡 {frase.dica}
              </div>
            </div>

            {feedback && (
              <div style={{textAlign:"center",marginBottom:"16px",padding:"12px",borderRadius:"12px",background:feedback==="correct"?"#f0fdf4":"#fef2f2",border:`2px solid ${feedback==="correct"?"#16a34a":"#dc2626"}`,fontSize:"18px",fontWeight:"800",color:feedback==="correct"?"#16a34a":"#dc2626"}}>
                {feedback==="correct" ? "✅ Correto! Muito bem!" : "❌ Não foi dessa vez..."}
              </div>
            )}

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
              {options.map(card => {
                const isCorreta  = String(card.id).trim() === frase.id;
                const isSelecion = escolha === card.id;
                let bg = "white", border = "#e5e7eb";
                if (feedback && isCorreta)           { bg="#f0fdf4"; border="#16a34a"; }
                else if (feedback && isSelecion)     { bg="#fef2f2"; border="#dc2626"; }
                return (
                  <button key={card.id} onClick={() => pick(card)} disabled={!!feedback}
                    style={{background:bg,border:`2px solid ${border}`,borderRadius:"14px",padding:"16px 12px",cursor:feedback?"default":"pointer",textAlign:"center",transition:"all 0.25s",boxShadow:!feedback?"0 2px 8px rgba(0,0,0,0.04)":"none"}}>
                    <img src={IMG[card.id]} alt={card.label} style={{width:"68px",height:"68px",objectFit:"contain",display:"block",margin:"0 auto 8px"}} />
                    <div style={{fontWeight:"700",fontSize:"14px",color:"#1B2D5B"}}>{card.label}</div>
                    {feedback && isCorreta    && <div style={{fontSize:"12px",color:"#16a34a",fontWeight:"700",marginTop:"4px"}}>✅ Resposta certa!</div>}
                    {feedback && isSelecion && !isCorreta && <div style={{fontSize:"12px",color:"#dc2626",fontWeight:"700",marginTop:"4px"}}>❌ Errado</div>}
                  </button>
                );
              })}
            </div>

          </div>
        )
      }
    </div>
  );
}


function Categorizar({ cards, onBack, onFinish }) {
  const ALL_CAT_META = {
    core:         { label:"Essenciais",   emoji:"⭐", color:"#2563eb", bg:"#eff6ff" },
    necessidades: { label:"Necessidades", emoji:"🍎", color:"#059669", bg:"#ecfdf5" },
    emocoes:      { label:"Emoções",      emoji:"😊", color:"#d97706", bg:"#fffbeb" },
    acoes:        { label:"Ações",        emoji:"🏃", color:"#7c3aed", bg:"#f5f3ff" },
    lugares:      { label:"Lugares",      emoji:"📍", color:"#0891b2", bg:"#ecfeff" },
    saude:        { label:"Saúde",        emoji:"❤️", color:"#e11d48", bg:"#fff1f2" },
  };
  const PHASE = { INTRO:"intro", PLAYING:"playing", DONE:"done" };
  const [phase, setPhase]           = useState(PHASE.INTRO);
  const [pool, setPool]             = useState([]);
  const [queue, setQueue]           = useState([]);
  const [current, setCurrent]       = useState(null);
  const [queueIdx, setQueueIdx]     = useState(0);
  const [score, setScore]           = useState(0);
  const [feedback, setFeedback]     = useState(null);
  const [activeCats, setActiveCats] = useState([]);
  const [roundCats, setRoundCats]   = useState([]);
  const [nivel, setNivel]           = useState(1); // 1=fácil(2cats) 2=médio(3cats) 3=difícil(todas)
  const [errosPorCat, setErrosPorCat] = useState({});
  const [cardAnim, setCardAnim]     = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const lang = "pt-BR";

  useEffect(() => {
    if (phase === PHASE.DONE && onFinish && queue.length > 0) {
      onFinish(score, queue.length);
    }
  }, [phase]);

  // Sons Web Audio API
  const playSound = (type) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      if (type === "correct") {
        o.frequency.setValueAtTime(523, ctx.currentTime);
        o.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        o.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        o.start(); o.stop(ctx.currentTime + 0.5);
      } else {
        o.frequency.setValueAtTime(200, ctx.currentTime);
        o.frequency.setValueAtTime(150, ctx.currentTime + 0.15);
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        o.start(); o.stop(ctx.currentTime + 0.4);
      }
    } catch {}
  };

  async function speak(text) {
    try {
      const res = await fetch("/api/tts", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ text, lang })
      });
      const data = await res.json();
      if (data.audio) { new Audio(`data:audio/mp3;base64,${data.audio}`).play(); return; }
      const spoken = data.translatedText || text;
      const u = new SpeechSynthesisUtterance(spoken);
      const voices = speechSynthesis.getVoices();
      const v = voices.find(v => v.lang === lang) || voices.find(v => v.lang.startsWith("pt"));
      if (v) u.voice = v;
      u.lang = lang; speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
  }

  useEffect(() => {
    if (!cards?.length) return;
    const valid = cards.filter(c => c && c.cat && ALL_CAT_META[c.cat]);
    setPool(shuffle(valid));
    setActiveCats([...new Set(valid.map(c => c.cat))]);
  }, [cards]);

  // Fala o label do card ao trocar + animação de entrada
  useEffect(() => {
    if (current && phase === PHASE.PLAYING) {
      setCardAnim(false);
      requestAnimationFrame(() => setCardAnim(true));
      speak(current.label);
    }
  }, [current]);

  function getCatsParaNivel(n) {
    const all = [...activeCats];
    if (n === 1) return all.slice(0, 2);
    if (n === 2) return all.slice(0, Math.min(3, all.length));
    return all;
  }

  function startGame(n) {
    const nv = n || nivel;
    if (!pool.length) return;
    const catsNivel = getCatsParaNivel(nv);
    const filtrado = pool.filter(c => catsNivel.includes(c.cat));
    const p = shuffle(filtrado.length >= 4 ? filtrado : pool).slice(0, 12);
    const cats = [...new Set(p.map(c => c.cat))];
    const allCats = [...new Set(pool.map(c => c.cat))];
    setRoundCats(cats.length >= 2 ? cats : allCats.slice(0, Math.min(nv + 1, allCats.length)));
    setQueue(p); setCurrent(p[0]); setQueueIdx(0);
    setScore(0); setFeedback(null); setErrosPorCat({});
    setShowConfetti(false); setPhase(PHASE.PLAYING);
  }

  function pick(cat) {
    if (feedback || !current) return;
    const correct = cat === current.cat;
    setFeedback(correct ? "correct" : "wrong");
    if (correct) {
      setScore(s => s + 1);
      playSound("correct");
      speak("Parabéns! " + ALL_CAT_META[cat].label);
    } else {
      playSound("wrong");
      setErrosPorCat(e => ({ ...e, [current.cat]: (e[current.cat] || 0) + 1 }));
      speak("Não. Pertencia a " + ALL_CAT_META[current.cat].label);
    }
    setTimeout(() => {
      const next = queueIdx + 1;
      if (next >= queue.length) {
        const pct = ((score + (correct?1:0)) / queue.length) * 100;
        if (pct >= 80) setShowConfetti(true);
        setPhase(PHASE.DONE);
        return;
      }
      setQueueIdx(next); setCurrent(queue[next]); setFeedback(null);
    }, 1800);
  }

  function restart(novoNivel) {
    const n = novoNivel || nivel;
    setNivel(n);
    startGame(n);
  }

  // Confetti simples com CSS
  const confettiColors = ["#f59e0b","#10b981","#3b82f6","#ec4899","#8b5cf6","#ef4444"];

  if (!pool.length) return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <GameHeader title="🗂️ Categorização" score={0} total={0} onBack={onBack} onRestart={() => {}} />
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"60vh"}}>
        <div style={{fontSize:"48px",marginBottom:"16px"}}>⏳</div>
        <p style={{color:"#6b7280"}}>Carregando cards…</p>
      </div>
    </div>
  );

  // ── TELA INTRO ──
  if (phase === PHASE.INTRO) return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui"}}>
      <GameHeader title="🗂️ Categorização" score={0} total={0} onBack={onBack} onRestart={() => {}} />
      <div style={{maxWidth:"480px",margin:"0 auto",padding:"24px 20px"}}>
        <div style={{background:"white",borderRadius:"20px",padding:"28px 24px",
                     boxShadow:"0 2px 16px rgba(0,0,0,0.08)",marginBottom:"20px",textAlign:"center"}}>
          <div style={{fontSize:"52px",marginBottom:"12px"}}>🗂️</div>
          <h2 style={{fontSize:"22px",fontWeight:"800",color:"#1B2D5B",margin:"0 0 12px"}}>
            Jogo de Categorização
          </h2>
          <p style={{color:"#4b5563",fontSize:"15px",lineHeight:"1.6",margin:"0 0 16px"}}>
            Veja a <strong>imagem</strong> e a <strong>palavra</strong> no card
            e toque na <strong>categoria</strong> correta abaixo! 👇
          </p>
          <div style={{background:"#eff6ff",borderRadius:"12px",padding:"14px",
                       textAlign:"left",marginBottom:"16px",borderLeft:"4px solid #2563eb"}}>
            <p style={{fontSize:"13px",color:"#1e40af",margin:0,lineHeight:"1.6"}}>
              💡 <strong>Por que fazemos isso?</strong><br/>
              Categorizar ajuda a <strong>organizar o pensamento</strong>, ampliar o vocabulário
              e facilitar a comunicação — essencial para crianças com autismo e TDAH.
            </p>
          </div>
          <div style={{background:"#f9fafb",borderRadius:"12px",padding:"14px",marginBottom:"20px",textAlign:"left"}}>
            <p style={{fontSize:"13px",color:"#374151",margin:0,lineHeight:"1.7"}}>
              <strong>Como jogar:</strong><br/>
              1️⃣ Ouça e veja o card com imagem e palavra<br/>
              2️⃣ Toque na categoria correta<br/>
              3️⃣ Verde = acerto ✅ · Vermelho = erro ❌<br/>
              4️⃣ Veja o relatório no final!
            </p>
          </div>
          <p style={{fontSize:"13px",color:"#6b7280",marginBottom:"12px",fontWeight:"700"}}>
            Escolha o nível de dificuldade:
          </p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px",marginBottom:"20px"}}>
            {[
              { n:1, label:"Fácil", desc:"2 categorias", color:"#059669", bg:"#ecfdf5" },
              { n:2, label:"Médio", desc:"3 categorias", color:"#d97706", bg:"#fffbeb" },
              { n:3, label:"Difícil", desc:"Todas",      color:"#dc2626", bg:"#fef2f2" },
            ].map(({ n, label, desc, color, bg }) => (
              <button key={n} onClick={() => { setNivel(n); startGame(n); }} style={{
                background: nivel===n ? color : bg,
                border:`2px solid ${color}`,
                borderRadius:"12px",padding:"12px 6px",
                cursor:"pointer",fontWeight:"800",fontSize:"13px",
                color: nivel===n ? "white" : color,
                lineHeight:"1.3",transition:"all 0.15s"
              }}>
                {label}<br/>
                <span style={{fontSize:"11px",fontWeight:"500",opacity:0.85}}>{desc}</span>
              </button>
            ))}
          </div>
          <p style={{fontSize:"12px",color:"#6b7280",marginBottom:"8px",fontWeight:"600"}}>
            Categorias disponíveis:
          </p>
          <div style={{display:"flex",flexWrap:"wrap",gap:"6px",justifyContent:"center"}}>
            {activeCats.map(cat => (
              <span key={cat} style={{
                background:ALL_CAT_META[cat].bg,
                border:`2px solid ${ALL_CAT_META[cat].color}60`,
                color:ALL_CAT_META[cat].color,
                borderRadius:"20px",padding:"4px 12px",
                fontSize:"12px",fontWeight:"700"
              }}>{ALL_CAT_META[cat].emoji} {ALL_CAT_META[cat].label}</span>
            ))}
          </div>
        </div>
        <p style={{textAlign:"center",color:"#9ca3af",fontSize:"12px"}}>
          {pool.length} cards disponíveis · até 12 por rodada
        </p>
      </div>
    </div>
  );

  // ── TELA DONE com relatório ──
  if (phase === PHASE.DONE) {
    const total = queue.length;
    const pct = Math.round((score / total) * 100);
    const erros = Object.entries(errosPorCat).sort((a,b) => b[1]-a[1]);
    const proximoNivel = nivel < 3 && pct >= 80 ? nivel + 1 : null;
    return (
      <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui",paddingBottom:"40px",position:"relative",overflow:"hidden"}}>
        {showConfetti && (
          <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:999}}>
            {Array.from({length:60}).map((_,i) => (
              <div key={i} style={{
                position:"absolute",
                left:`${Math.random()*100}%`,
                top:`${-10 - Math.random()*10}%`,
                width:`${6+Math.random()*8}px`,
                height:`${6+Math.random()*8}px`,
                background:confettiColors[i%confettiColors.length],
                borderRadius: Math.random()>0.5 ? "50%" : "2px",
                animation:`confettiFall ${1.5+Math.random()*2}s ease-in ${Math.random()*1.5}s forwards`,
                opacity:0
              }} />
            ))}
          </div>
        )}
        <GameHeader title="🗂️ Categorização" score={score} total={total} onBack={onBack} onRestart={() => restart(nivel)} />
        <div style={{maxWidth:"480px",margin:"0 auto",padding:"24px 20px"}}>
          <div style={{background:"white",borderRadius:"20px",padding:"28px 24px",
                       boxShadow:"0 2px 16px rgba(0,0,0,0.08)",marginBottom:"16px",textAlign:"center"}}>
            <div style={{fontSize:"56px",marginBottom:"8px"}}>
              {pct>=80?"🏆":pct>=50?"👍":"💪"}
            </div>
            <h2 style={{fontSize:"24px",fontWeight:"800",color:"#1B2D5B",margin:"0 0 6px"}}>
              {pct>=80?"Excelente!":pct>=50?"Bom trabalho!":"Continue praticando!"}
            </h2>
            <p style={{color:"#6b7280",fontSize:"15px",margin:"0 0 20px"}}>
              Você acertou <strong style={{color:"#1B2D5B"}}>{score} de {total}</strong> cards
            </p>
            <div style={{display:"flex",gap:"12px",justifyContent:"center",marginBottom:"20px"}}>
              <div style={{background:"#ecfdf5",borderRadius:"12px",padding:"14px 20px",flex:1}}>
                <div style={{fontSize:"28px",fontWeight:"900",color:"#059669"}}>{score}</div>
                <div style={{fontSize:"12px",color:"#6b7280",fontWeight:"600"}}>Acertos</div>
              </div>
              <div style={{background:"#fef2f2",borderRadius:"12px",padding:"14px 20px",flex:1}}>
                <div style={{fontSize:"28px",fontWeight:"900",color:"#ef4444"}}>{total-score}</div>
                <div style={{fontSize:"12px",color:"#6b7280",fontWeight:"600"}}>Erros</div>
              </div>
              <div style={{background:"#eff6ff",borderRadius:"12px",padding:"14px 20px",flex:1}}>
                <div style={{fontSize:"28px",fontWeight:"900",color:"#2563eb"}}>{pct}%</div>
                <div style={{fontSize:"12px",color:"#6b7280",fontWeight:"600"}}>Aproveit.</div>
              </div>
            </div>
            {erros.length > 0 && (
              <div style={{background:"#fef9f0",borderRadius:"12px",padding:"14px",marginBottom:"16px",textAlign:"left",borderLeft:"4px solid #f59e0b"}}>
                <p style={{fontSize:"13px",fontWeight:"700",color:"#92400e",margin:"0 0 8px"}}>
                  📊 Categorias com mais dificuldade:
                </p>
                {erros.map(([cat, n]) => (
                  <div key={cat} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
                    <span style={{
                      background:ALL_CAT_META[cat]?.bg,
                      color:ALL_CAT_META[cat]?.color,
                      border:`1px solid ${ALL_CAT_META[cat]?.color}40`,
                      borderRadius:"20px",padding:"2px 10px",fontSize:"12px",fontWeight:"700"
                    }}>{ALL_CAT_META[cat]?.emoji} {ALL_CAT_META[cat]?.label}</span>
                    <span style={{fontSize:"12px",color:"#6b7280"}}>{n} erro{n>1?"s":""}</span>
                  </div>
                ))}
                <p style={{fontSize:"12px",color:"#92400e",margin:"8px 0 0",fontStyle:"italic"}}>
                  💡 Pratique mais cards destas categorias com a criança
                </p>
              </div>
            )}
            {proximoNivel && (
              <div style={{background:"#f0fdf4",borderRadius:"12px",padding:"12px",marginBottom:"16px",
                           border:"2px solid #10b981",textAlign:"center"}}>
                <p style={{fontSize:"13px",color:"#065f46",fontWeight:"700",margin:"0 0 8px"}}>
                  🎉 Ótimo desempenho! Que tal avançar para o próximo nível?
                </p>
                <button onClick={() => restart(proximoNivel)} style={{
                  background:"#10b981",color:"white",border:"none",borderRadius:"10px",
                  padding:"10px 24px",fontSize:"14px",fontWeight:"800",cursor:"pointer"
                }}>
                  Nível {proximoNivel === 2 ? "Médio" : "Difícil"} →
                </button>
              </div>
            )}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
            <button onClick={() => restart(nivel)} style={{
              background:"#1B2D5B",color:"white",border:"none",borderRadius:"14px",
              padding:"14px",fontSize:"15px",fontWeight:"800",cursor:"pointer"
            }}>🔄 Jogar de novo</button>
            <button onClick={onBack} style={{
              background:"white",color:"#374151",border:"2px solid #e5e7eb",borderRadius:"14px",
              padding:"14px",fontSize:"15px",fontWeight:"700",cursor:"pointer"
            }}>← Atividades</button>
          </div>
        </div>
        <style>{`
          @keyframes confettiFall {
            0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
            100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
          }
        `}</style>
      </div>
    );
  }

  // ── TELA DE JOGO ──
  const fbBorder = feedback==="correct" ? "3px solid #10b981" : feedback==="wrong" ? "3px solid #ef4444" : "2px solid #e5e7eb";
  const fbBg     = feedback==="correct" ? "#f0fdf4" : feedback==="wrong" ? "#fef2f2" : "white";
  const catCols  = roundCats.length <= 4 ? "1fr 1fr" : "1fr 1fr 1fr";

  return (
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"system-ui",paddingBottom:"32px"}}>
      <GameHeader title="🗂️ Categorização" score={score} total={queue.length} onBack={onBack} onRestart={() => restart(nivel)} />
      <div style={{maxWidth:"480px",margin:"0 auto",padding:"16px 16px 0"}}>
        <div style={{marginBottom:"14px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:"12px",color:"#9ca3af",marginBottom:"6px"}}>
            <span>Progresso · Nível <strong style={{color:"#1B2D5B"}}>{nivel===1?"Fácil":nivel===2?"Médio":"Difícil"}</strong></span>
            <span>{queueIdx + 1} / {queue.length}</span>
          </div>
          <div style={{background:"#e5e7eb",borderRadius:"99px",height:"8px"}}>
            <div style={{background:"#1B2D5B",borderRadius:"99px",height:"8px",
              width:`${((queueIdx+1)/queue.length)*100}%`,transition:"width 0.4s ease"}} />
          </div>
        </div>
        <div style={{
          border:fbBorder, background:fbBg,
          borderRadius:"20px",padding:"20px 20px 16px",textAlign:"center",
          marginBottom:"14px",transition:"all 0.2s",
          boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
          animation: cardAnim ? "slideIn 0.3s ease" : "none"
        }}>
          {current.image ? (
            <img src={current.image} alt={current.label} style={{
              width:"120px",height:"120px",objectFit:"contain",
              borderRadius:"12px",border:"2px solid #f3f4f6",
              display:"block",margin:"0 auto 12px"
            }} />
          ) : (
            <div style={{width:"120px",height:"120px",background:"#f3f4f6",borderRadius:"12px",
                         display:"flex",alignItems:"center",justifyContent:"center",
                         margin:"0 auto 12px",fontSize:"40px"}}>🖼️</div>
          )}
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",marginBottom:"6px"}}>
            <div style={{fontSize:"26px",fontWeight:"800",color:"#1B2D5B",lineHeight:1.2}}>
              {current.label}
            </div>
            <button onClick={() => speak(current.label)} title="Ouvir" style={{
              background:"#eff6ff",border:"2px solid #bfdbfe",borderRadius:"50%",
              width:"36px",height:"36px",display:"flex",alignItems:"center",
              justifyContent:"center",cursor:"pointer",fontSize:"16px",flexShrink:0,padding:0
            }}>🔊</button>
          </div>
          {feedback && (
            <div style={{fontSize:"44px",marginTop:"6px",animation:"popIn 0.3s ease"}}>
              {feedback==="correct" ? "✅" : "❌"}
            </div>
          )}
          {feedback==="wrong" && (
            <div style={{fontSize:"13px",color:"#ef4444",marginTop:"6px",fontWeight:"700",
                         background:"#fee2e2",borderRadius:"8px",padding:"6px 12px",display:"inline-block"}}>
              Pertencia a: {ALL_CAT_META[current.cat]?.emoji} {ALL_CAT_META[current.cat]?.label}
            </div>
          )}
          {feedback==="correct" && (
            <div style={{fontSize:"13px",color:"#059669",marginTop:"6px",fontWeight:"700",
                         background:"#d1fae5",borderRadius:"8px",padding:"6px 12px",display:"inline-block"}}>
              Parabéns! 🎉
            </div>
          )}
        </div>
        <p style={{textAlign:"center",color:"#6b7280",marginBottom:"12px",fontSize:"14px",fontWeight:"600"}}>
          👆 A qual categoria este card pertence?
        </p>
        <div style={{display:"grid",gridTemplateColumns:catCols,gap:"10px"}}>
          {roundCats.map(cat => {
            const m = ALL_CAT_META[cat];
            const isCorrectAnswer = feedback && cat===current.cat;
            return (
              <button key={cat} onClick={() => pick(cat)} disabled={!!feedback} style={{
                background: isCorrectAnswer ? m.color : m.bg,
                border:`2px solid ${isCorrectAnswer ? m.color : m.color+"60"}`,
                borderRadius:"14px",padding:"14px 8px",
                cursor:feedback ? "default" : "pointer",
                fontWeight:"800",fontSize:"14px",
                color: isCorrectAnswer ? "white" : m.color,
                lineHeight:"1.3",transition:"all 0.15s ease",
                opacity: feedback && !isCorrectAnswer ? 0.5 : 1,
                transform: isCorrectAnswer ? "scale(1.04)" : "scale(1)",
                boxShadow: isCorrectAnswer ? `0 4px 12px ${m.color}40` : "none",
                minHeight:"56px"
              }}>{m.emoji} {m.label}</button>
            );
          })}
        </div>
      </div>
      <style>{`
        @keyframes popIn  { 0%{transform:scale(.5);opacity:0} 70%{transform:scale(1.2)} 100%{transform:scale(1);opacity:1} }
        @keyframes slideIn{ 0%{transform:translateX(40px);opacity:0} 100%{transform:translateX(0);opacity:1} }
        @media(max-width:400px){ button{ font-size:13px!important; padding:12px 6px!important } }
      `}</style>
    </div>
  );
}
