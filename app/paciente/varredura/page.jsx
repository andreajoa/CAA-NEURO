"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { loadBoardCache, loadTtsAudio, saveTtsAudio } from "../../../lib/offlineStore";

const FALLBACK_CARDS = [
  { id: "sim", label: "Sim", image: "/cards/level-1/sim.webp?v=20260521-optimized" },
  { id: "nao", label: "Não", image: "/cards/level-1/nao.webp?v=20260521-optimized" },
  { id: "ajuda", label: "Ajuda", image: "/cards/level-1/ajuda.webp?v=20260521-optimized" },
  { id: "mais", label: "Mais", image: "/cards/level-1/mais.webp?v=20260521-optimized" },
  { id: "agua", label: "Água", image: "/cards/level-1/agua.webp?v=20260521-optimized" },
  { id: "comer", label: "Comer", image: "/cards/level-1/comer.webp?v=20260521-optimized" },
  { id: "banheiro", label: "Banheiro", image: "/cards/level-1/banheiro.webp?v=20260521-optimized" },
  { id: "dor", label: "Dor", image: "/cards/level-1/dor.webp?v=20260521-optimized" },
  { id: "feliz", label: "Feliz", image: "/cards/level-1/feliz.webp?v=20260521-optimized" },
  { id: "triste", label: "Triste", image: "/cards/level-1/triste.webp?v=20260521-optimized" },
  { id: "parar", label: "Parar", image: "/cards/level-1/parar.webp?v=20260521-optimized" },
  { id: "acabou", label: "Acabou", image: "/cards/level-1/acabou.webp?v=20260521-optimized" },
];

export default function VarreduraPage() {
  const [cards, setCards] = useState(FALLBACK_CARDS);
  const [focusIndex, setFocusIndex] = useState(0);
  const [phrase, setPhrase] = useState([]);
  const [intervalMs, setIntervalMs] = useState(1500);
  const [active, setActive] = useState(false);
  const [cols, setCols] = useState(4);
  const [lang, setLang] = useState("pt-BR");
  const [ttsRate, setTtsRate] = useState(0.9);
  const timerRef = useRef(null);
  const focusRef = useRef(0);

  useEffect(() => {
    focusRef.current = focusIndex;
  }, [focusIndex]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/cards?profile=infantil&level=emergente");
        if (res.ok) {
          const d = await res.json();
          const raw = d.cards || [];
          if (raw.length) {
            setCards(
              raw.slice(0, 24).map((c) => ({
                id: c.id,
                label: c.label,
                image: c.image || c.image_url || null,
              }))
            );
            return;
          }
        }
      } catch {}
      const cached = await loadBoardCache("infantil-emergente");
      if (cached?.length) {
        setCards(cached.slice(0, 24));
      }
    }
    load();
  }, []);

  const speakBrowser = useCallback(
    (text) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const selectedVoice =
        voices.find((v) => v.lang === lang) ||
        voices.find((v) => v.lang.startsWith(lang.split("-")[0]));
      if (selectedVoice) u.voice = selectedVoice;
      u.lang = lang;
      u.rate = ttsRate || 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    },
    [lang, ttsRate]
  );

  const speak = useCallback(
    async (text) => {
      if (!text?.trim()) return;
      const cacheKey = `${lang}:NEUTRAL:${ttsRate}:${text.trim().toLowerCase()}`;
      const cachedAudio = await loadTtsAudio(cacheKey);
      if (cachedAudio) {
        new Audio(`data:audio/mp3;base64,${cachedAudio}`).play().catch(() => speakBrowser(text));
        return;
      }

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang, rate: ttsRate }),
        });
        const data = await res.json();
        if (data.audio) {
          saveTtsAudio(cacheKey, data.audio);
          new Audio(`data:audio/mp3;base64,${data.audio}`).play().catch(() => speakBrowser(data.translatedText || text));
          return;
        }
        speakBrowser(data.translatedText || text);
      } catch {
        speakBrowser(text);
      }
    },
    [lang, ttsRate, speakBrowser]
  );

  const selectCard = useCallback(
    (card) => {
      if (!card) return;
      speak(card.label);
      setPhrase((p) => [...p, card.label]);
    },
    [speak]
  );

  useEffect(() => {
    if (!active) {
      clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setFocusIndex((i) => (i + 1) % Math.max(cards.length, 1));
    }, intervalMs);
    return () => clearInterval(timerRef.current);
  }, [active, intervalMs, cards.length]);

  useEffect(() => {
    const handler = (e) => {
      if (["Space", "Enter", "KeyA", "NumpadEnter"].includes(e.code)) {
        e.preventDefault();
        if (active) selectCard(cards[focusRef.current]);
      }
      if (e.code === "KeyS") setActive((a) => !a);
      if (e.code === "Escape") {
        setActive(false);
        setFocusIndex(0);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active, cards, selectCard]);

  return (
    <div style={{ minHeight: "100vh", background: "#1B2D5B", fontFamily: "system-ui,sans-serif", color: "white", userSelect: "none" }}>
      <div style={{ background: "rgba(255,255,255,0.06)", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <span style={{ fontWeight: "800", color: "#E8B4A8", fontSize: "16px" }}>CAA Neuro</span>
          <span style={{ marginLeft: "12px", fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
            Modo Varredura (acionador / tecla única)
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            aria-label="Idioma da voz"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", padding: "6px 10px", borderRadius: "8px", fontSize: "13px" }}
          >
            <option value="pt-BR">🇧🇷 PT-BR</option>
            <option value="en-US">🇺🇸 EN</option>
            <option value="es-ES">🇪🇸 ES</option>
          </select>
          <select
            value={ttsRate}
            onChange={(e) => setTtsRate(Number(e.target.value))}
            aria-label="Velocidade da fala"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", padding: "6px 10px", borderRadius: "8px", fontSize: "13px" }}
          >
            <option value={0.75}>🐢 Voz lenta</option>
            <option value={0.9}>▶️ Voz normal</option>
            <option value={1.1}>⏩ Voz rápida</option>
          </select>
          <select
            value={intervalMs}
            onChange={(e) => setIntervalMs(Number(e.target.value))}
            aria-label="Velocidade da varredura"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", padding: "6px 10px", borderRadius: "8px", fontSize: "13px" }}
          >
            <option value={800}>Varredura 0.8s</option>
            <option value={1500}>Varredura 1.5s</option>
            <option value={2500}>Varredura 2.5s</option>
            <option value={4000}>Varredura 4.0s</option>
          </select>
          <select
            value={cols}
            onChange={(e) => setCols(Number(e.target.value))}
            aria-label="Colunas"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", padding: "6px 10px", borderRadius: "8px", fontSize: "13px" }}
          >
            <option value={2}>2 colunas</option>
            <option value={3}>3 colunas</option>
            <option value={4}>4 colunas</option>
          </select>
          <button
            onClick={() => setActive((a) => !a)}
            style={{ background: active ? "#dc2626" : "#C76B4A", color: "white", border: "none", padding: "8px 18px", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}
          >
            {active ? "⏹ Parar (S)" : "▶ Iniciar (S)"}
          </button>
          <a href="/paciente" style={{ color: "#E8B4A8", fontSize: "13px", textDecoration: "none", fontWeight: "700" }}>
            ← Modo toque
          </a>
        </div>
      </div>

      <div style={{ background: "rgba(255,255,255,0.08)", padding: "14px 20px", minHeight: "56px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        {phrase.length === 0 ? (
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "15px" }}>
            Pressione S para iniciar · Espaço ou Enter para selecionar o card destacado
          </span>
        ) : (
          phrase.map((w, i) => (
            <span key={i} style={{ background: "rgba(232,180,168,0.2)", border: "1px solid rgba(232,180,168,0.5)", padding: "6px 14px", borderRadius: "8px", fontSize: "16px", fontWeight: "700" }}>
              {w}
            </span>
          ))
        )}
        {phrase.length > 0 && (
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button onClick={() => speak(phrase.join(" "))} style={{ background: "#C76B4A", border: "none", color: "white", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>
              🔊 Falar frase
            </button>
            <button onClick={() => setPhrase((p) => p.slice(0, -1))} style={{ background: "rgba(255,255,255,0.12)", border: "none", color: "white", padding: "8px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>
              ← Desfazer
            </button>
            <button onClick={() => setPhrase([])} style={{ background: "rgba(220,38,38,0.35)", border: "none", color: "white", padding: "8px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>
              Limpar
            </button>
          </div>
        )}
      </div>

      <div style={{ padding: "20px", display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "14px" }}>
        {cards.map((card, i) => (
          <button
            key={card.id || i}
            onClick={() => selectCard(card)}
            style={{
              background: i === focusIndex && active ? "#C76B4A" : "rgba(255,255,255,0.08)",
              border: i === focusIndex && active ? "3px solid #fde68a" : "2px solid rgba(255,255,255,0.14)",
              borderRadius: "16px",
              padding: "16px 8px",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
              transform: i === focusIndex && active ? "scale(1.05)" : "scale(1)",
              transition: "all 0.2s",
              outline: "none",
              boxShadow: i === focusIndex && active ? "0 0 0 5px rgba(253,230,138,0.35)" : "none",
            }}
          >
            <div style={{ width: "76px", height: "76px", borderRadius: "12px", background: "rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              {card.image ? (
                <img src={card.image} alt={card.label} style={{ width: "100%", height: "100%", objectFit: "contain" }} onError={(e) => { e.target.style.display = "none"; }} />
              ) : (
                <span style={{ fontSize: "28px" }}>🖼️</span>
              )}
            </div>
            <span style={{ fontSize: "15px", fontWeight: "800", color: "white", textAlign: "center", lineHeight: "1.3" }}>{card.label}</span>
          </button>
        ))}
      </div>

      <div style={{ padding: "0 20px 24px", textAlign: "center" }}>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
          S = Iniciar/Parar · Espaço / Enter / A = Selecionar · Esc = Resetar · Funciona também por toque direto e offline
        </p>
      </div>
    </div>
  );
}
