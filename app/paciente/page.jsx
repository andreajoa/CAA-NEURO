"use client";
import { useEffect, useState, useCallback } from "react";
import DwellButton from "../components/DwellButton";
import { useAccessibility, getFitzgeraldStyle } from "../components/AccessibilityEngine";
import {
  loadBoardCache,
  saveBoardCache,
  loadTtsAudio,
  saveTtsAudio,
  loadCardVoice,
  loadUserModePrefsSync,
} from "../../lib/offlineStore";
import { enterScreenLock, exitScreenLock, lockSupport } from "../../lib/screenLock";

const FALLBACK_CARDS = [
  { id: "sim", label: "Sim", image: "/cards/level-1/sim.webp?v=20260521-optimized", cat: "core" },
  { id: "nao", label: "Não", image: "/cards/level-1/nao.webp?v=20260521-optimized", cat: "core" },
  { id: "me-da", label: "Me dá", image: "/cards/level-1/me-da.webp?v=20260521-optimized", cat: "core" },
  { id: "nao-quero", label: "Não quero", image: "/cards/level-1/nao-quero.webp?v=20260521-optimized", cat: "core" },
  { id: "mais", label: "Mais", image: "/cards/level-1/mais.webp?v=20260521-optimized", cat: "core" },
  { id: "acabou", label: "Acabou", image: "/cards/level-1/acabou.webp?v=20260521-optimized", cat: "core" },
  { id: "ajuda", label: "Ajuda", image: "/cards/level-1/ajuda.webp?v=20260521-optimized", cat: "core" },
  { id: "esperar", label: "Esperar", image: "/cards/level-1/esperar.webp?v=20260521-optimized", cat: "acoes" },
  { id: "agua", label: "Água", image: "/cards/level-1/agua.webp?v=20260521-optimized", cat: "necessidades" },
  { id: "comer", label: "Comer", image: "/cards/level-1/comer.webp?v=20260521-optimized", cat: "necessidades" },
  { id: "banheiro", label: "Banheiro", image: "/cards/level-1/banheiro.webp?v=20260521-optimized", cat: "necessidades" },
  { id: "dor", label: "Dor", image: "/cards/level-1/dor.webp?v=20260521-optimized", cat: "saude" },
  { id: "dormir", label: "Dormir", image: "/cards/level-1/dormir.webp?v=20260521-optimized", cat: "necessidades" },
  { id: "remedio", label: "Remédio", image: "/cards/level-1/remedio.webp?v=20260521-optimized", cat: "saude" },
  { id: "tomar-banho", label: "Tomar banho", image: "/cards/level-1/tomar-banho.webp?v=20260521-optimized", cat: "acoes" },
  { id: "feliz", label: "Feliz", image: "/cards/level-1/feliz.webp?v=20260521-optimized", cat: "emocoes" },
  { id: "triste", label: "Triste", image: "/cards/level-1/triste.webp?v=20260521-optimized", cat: "emocoes" },
  { id: "bravo", label: "Bravo", image: "/cards/level-1/bravo.webp?v=20260521-optimized", cat: "emocoes" },
  { id: "medo", label: "Medo", image: "/cards/level-1/medo.webp?v=20260521-optimized", cat: "emocoes" },
  { id: "cansado", label: "Cansado", image: "/cards/level-1/cansado.webp?v=20260521-optimized", cat: "emocoes" },
  { id: "brincar", label: "Brincar", image: "/cards/level-1/brincar.webp?v=20260521-optimized", cat: "acoes" },
  { id: "parar", label: "Parar", image: "/cards/level-1/parar.webp?v=20260521-optimized", cat: "core" },
  { id: "sair", label: "Sair", image: "/cards/level-1/sair.webp?v=20260521-optimized", cat: "lugares" },
  { id: "passear", label: "Passear", image: "/cards/level-1/passear.webp?v=20260521-optimized", cat: "acoes" },
  { id: "escola", label: "Escola", image: "/cards/level-1/escola.webp?v=20260521-optimized", cat: "lugares" },
];

const LOCAL_IDS = new Set(FALLBACK_CARDS.map((c) => c.id));

const PROFILES = [
  { id: "infantil", label: "Criança" },
  { id: "escolar", label: "Escola" },
  { id: "adulto", label: "Adolescente / Adulto" },
  { id: "idoso", label: "Idoso" },
];

const LEVELS = [
  { id: "emergente", label: "Essencial" },
  { id: "inicial", label: "Necessidades / Social" },
  { id: "frases", label: "Emoções / Rotina" },
  { id: "conversacao", label: "Dia a dia" },
  { id: "acoes", label: "Ações / Ajuda" },
];

export default function ModoPaciente() {
  const [profile, setProfile] = useState("infantil");
  const [level, setLevel] = useState("emergente");
  const [cards, setCards] = useState(FALLBACK_CARDS);
  const [phrase, setPhrase] = useState([]);
  const [focus, setFocus] = useState(0);
  const [lang, setLang] = useState("pt-BR");
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Trava parental por PIN (evita saída acidental da criança)
  const [locked, setLocked] = useState(true);
  const [savedPin, setSavedPin] = useState("1234");
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [crisisCardOpen, setCrisisCardOpen] = useState(false);
  const [diagnostico, setDiagnostico] = useState("tea");
  const [lockMode, setLockMode] = useState("web");
  const [pinned, setPinned] = useState(false);
  const [lockTipOpen, setLockTipOpen] = useState(false);

  // Trava de verdade: no app Android fixa o CAA Neuro na tela (lock task);
  // no navegador faz tela cheia, prende o botão Voltar e mantém a tela acesa.
  async function lockScreen(fromUserGesture = false) {
    setLocked(true);
    const res = await enterScreenLock({ fromUserGesture });
    setLockMode(res.mode);
    setPinned(res.pinned);
  }

  async function unlockScreen() {
    await exitScreenLock();
    setPinned(false);
    setLocked(false);
  }

  useEffect(() => {
    setLockMode(lockSupport());
    lockScreen(false);
    return () => {
      exitScreenLock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { applyAdaptiveTouch, contrastFilter, fontScale, dwellMs } = useAccessibility(diagnostico);

  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);

    const savedDiag = localStorage.getItem("caa-diagnostico");
    if (savedDiag) setDiagnostico(savedDiag);

    const localPrefs = loadUserModePrefsSync();
    if (localPrefs?.patient_pin) setSavedPin(String(localPrefs.patient_pin));
    if (localPrefs?.age_group === "adulto" || localPrefs?.age_group === "adolescente") setProfile("adulto");
    if (localPrefs?.age_group === "idoso") setProfile("idoso");

    fetch("/api/user-prefs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.prefs?.patient_pin) setSavedPin(String(d.prefs.patient_pin));
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  useEffect(() => {
    async function loadCards() {
      setLoading(true);
      const boardKey = `${profile}-${level}`;
      try {
        const res = await fetch(`/api/cards?profile=${profile}&level=${level}`);
        if (res.ok) {
          const data = await res.json();
          const raw = data.cards || [];
          if (raw.length) {
            const normalized = raw.map((c) => {
              const img = c.image || c.image_url || (LOCAL_IDS.has(c.id) ? `/cards/level-1/${c.id}.webp?v=20260521-optimized` : "");
              return { id: c.id, label: c.label, image: img, cat: c.cat || c.category || "core" };
            });
            setCards(normalized);
            saveBoardCache(boardKey, normalized);
            setLoading(false);
            return;
          }
        }
      } catch {}

      const cached = await loadBoardCache(boardKey);
      if (cached?.length) {
        setCards(cached);
      } else {
        setCards(FALLBACK_CARDS);
      }
      setLoading(false);
    }
    loadCards();
  }, [profile, level]);

  const speakBrowser = useCallback(
    (text) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const v = voices.find((item) => item.lang === lang) || voices.find((item) => item.lang.startsWith(lang.split("-")[0]));
      if (v) u.voice = v;
      u.lang = lang;
      u.rate = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    },
    [lang]
  );

  const speak = useCallback(
    async (text, cardId = null) => {
      if (!text?.trim()) return;

      if (cardId && lang === "pt-BR") {
        const customVoice = await loadCardVoice(`${profile}-${level}:${cardId}`);
        if (customVoice) {
          new Audio(customVoice).play().catch(() => speakBrowser(text));
          return;
        }
      }

      const cacheKey = `${lang}:NEUTRAL:0.9:${text.trim().toLowerCase()}`;
      const cachedAudio = await loadTtsAudio(cacheKey);
      if (cachedAudio) {
        new Audio(`data:audio/mp3;base64,${cachedAudio}`).play().catch(() => speakBrowser(text));
        return;
      }

      if (!navigator.onLine) {
        speakBrowser(text);
        return;
      }

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang, profile }),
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
    [lang, profile, level, speakBrowser]
  );

  const selectCard = applyAdaptiveTouch((card) => {
    setPhrase((p) => [...p, card.label]);
    speak(card.label, card.id);
  });

  function verifyPin(e) {
    e.preventDefault();
    if (pinInput.trim() === savedPin) {
      unlockScreen();
      setPinModalOpen(false);
      setPinInput("");
      setPinError("");
    } else {
      setPinError(`PIN incorreto. (Padrão inicial: 1234 — alterável em Perfil)`);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F8F4F0", fontFamily: "system-ui,sans-serif", display: "flex", flexDirection: "column" }}>
      {/* Header seguro */}
      <div style={{ background: "#1B2D5B", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {locked ? (
            <button
              onClick={() => {
                setPinModalOpen(true);
                setPinError("");
                setPinInput("");
              }}
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.28)",
                color: "#E8B4A8",
                padding: "8px 14px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              🔒 Destravar (PIN)
            </button>
          ) : (
            <>
              <a
                href="/app"
                style={{
                  color: "#E8B4A8",
                  textDecoration: "none",
                  fontSize: "13px",
                  fontWeight: "700",
                  background: "rgba(255,255,255,0.12)",
                  padding: "8px 14px",
                  borderRadius: "10px",
                }}
              >
                ← Voltar
              </a>
              <button
                onClick={() => lockScreen(true)}
                style={{
                  background: "#059669",
                  border: "none",
                  color: "white",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                🔒 Travar tela
              </button>
            </>
          )}
          <span style={{ color: "white", fontWeight: "800", fontSize: "16px" }}>Modo Paciente</span>
          {isOffline && (
            <span style={{ background: "#f59e0b", color: "#1B2D5B", padding: "3px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "800" }}>
              ✈️ Offline
            </span>
          )}
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => setCrisisCardOpen(true)}
            style={{
              background: "#dc2626",
              color: "white",
              border: "none",
              padding: "8px 14px",
              borderRadius: "10px",
              fontWeight: "800",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            🆘 Cartão de Crise
          </button>
          <a
            href="/paciente/varredura"
            style={{
              background: "rgba(255,255,255,0.12)",
              color: "white",
              textDecoration: "none",
              padding: "8px 12px",
              borderRadius: "10px",
              fontSize: "12px",
              fontWeight: "700",
            }}
          >
            ♿ Varredura
          </a>
        </div>
      </div>

      {/* Estado da trava do celular */}
      {locked && (
        <div style={{ background: pinned ? "#ecfdf5" : "#fff7ed", borderBottom: `1px solid ${pinned ? "#a7f3d0" : "#fed7aa"}`, padding: "8px 16px", display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", fontSize: "12px", color: "#1B2D5B" }}>
          {pinned ? (
            <strong>🔒 Celular travado no CAA Neuro. Só sai com o PIN do responsável.</strong>
          ) : (
            <>
              <strong>🔒 Prancha travada.</strong>
              <button
                onClick={() => lockScreen(true)}
                style={{ background: "#1B2D5B", color: "white", border: "none", padding: "6px 12px", borderRadius: "8px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}
              >
                ⛶ Tela cheia
              </button>
              <button
                onClick={() => setLockTipOpen((v) => !v)}
                style={{ background: "transparent", color: "#C76B4A", border: "1px solid #E8B4A8", padding: "6px 12px", borderRadius: "8px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}
              >
                Travar o celular inteiro?
              </button>
            </>
          )}
        </div>
      )}
      {locked && !pinned && lockTipOpen && (
        <div style={{ background: "white", borderBottom: "1px solid #fed7aa", padding: "12px 16px", fontSize: "13px", color: "#374151", lineHeight: 1.55 }}>
          {lockMode === "ios-web" ? (
            <p style={{ margin: 0 }}>
              <strong>iPhone / iPad:</strong> Ajustes → Acessibilidade → <strong>Acesso Guiado</strong> → ative e defina um código. Abra o CAA Neuro e
              toque 3 vezes no botão lateral (ou de início) para travar. A criança não consegue sair do app.
            </p>
          ) : (
            <p style={{ margin: 0 }}>
              <strong>Melhor opção:</strong> instale o app <strong>CAA Neuro</strong> do Google Play — o Modo Paciente trava o celular sozinho.
              <br />
              <strong>No navegador do Android:</strong> Configurações → Segurança → <strong>Fixar app</strong> (ative e ligue “Pedir PIN para liberar”).
              Depois abra os apps recentes, toque no ícone do CAA Neuro e escolha <strong>Fixar</strong>.
            </p>
          )}
        </div>
      )}

      {/* Controles do responsável (visíveis só quando destravado) */}
      {!locked && (
        <div style={{ background: "#FFF5F2", borderBottom: "1px solid #E8B4A8", padding: "12px 16px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: "800", color: "#1B2D5B" }}>Configurar prancha:</span>
          <select value={profile} onChange={(e) => setProfile(e.target.value)} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px", background: "white" }}>
            {PROFILES.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px", background: "white" }}>
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
          <select value={lang} onChange={(e) => setLang(e.target.value)} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px", background: "white" }}>
            <option value="pt-BR">🇧🇷 Português (BR)</option>
            <option value="en-US">🇺🇸 Inglês</option>
            <option value="es-ES">🇪🇸 Espanhol</option>
          </select>
        </div>
      )}

      {/* Barra de frase */}
      <div style={{ background: "white", padding: "14px 16px", borderBottom: "2px solid #e5e7eb" }}>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", minHeight: "44px" }}>
          {phrase.length === 0 ? (
            <span style={{ color: "#9ca3af", fontSize: "16px" }}>Toque nos cartões abaixo para falar</span>
          ) : (
            phrase.map((w, i) => (
              <span key={i} style={{ background: "#C76B4A", color: "white", padding: "8px 16px", borderRadius: "999px", fontSize: "18px", fontWeight: "800" }}>
                {w}
              </span>
            ))
          )}
        </div>
        <div style={{ display: "flex", gap: "10px", marginTop: "10px", flexWrap: "wrap" }}>
          <button
            onClick={() => speak(phrase.join(" "))}
            style={{ background: "#C76B4A", color: "white", border: "none", padding: "12px 26px", borderRadius: "12px", fontSize: "16px", fontWeight: "800", cursor: "pointer", minHeight: "48px" }}
          >
            🔊 Falar frase
          </button>
          <button
            onClick={() => setPhrase((p) => p.slice(0, -1))}
            style={{ background: "#f3f4f6", color: "#374151", border: "none", padding: "12px 20px", borderRadius: "12px", fontSize: "15px", fontWeight: "700", cursor: "pointer", minHeight: "48px" }}
          >
            ← Apagar
          </button>
          <button
            onClick={() => setPhrase([])}
            style={{ background: "#fee2e2", color: "#dc2626", border: "none", padding: "12px 20px", borderRadius: "12px", fontSize: "15px", fontWeight: "700", cursor: "pointer", minHeight: "48px" }}
          >
            🗑 Limpar
          </button>
        </div>
      </div>

      {/* Grade de Cards */}
      <div style={{ flex: 1, padding: "16px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "14px", alignContent: "start" }}>
        {loading && <p style={{ color: "#6b7280", gridColumn: "1/-1", textAlign: "center", padding: "32px" }}>Carregando prancha...</p>}
        {!loading &&
          cards.map((card, i) => {
            const fz = getFitzgeraldStyle(card.cat);
            return (
              <DwellButton
                key={card.id || i}
                dwellMs={dwellMs}
                ariaLabel={card.label}
                onActivate={() => {
                  setFocus(i);
                  selectCard(card);
                }}
                style={{
                  background: fz.bg,
                  border: i === focus ? `3px solid ${fz.border}` : `2px solid ${fz.border}88`,
                  borderTop: `6px solid ${fz.border}`,
                  borderRadius: "18px",
                  padding: "16px 10px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "10px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  minHeight: "148px",
                }}
              >
                <div style={{ width: "86px", height: "86px", borderRadius: "14px", overflow: "hidden", background: "white", display: "flex", alignItems: "center", justifyContent: "center", filter: contrastFilter }}>
                  {card.image ? (
                    <img src={card.image} alt={card.label} style={{ width: "100%", height: "100%", objectFit: "contain" }} onError={(e) => { e.target.style.display = "none"; }} />
                  ) : (
                    <span style={{ fontSize: "34px" }}>🗣️</span>
                  )}
                </div>
                <span style={{ fontSize: `${Math.round(16 * fontScale)}px`, fontWeight: "900", color: "#1B2D5B", textAlign: "center", lineHeight: "1.25", textTransform: "uppercase" }}>
                  {card.label}
                </span>
              </DwellButton>
            );
          })}
      </div>

      {/* Modal PIN */}
      {pinModalOpen && (
        <div onClick={() => setPinModalOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <form onSubmit={verifyPin} onClick={(e) => e.stopPropagation()} style={{ background: "white", borderRadius: "20px", padding: "28px", maxWidth: "360px", width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: "36px", marginBottom: "8px" }}>🔒</div>
            <h2 style={{ margin: "0 0 6px", color: "#1B2D5B", fontSize: "20px", fontWeight: "800" }}>Área do Responsável</h2>
            <p style={{ margin: "0 0 18px", color: "#6b7280", fontSize: "13px" }}>
              Digite o PIN de 4 dígitos para destravar e editar (padrão inicial: <strong>1234</strong>).
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              style={{ width: "100%", padding: "14px", fontSize: "24px", textAlign: "center", letterSpacing: "8px", borderRadius: "12px", border: "2px solid #e5e7eb", marginBottom: "12px", boxSizing: "border-box" }}
            />
            {pinError && <p style={{ color: "#dc2626", fontSize: "12px", margin: "0 0 12px" }}>{pinError}</p>}
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" onClick={() => setPinModalOpen(false)} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb", background: "white", fontWeight: "700", cursor: "pointer" }}>
                Cancelar
              </button>
              <button type="submit" style={{ flex: 2, padding: "12px", borderRadius: "10px", border: "none", background: "#1B2D5B", color: "white", fontWeight: "800", cursor: "pointer" }}>
                Destravar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cartão de Crise Não Verbal (Emergency Chat 1-toque) */}
      {crisisCardOpen && (
        <div onClick={() => setCrisisCardOpen(false)} style={{ position: "fixed", inset: 0, background: "#1B2D5B", zIndex: 1100, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "24px", color: "white", textAlign: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: "520px", width: "100%", background: "rgba(255,255,255,0.08)", border: "2px solid #E8B4A8", borderRadius: "24px", padding: "28px" }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🆘</div>
            <h2 style={{ fontSize: "26px", fontWeight: "900", margin: "0 0 14px", color: "#fde68a" }}>
              Estou em sobrecarga sensorial e não consigo falar agora.
            </h2>
            <p style={{ fontSize: "17px", lineHeight: 1.6, margin: "0 0 20px", color: "rgba(255,255,255,0.92)" }}>
              Por favor, fale baixo e devagar, diminua barulhos ou luzes fortes, não me toque sem avisar e me dê alguns minutos em um lugar calmo.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <button
                onClick={() => speak("Estou em sobrecarga sensorial e não consigo falar agora. Por favor, fale devagar e me ajude a ir para um lugar calmo.")}
                style={{ background: "#C76B4A", color: "white", border: "none", padding: "16px", borderRadius: "14px", fontSize: "17px", fontWeight: "800", cursor: "pointer" }}
              >
                🔊 Falar esta mensagem em voz alta
              </button>
              <button
                onClick={() => setCrisisCardOpen(false)}
                style={{ background: "rgba(255,255,255,0.14)", color: "white", border: "none", padding: "14px", borderRadius: "14px", fontSize: "15px", fontWeight: "700", cursor: "pointer" }}
              >
                Fechar cartão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
