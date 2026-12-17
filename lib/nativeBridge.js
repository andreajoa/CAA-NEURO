/**
 * Native Bridge — Capacitor iOS & Android
 * Funciona de forma 100% segura na web (no-op) e ativa recursos nativos reais
 * quando empacotado no app Apple iOS / Android (Haptics, StatusBar, Back Button).
 */

export function isNativeApp() {
  if (typeof window === "undefined") return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function getNativePlatform() {
  if (typeof window === "undefined") return "web";
  return window.Capacitor?.getPlatform?.() || "web";
}

export async function hapticTap() {
  try {
    if (isNativeApp() && window.Capacitor?.Plugins?.Haptics) {
      await window.Capacitor.Plugins.Haptics.impact({ style: "LIGHT" });
    } else if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(15);
    }
  } catch {}
}

export async function hapticSuccess() {
  try {
    if (isNativeApp() && window.Capacitor?.Plugins?.Haptics) {
      await window.Capacitor.Plugins.Haptics.notification({ type: "SUCCESS" });
    } else if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([20, 40, 20]);
    }
  } catch {}
}

export function initNativeShell() {
  if (!isNativeApp()) return;
  try {
    const plugins = window.Capacitor?.Plugins;
    if (plugins?.StatusBar) {
      plugins.StatusBar.setStyle?.({ style: "DARK" }).catch?.(() => {});
      plugins.StatusBar.setBackgroundColor?.({ color: "#1B2D5B" }).catch?.(() => {});
    }
    if (plugins?.SplashScreen) {
      plugins.SplashScreen.hide?.().catch?.(() => {});
    }
    if (plugins?.App?.addListener) {
      plugins.App.addListener("backButton", ({ canGoBack }) => {
        // Modo Paciente travado: o botão Voltar não tira a criança da prancha.
        if (window.__caaScreenLocked) return;
        if (canGoBack) {
          window.history.back();
        } else {
          plugins.App.exitApp?.();
        }
      });
    }
  } catch {}
}
