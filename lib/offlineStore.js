"use client";

const DB_NAME = "caa_neuro_offline_v2";
const DB_VERSION = 1;
const STORE_KV = "kv";

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB indisponível"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, "readonly");
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`idb_fb_${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

async function idbSet(key, value) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, "readwrite");
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    try {
      localStorage.setItem(`idb_fb_${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
}

async function idbDelete(key) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, "readwrite");
      tx.objectStore(STORE_KV).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.removeItem(`idb_fb_${key}`);
    } catch {}
  }
}

export async function saveBoardCache(boardKey, cards) {
  return idbSet(`board:${boardKey}`, { cards, updatedAt: Date.now() });
}

export async function loadBoardCache(boardKey) {
  const entry = await idbGet(`board:${boardKey}`);
  return entry?.cards || null;
}

export async function saveTtsAudio(cacheKey, base64Audio) {
  if (!base64Audio || base64Audio.length > 450000) return false;
  return idbSet(`tts:${cacheKey}`, { audio: base64Audio, updatedAt: Date.now() });
}

export async function loadTtsAudio(cacheKey) {
  const entry = await idbGet(`tts:${cacheKey}`);
  return entry?.audio || null;
}

export async function saveCardVoice(cardKey, dataUrl) {
  return idbSet(`voice:${cardKey}`, { dataUrl, updatedAt: Date.now() });
}

export async function loadCardVoice(cardKey) {
  const entry = await idbGet(`voice:${cardKey}`);
  return entry?.dataUrl || null;
}

export async function deleteCardVoice(cardKey) {
  return idbDelete(`voice:${cardKey}`);
}

export async function saveUserModePrefs(prefs) {
  try {
    localStorage.setItem("caa_user_mode_prefs", JSON.stringify(prefs));
  } catch {}
  return idbSet("user_mode_prefs", prefs);
}

export function loadUserModePrefsSync() {
  if (typeof window === "undefined") {
    return { app_mode: "familia", age_group: "crianca", neuro_focus: "tea", patient_pin: "1234", onboarding_done: 0 };
  }
  try {
    const raw = localStorage.getItem("caa_user_mode_prefs");
    if (raw) return JSON.parse(raw);
  } catch {}
  return { app_mode: "familia", age_group: "crianca", neuro_focus: "tea", patient_pin: "1234", onboarding_done: 0 };
}
