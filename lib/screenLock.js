/**
 * Trava de tela do Modo Paciente.
 *
 * - App Android (Google Play): usa o plugin nativo KioskMode, que chama
 *   startLockTask() — o Android "fixa" o CAA Neuro na tela. Botão Início,
 *   Recentes e notificações ficam bloqueados até o responsável digitar o PIN.
 * - Navegador / PWA: o sistema não deixa um site travar o aparelho. Fazemos o
 *   máximo possível (tela cheia, botão Voltar preso na prancha, tela acesa) e
 *   mostramos como ligar a fixação de tela do próprio celular.
 */

let backTrapHandler = null;
let wakeLock = null;

function nativeKiosk() {
  if (typeof window === "undefined") return null;
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== "android") return null;
  return cap.Plugins?.KioskMode || null;
}

export function lockSupport() {
  if (typeof window === "undefined") return "web";
  if (nativeKiosk()) return "android-app";
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios-web";
  if (/Android/i.test(ua)) return "android-web";
  return "web";
}

async function requestFullscreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      await el.requestFullscreen({ navigationUI: "hide" });
    }
  } catch {}
}

async function exitFullscreen() {
  try {
    if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
  } catch {}
}

async function keepScreenOn() {
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener?.("release", () => {
        wakeLock = null;
      });
    }
  } catch {}
}

function trapBackButton() {
  if (backTrapHandler) return;
  history.pushState({ caaLock: true }, "", location.href);
  backTrapHandler = () => history.pushState({ caaLock: true }, "", location.href);
  window.addEventListener("popstate", backTrapHandler);
}

function releaseBackButton() {
  if (!backTrapHandler) return;
  window.removeEventListener("popstate", backTrapHandler);
  backTrapHandler = null;
}

/** Liga a trava. Retorna { mode: "android-app" | "web", pinned: boolean }. */
export async function enterScreenLock({ fromUserGesture = false } = {}) {
  if (typeof window === "undefined") return { mode: "web", pinned: false };
  window.__caaScreenLocked = true;
  const kiosk = nativeKiosk();
  trapBackButton();
  keepScreenOn();
  if (kiosk) {
    try {
      await kiosk.start();
      // Alguns Android pedem confirmação ("Fixar app?"): conferimos o estado real.
      for (let i = 0; i < 6; i++) {
        const st = await kiosk.status().catch(() => null);
        if (st?.pinned) return { mode: "android-app", pinned: true };
        await new Promise((r) => setTimeout(r, 500));
      }
      return { mode: "android-app", pinned: false };
    } catch {
      return { mode: "android-app", pinned: false };
    }
  }
  if (fromUserGesture) await requestFullscreen();
  return { mode: "web", pinned: false };
}

/** Desliga a trava (só depois do PIN correto). */
export async function exitScreenLock() {
  if (typeof window === "undefined") return;
  window.__caaScreenLocked = false;
  releaseBackButton();
  try {
    await wakeLock?.release?.();
  } catch {}
  wakeLock = null;
  const kiosk = nativeKiosk();
  if (kiosk) {
    try {
      await kiosk.stop();
    } catch {}
  }
  await exitFullscreen();
}

/** true se o app Android está realmente fixado na tela agora. */
export async function isScreenPinned() {
  const kiosk = nativeKiosk();
  if (!kiosk) return false;
  try {
    const res = await kiosk.status();
    return Boolean(res?.pinned);
  } catch {
    return false;
  }
}
