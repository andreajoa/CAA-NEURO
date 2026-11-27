/**
 * Motor unificado de Lembretes Suaves (Web/PWA Notifications + Capacitor LocalNotifications no Android/iOS)
 * Nunca usa tom de cobrança — sempre acolhedor para cérebros TDAH e TEA.
 */

const REMINDERS_KEY = "caa_gentle_reminders_v1";

export function isNativeRemindersAvailable() {
  return typeof window !== "undefined" && Boolean(window.Capacitor?.Plugins?.LocalNotifications);
}

export function isWebNotificationSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

export function loadSavedReminders() {
  if (typeof window === "undefined") return [];
  try {
    const list = JSON.parse(localStorage.getItem(REMINDERS_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveReminders(list) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(list));
  } catch {}
}

export async function requestReminderPermission() {
  try {
    if (isNativeRemindersAvailable()) {
      const res = await window.Capacitor.Plugins.LocalNotifications.requestPermissions();
      return res?.display === "granted";
    }
    if (isWebNotificationSupported()) {
      if (Notification.permission === "granted") return true;
      const perm = await Notification.requestPermission();
      return perm === "granted";
    }
  } catch {}
  return false;
}

export async function scheduleGentleReminder({ id, title, body, timeHHMM }) {
  const granted = await requestReminderPermission();
  const [hh, mm] = String(timeHHMM || "08:00").split(":").map((n) => Number(n) || 0);
  const numericId = Math.abs(
    String(id || Date.now())
      .split("")
      .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  ) % 1000000;

  const entry = {
    id: String(id || numericId),
    numericId,
    title: title || "🦕 Lembrete suave — CAA Neuro",
    body: body || "Hora calma de dar o próximo passo. Sem pressa!",
    timeHHMM: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
    active: true,
    createdAt: new Date().toISOString(),
  };

  const existing = loadSavedReminders().filter((r) => r.id !== entry.id);
  saveReminders([entry, ...existing]);

  if (granted && isNativeRemindersAvailable()) {
    try {
      await window.Capacitor.Plugins.LocalNotifications.schedule({
        notifications: [
          {
            id: numericId,
            title: entry.title,
            body: entry.body,
            schedule: { on: { hour: hh, minute: mm }, repeats: true },
          },
        ],
      });
    } catch {}
  } else if (granted && isWebNotificationSupported()) {
    // Dispara confirmação suave imediata no PWA para o usuário saber que ativou
    try {
      new Notification("🔔 Lembrete ativado no CAA Neuro", {
        body: `${entry.title} às ${entry.timeHHMM}.`,
        icon: "/icon-192-v2.png",
      });
    } catch {}
  }

  return { ok: true, granted, entry };
}

export async function removeGentleReminder(id) {
  const existing = loadSavedReminders();
  const target = existing.find((r) => r.id === String(id));
  saveReminders(existing.filter((r) => r.id !== String(id)));

  if (target?.numericId && isNativeRemindersAvailable()) {
    try {
      await window.Capacitor.Plugins.LocalNotifications.cancel({
        notifications: [{ id: target.numericId }],
      });
    } catch {}
  }
}

/**
 * Verificador leve em primeiro plano para PWA aberto (dispara no horário exato se o app estiver aberto).
 */
export function startPwaReminderWatcher() {
  if (typeof window === "undefined" || !isWebNotificationSupported()) return () => {};
  const firedToday = new Set();

  const tick = () => {
    if (Notification.permission !== "granted") return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const dayKey = now.toISOString().slice(0, 10);

    for (const r of loadSavedReminders()) {
      const k = `${r.id}:${dayKey}:${hhmm}`;
      if (r.active && r.timeHHMM === hhmm && !firedToday.has(k)) {
        firedToday.add(k);
        try {
          new Notification(r.title, { body: r.body, icon: "/icon-192-v2.png" });
        } catch {}
      }
    }
  };

  const iv = setInterval(tick, 30000);
  return () => clearInterval(iv);
}
