"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import HappyDino from "./HappyDino";

const DISMISS_KEY = "caa_pwa_dismissed_until";

export default function PWABanner() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [os, setOs] = useState("desktop");
  const [installed, setInstalled] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [pillVisible, setPillVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true ||
      Boolean(window.Capacitor?.isNativePlatform?.());

    if (isStandalone) {
      setInstalled(true);
      return;
    }

    const ua = navigator.userAgent || "";
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    setOs(isIos ? "ios" : isAndroid ? "android" : "desktop");

    const dismissedUntil = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (Date.now() > dismissedUntil) {
      setPillVisible(true);
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setPillVisible(true);
    };

    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowModal(false);
      setPillVisible(false);
      setCelebrating(true);
      setTimeout(() => setCelebrating(false), 5500);
    };

    const handleTriggerInstall = () => {
      setShowModal(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    window.addEventListener("caa-install-pwa", handleTriggerInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("caa-install-pwa", handleTriggerInstall);
    };
  }, []);

  async function handleOneClickInstall() {
    if (deferredPrompt) {
      setInstalling(true);
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === "accepted") {
          setInstalled(true);
          setShowModal(false);
          setPillVisible(false);
          setCelebrating(true);
          setTimeout(() => setCelebrating(false), 5500);
        }
        setDeferredPrompt(null);
      } catch {}
      setInstalling(false);
      return;
    }
    setShowModal(true);
  }

  function dismissFor14Days() {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + 14 * 24 * 60 * 60 * 1000));
    setShowModal(false);
    setPillVisible(false);
  }

  // Keep opening, auth, emergency and public reading screens unobstructed (they have inline install triggers!)
  const publicOrAuthPaths = [
    "/",
    "/sign-in",
    "/sign-up",
    "/emergencia",
    "/recursos",
    "/beneficios",
    "/para-quem",
    "/como-funciona",
    "/autismo-caa",
    "/tdah",
    "/para-familias",
    "/clinicas-e-escolas",
    "/duvidas",
    "/depoimentos",
    "/profissionais",
    "/seguranca",
    "/suporte",
    "/termos",
    "/privacidade",
    "/planos",
    "/prancha",
  ];
  const hideFloatingPill = publicOrAuthPaths.some((p) =>
    p === "/" ? pathname === "/" : pathname === p || pathname?.startsWith(`${p}/`)
  );

  return (
    <>
      {/* Celebração com dinossauro feliz assim que o app é baixado/instalado */}
      {celebrating && (
        <div
          onClick={() => setCelebrating(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1300,
            background: "rgba(27,45,91,0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#FFF9F4",
              borderRadius: "28px",
              padding: "32px 26px",
              maxWidth: "380px",
              width: "100%",
              textAlign: "center",
              boxShadow: "0 24px 64px rgba(0,0,0,0.32)",
            }}
          >
            <HappyDino size={140} celebrating />
            <h2 style={{ margin: "12px 0 6px", fontSize: "22px", fontWeight: "900", color: "#1B2D5B" }}>
              Oba! App instalado! 🎉
            </h2>
            <p style={{ margin: "0 0 20px", fontSize: "14px", color: "#4b5563", lineHeight: 1.5 }}>
              O <strong>CAA Neuro</strong> já está na tela inicial do seu aparelho, pronto para usar em tela cheia e offline.
            </p>
            <button
              onClick={() => setCelebrating(false)}
              style={{
                background: "#0D9488",
                color: "white",
                border: "none",
                borderRadius: "14px",
                padding: "13px 28px",
                fontWeight: "800",
                fontSize: "15px",
                cursor: "pointer",
              }}
            >
              Continuar →
            </button>
          </div>
        </div>
      )}

      {/* Pílula flutuante nas telas internas com dinossauro animado */}
      {!installed && !hideFloatingPill && pillVisible && !showModal && (
        <div
          className="no-print"
          style={{
            position: "fixed",
            bottom: "max(82px, calc(74px + env(safe-area-inset-bottom, 0px)))",
            left: "12px",
            maxWidth: "calc(100vw - 24px)",
            zIndex: 250,
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "#1B2D5B",
            color: "white",
            padding: "6px 10px 6px 10px",
            borderRadius: "999px",
            boxShadow: "0 8px 24px rgba(27,45,91,0.32)",
            border: "1px solid rgba(232,180,168,0.45)",
          }}
        >
          <button
            onClick={handleOneClickInstall}
            disabled={installing}
            style={{
              background: "none",
              border: "none",
              color: "white",
              fontWeight: "800",
              fontSize: "13px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: 0,
            }}
          >
            <HappyDino size={30} />
            <span>{installing ? "Instalando..." : deferredPrompt ? "Baixar app (1 clique)" : "Baixar no celular"}</span>
          </button>
          <button
            onClick={dismissFor14Days}
            aria-label="Fechar aviso de instalação"
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "none",
              color: "rgba(255,255,255,0.8)",
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Modal de instalação com Dinossauro Feliz em animação */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1200,
            background: "rgba(15,23,42,0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#FFF9F4",
              borderRadius: "28px",
              padding: "24px 20px",
              width: "100%",
              maxWidth: "430px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 24px 64px rgba(0,0,0,0.3)",
              textAlign: "center",
            }}
          >
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowModal(false)}
                aria-label="Fechar"
                style={{ background: "#e5e7eb", border: "none", width: "32px", height: "32px", borderRadius: "50%", cursor: "pointer", fontSize: "16px", color: "#374151" }}
              >
                ×
              </button>
            </div>

            <HappyDino size={126} celebrating />

            <h2 style={{ margin: "6px 0 4px", fontSize: "21px", fontWeight: "900", color: "#1B2D5B" }}>
              Baixar o app CAA Neuro
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: "13.5px", color: "#4b5563", lineHeight: 1.45 }}>
              Instale grátis na tela inicial — funciona como aplicativo em tela cheia e sem internet!
            </p>

            {deferredPrompt ? (
              <button
                onClick={handleOneClickInstall}
                disabled={installing}
                style={{
                  width: "100%",
                  background: "#0D9488",
                  color: "white",
                  border: "none",
                  borderRadius: "14px",
                  padding: "15px",
                  fontWeight: "900",
                  fontSize: "16px",
                  cursor: "pointer",
                  marginBottom: "12px",
                  boxShadow: "0 10px 24px rgba(13,148,136,0.28)",
                }}
              >
                {installing ? "Instalando..." : "🦕 Instalar agora com 1 clique"}
              </button>
            ) : os === "ios" ? (
              <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
                <div style={{ background: "white", border: "1.5px solid #E8B4A8", borderRadius: "14px", padding: "12px 14px", fontSize: "13.5px", color: "#1B2D5B", lineHeight: 1.45 }}>
                  <strong>1.</strong> No Safari, toque no botão <strong>Compartilhar (□↑)</strong> na parte de baixo.
                </div>
                <div style={{ background: "white", border: "1.5px solid #E8B4A8", borderRadius: "14px", padding: "12px 14px", fontSize: "13.5px", color: "#1B2D5B", lineHeight: 1.45 }}>
                  <strong>2.</strong> Toque em <strong>&ldquo;Adicionar à Tela de Início&rdquo;</strong> e depois em <strong>Adicionar</strong>.
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
                <div style={{ background: "white", border: "1.5px solid #99f6e4", borderRadius: "14px", padding: "12px 14px", fontSize: "13.5px", color: "#1B2D5B", lineHeight: 1.45 }}>
                  <strong>1.</strong> Toque no menu do navegador (<strong>⋮</strong> no canto superior direito).
                </div>
                <div style={{ background: "white", border: "1.5px solid #99f6e4", borderRadius: "14px", padding: "12px 14px", fontSize: "13.5px", color: "#1B2D5B", lineHeight: 1.45 }}>
                  <strong>2.</strong> Escolha <strong>&ldquo;Instalar aplicativo&rdquo;</strong> ou <strong>&ldquo;Adicionar à tela inicial&rdquo;</strong>.
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setShowModal(false)}
                style={{ flex: 2, background: "#C76B4A", color: "white", border: "none", borderRadius: "12px", padding: "13px", fontWeight: "800", fontSize: "14px", cursor: "pointer" }}
              >
                Entendi!
              </button>
              <button
                onClick={dismissFor14Days}
                style={{ flex: 1, background: "#e5e7eb", color: "#4b5563", border: "none", borderRadius: "12px", padding: "13px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}
              >
                Depois
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
