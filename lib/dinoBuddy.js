/**
 * Dino RPG Engine — Companheiro Evolutivo & Santuário Zero-Culpa (CAA Neuro)
 * Auditado com base nos líderes Finch (US$ 30M ARR), Focus Friend (#1 App Store) e Joon:
 * - Adoção afetiva rápida (chocar o ovo + escolher traço + nome em < 20s, 100% pulável)
 * - Barra de Energia Diária (0 → 30⚡) que libera a Expedição Grátis do Dia
 * - Check-in emocional gentil (adapta diálogo e acolhe dias difíceis sem culpa)
 * - 4 Atributos RPG (Voz, Foco, Ritmo, Calma) + Relíquias + Quarto decorável + Acessórios
 * - Sincronização automática na nuvem (D1) com merge monotônico (offline-first, nunca perde dados)
 */

const STORAGE_KEY = "caa_dino_buddy_v2";
export const DAILY_ENERGY_GOAL = 30;

export const DINO_TRAITS = [
  { id: "curiosidade", icon: "🔍", label: "Curiosidade", desc: "Adora descobrir coisas novas com calma" },
  { id: "calma", icon: "🌿", label: "Serenidade", desc: "Respeita pausas e dias de pouca bateria" },
  { id: "coragem", icon: "🦁", label: "Coragem Gentil", desc: "Dá um micro-passo mesmo quando trava" },
  { id: "criatividade", icon: "🎨", label: "Criatividade", desc: "Enxerga caminhos coloridos para tudo" },
];

export const CHECKIN_MOODS = [
  { id: "bem", icon: "☀️", label: "Estou bem", bonusLeaves: 4, bonusEnergy: 8, reply: "Que notícia boa! Vamos aproveitar essa energia com leveza — sem exagerar!" },
  { id: "ok", icon: "🌤️", label: "Mais ou menos", bonusLeaves: 5, bonusEnergy: 10, reply: "Tudo bem ir no passo devagar hoje. Só de aparecer aqui você já ganhou energia!" },
  { id: "cansado", icon: "🪫", label: "Pouca bateria", bonusLeaves: 6, bonusEnergy: 12, reply: "Hoje é dia de modo economia de bateria. Escolher o mínimo essencial já é vitória!" },
  { id: "dificil", icon: "🌧️", label: "Dia difícil", bonusLeaves: 8, bonusEnergy: 15, reply: "Sinto muito que hoje esteja pesado. Eu cuido de você aqui — ganhe folhinhas só por respirar." },
];

export const DINO_ACCESSORIES = [
  { id: "none", icon: "🦕", label: "Natural", cost: 0, desc: "Estilo original e livre" },
  { id: "oculos", icon: "🕶️", label: "Óculos do Foco", cost: 20, desc: "Ajuda a filtrar distrações visuais" },
  { id: "fone", icon: "🎧", label: "Fone Calmo", cost: 45, desc: "Abafador suave para lugares barulhentos" },
  { id: "mochila", icon: "🎒", label: "Mochila Missões", cost: 80, desc: "Pronta para novas expedições na ilha" },
  { id: "cachecol", icon: "🧣", label: "Cachecol Sensorial", cost: 130, desc: "Macio, quentinho e reconfortante" },
  { id: "capa", icon: "🦸", label: "Capa de Explorador", cost: 170, desc: "Para quem respeita o próprio ritmo" },
  { id: "coroa", icon: "👑", label: "Coroa Serena", cost: 220, desc: "Símbolo de constância sem culpa" },
];

export const DINO_ROOM_ITEMS = [
  { id: "tapete", icon: "🧶", label: "Tapete Sensorial", cost: 15, slot: "floor", desc: "Chão macio para relaxar" },
  { id: "planta", icon: "🪴", label: "Samambaia Viva", cost: 25, slot: "left", desc: "Traz natureza para o cantinho" },
  { id: "luminaria", icon: "🌟", label: "Luminária Estrela", cost: 35, slot: "top", desc: "Luz baixa e acolhedora" },
  { id: "nuvem", icon: "☁️", label: "Almofada Nuvem", cost: 50, slot: "right", desc: "Perfeita para pausas calmas" },
  { id: "livros", icon: "📚", label: "Estante Calma", cost: 75, slot: "back-left", desc: "Histórias e pranchas favoritas" },
  { id: "rede", icon: "🪁", label: "Móbile do Vento", cost: 100, slot: "back-right", desc: "Movimento lento que acalma a mente" },
];

export const DINO_SNACKS = [
  { id: "agua", icon: "💧", label: "Água Fresca", cost: 4, stat: "ritmo", xp: 5, energy: 6, msg: "Aaah, água geladinha! Que tal você beber um gole também?" },
  { id: "morango", icon: "🍓", label: "Morango Doce", cost: 5, stat: "calma", xp: 6, energy: 8, msg: "Hmm! Morango fresquinho! Energia calma renovada!" },
  { id: "folha", icon: "🥬", label: "Folha Crocante", cost: 8, stat: "foco", xp: 10, energy: 10, msg: "Croc croc! Meu foco ficou super nítido agora!" },
];

export const DINO_STAGES = [
  { level: 1, min: 0, name: "Dino Bebê", badge: "Nível 1", aura: "#10b981", msg: "Oi! Vamos no seu ritmo — até 2 minutinhos já contam muito!" },
  { level: 2, min: 45, name: "Dino Curioso", badge: "Nível 2", aura: "#0ea5e9", msg: "Adorei ver você cuidando do seu dia com leveza!" },
  { level: 3, min: 110, name: "Dino Explorador", badge: "Nível 3", aura: "#f59e0b", msg: "Cada micro-passo constrói um caminho enorme. Zero pressa!" },
  { level: 4, min: 210, name: "Dino Guardião", badge: "Nível 4", aura: "#14b8a6", msg: "Você respeita sua energia e celebra cada conquista. Orgulho!" },
  { level: 5, min: 350, name: "Dino Mestre Zen", badge: "Nível 5", aura: "#c76b4a", msg: "Olha quanto cuidado você já cultivou no seu próprio tempo!" },
];

export const DAILY_QUESTS = [
  { id: "quest_care", icon: "💚", title: "Cuidar do Dino", desc: "Faça carinho, check-in ou ofereça um lanche hoje.", reward: 10, energy: 8, stat: "calma" },
  { id: "quest_voz", icon: "🧩", title: "Expressar com Voz", desc: "Fale uma frase na Prancha CAA ou conclua uma Atividade.", reward: 15, energy: 10, stat: "voz" },
  { id: "quest_ritmo", icon: "🗓️", title: "1 Passo na Rotina", desc: "Conclua 1 tarefa na Rotina Visual ou use o Assistente IA.", reward: 15, energy: 10, stat: "ritmo" },
  { id: "quest_foco", icon: "🎧", title: "Foco ou Calma", desc: "Faça 1 bloco de Foco, registre Bem-estar ou respire no SOS.", reward: 15, energy: 10, stat: "foco" },
];

export const DINO_EXPEDITIONS = [
  {
    id: "bosque",
    icon: "🌲",
    title: "Bosque dos Sussurros",
    cost: 15,
    stat: "calma",
    relic: { id: "pena", icon: "🪶", name: "Pena do Silêncio" },
    accent: "#0d9488",
    bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
    story: "Seu Dino entrou em uma trilha sombreada onde as folhas balançam devagar. Um passarinho azul pousou perto e ficou olhando curioso.",
    choices: [
      { label: "Sentar quietinho e observar", outcome: "O passarinho cantou uma melodia bem baixinha e deixou uma Pena do Silêncio brilhante como presente!", bonusXp: 14 },
      { label: "Acenar bem devagar com a patinha", outcome: "O passarinho girou feliz no ar e derrubou uma Pena do Silêncio macia bem na frente do Dino!", bonusXp: 14 },
    ],
  },
  {
    id: "lagoa",
    icon: "🌊",
    title: "Lagoa da Respiração",
    cost: 20,
    stat: "calma",
    relic: { id: "concha", icon: "🐚", name: "Concha Serena" },
    accent: "#0284c7",
    bg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
    story: "As ondas da lagoa sobem e descem no ritmo exato de uma respiração profunda. Algo perolado brilha na beira da areia.",
    choices: [
      { label: "Respirar junto com 3 ondas", outcome: "A água ficou calma como um espelho e trouxe uma Concha Serena que guarda o som mansinho do mar!", bonusXp: 18 },
      { label: "Caminhar descalço na areia macia", outcome: "O frescor da água acalmou as patinhas e revelou a Concha Serena escondida sob uma folha!", bonusXp: 18 },
    ],
  },
  {
    id: "caverna",
    icon: "💎",
    title: "Caverna dos Cristais de Foco",
    cost: 25,
    stat: "foco",
    relic: { id: "cristal", icon: "💎", name: "Cristal da Clareza" },
    accent: "#1b2d5b",
    bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
    story: "Dentro da caverna, dezenas de luzes piscavam ao mesmo tempo. No centro, uma pedra azul pulsava num ritmo estável e tranquilo.",
    choices: [
      { label: "Focar apenas na luz azul central", outcome: "O ruído sumiu como mágica! A pedra se abriu e entregou o Cristal da Clareza ao seu Dino!", bonusXp: 22 },
      { label: "Colocar o abafador e seguir passo a passo", outcome: "Um passo de cada vez levou o Dino certinho até o Cristal da Clareza — sem pressa e sem confusão!", bonusXp: 22 },
    ],
  },
  {
    id: "nuvens",
    icon: "☁️",
    title: "Ilha das Nuvens Macias",
    cost: 30,
    stat: "ritmo",
    relic: { id: "nuvem_relic", icon: "☁️", name: "Floco de Nuvem" },
    accent: "#c76b4a",
    bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
    story: "Um balão de ar colorido levou o Dino até uma ilha fofinha acima da névoa, onde pequenas placas mostram caminhos curtos.",
    choices: [
      { label: "Escolher a trilha mais curta primeiro", outcome: "Começar pelo menor passo foi leve e divertido! O vento entregou um Floco de Nuvem quentinho!", bonusXp: 26 },
      { label: "Fazer uma pausa no mirante antes de seguir", outcome: "Descansar também faz parte da jornada! O mirante guardava o Floco de Nuvem só para quem respeita seu tempo!", bonusXp: 26 },
    ],
  },
  {
    id: "vale",
    icon: "🌈",
    title: "Vale das Cores que Falam",
    cost: 35,
    stat: "voz",
    relic: { id: "prisma", icon: "🌈", name: "Prisma da Voz" },
    accent: "#059669",
    bg: "linear-gradient(135deg, #ecfdf5 0%, #fef9c3 100%)",
    story: "No vale, cada pedra colorida emite uma palavra gentil quando tocada. Um pequeno tamanduá parece querer pedir algo, mas está tímido.",
    choices: [
      { label: "Mostrar os cartões de cores para ele apontar", outcome: "Os olhos do tamanduá brilharam! Ele apontou 'Água' e 'Obrigado', e presenteou seu Dino com o Prisma da Voz!", bonusXp: 30 },
      { label: "Dar tempo e esperar sem apressar", outcome: "Com calma e respeito, o tamanduá sorriu e compartilhou o Prisma da Voz com seu Dino!", bonusXp: 30 },
    ],
  },
  {
    id: "estrelas",
    icon: "🌌",
    title: "Observatório das Estrelas",
    cost: 45,
    stat: "foco",
    relic: { id: "estrela", icon: "🌟", name: "Estrela-Guia" },
    accent: "#1e3a8a",
    bg: "linear-gradient(135deg, #f1f5f9 0%, #dbeafe 100%)",
    story: "No alto da colina calma, o céu noturno desenha constelações suaves. Cada estrela representa um dia em que você cuidou de si.",
    choices: [
      { label: "Ligar duas estrelas próximas", outcome: "Um feixe dourado iluminou o observatório e a Estrela-Guia pousou na mochila do seu Dino!", bonusXp: 38 },
      { label: "Apenas admirar o céu em silêncio", outcome: "A paz da noite fez a Estrela-Guia descer suavemente até as patinhas do Dino!", bonusXp: 38 },
    ],
  },
];

const PET_MESSAGES = [
  "💚 Obrigado pelo carinho! Você está indo muito bem.",
  "✨ Respire fundo — feito no seu ritmo é sempre melhor que perfeito.",
  "🦕 Eu nunca fico bravo se você precisar descansar hoje!",
  "🌟 Um micro-passo de cada vez já é uma vitória enorme!",
  "💛 Que bom ter você aqui no nosso Santuário hoje!",
  "🌿 Lembre de beber um pouquinho de água — estou torcendo por você!",
];

const VALID_ACC_IDS = new Set(DINO_ACCESSORIES.map((a) => a.id));
const VALID_ROOM_IDS = new Set(DINO_ROOM_ITEMS.map((i) => i.id));
const VALID_RELIC_IDS = new Set(DINO_EXPEDITIONS.map((e) => e.relic.id));
const VALID_TRAIT_IDS = new Set(DINO_TRAITS.map((t) => t.id));
const VALID_QUEST_IDS = new Set(DAILY_QUESTS.map((q) => q.id));

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function safeInt(val, fallback = 0, min = 0, max = 999999) {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function uniqueStrings(arr, allowedSet = null, maxLen = 400) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    if (typeof item !== "string") continue;
    const clean = item.trim().slice(0, 48);
    if (!clean || seen.has(clean)) continue;
    if (allowedSet && !allowedSet.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= maxLen) break;
  }
  return out;
}

export const DEFAULT_DINO_STATE = {
  hatched: false,
  name: "Dino",
  trait: "curiosidade",
  leaves: 20,
  xp: 20,
  petCount: 0,
  equipped: "none",
  ownedAccessories: ["none"],
  ownedRoomItems: [],
  activeRoomItems: [],
  relics: [],
  expeditionsDone: 0,
  careDays: [],
  stats: { voz: 1, foco: 1, ritmo: 1, calma: 1 },
  dailyQuestDate: "",
  dailyQuestsDone: [],
  dailyEnergy: 0,
  dailyAdventureUsed: false,
  moodCheckinDate: "",
  moodToday: "",
  visitedSteps: [],
  lastRewardText: "",
  updatedAt: 0,
};

export function normalizeDinoState(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const leaves = safeInt(src.leaves, DEFAULT_DINO_STATE.leaves, 0, 999999);
  const xp = typeof src.xp === "number" ? safeInt(src.xp, Math.max(20, leaves), 0, 999999) : Math.max(20, leaves);
  const name = String(src.name || "Dino").replace(/[<>]/g, "").trim().slice(0, 20) || "Dino";
  const trait = VALID_TRAIT_IDS.has(src.trait) ? src.trait : "curiosidade";

  const ownedAccessories = uniqueStrings(["none", ...(Array.isArray(src.ownedAccessories) ? src.ownedAccessories : [])], VALID_ACC_IDS);
  const equipped = VALID_ACC_IDS.has(src.equipped) && ownedAccessories.includes(src.equipped) ? src.equipped : "none";

  const ownedRoomItems = uniqueStrings(src.ownedRoomItems, VALID_ROOM_IDS);
  const activeRoomItems = uniqueStrings(src.activeRoomItems, new Set(ownedRoomItems));
  const relics = uniqueStrings(src.relics, VALID_RELIC_IDS);
  const careDays = uniqueStrings(src.careDays, null, 365).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  const visitedSteps = uniqueStrings(src.visitedSteps, null, 32);

  const statsSrc = src.stats && typeof src.stats === "object" ? src.stats : {};
  const stats = {
    voz: safeInt(statsSrc.voz, 1, 1, 999),
    foco: safeInt(statsSrc.foco, 1, 1, 999),
    ritmo: safeInt(statsSrc.ritmo, 1, 1, 999),
    calma: safeInt(statsSrc.calma, 1, 1, 999),
  };

  const today = todayStr();
  const sameDay = src.dailyQuestDate === today;
  const dailyQuestsDone = sameDay ? uniqueStrings(src.dailyQuestsDone, VALID_QUEST_IDS) : [];
  const dailyEnergy = sameDay ? safeInt(src.dailyEnergy, 0, 0, DAILY_ENERGY_GOAL) : 0;
  const dailyAdventureUsed = sameDay ? Boolean(src.dailyAdventureUsed) : false;

  const sameMoodDay = src.moodCheckinDate === today;
  const moodToday = sameMoodDay ? String(src.moodToday || "").slice(0, 24) : "";

  // Quem já acumulou progresso antes do recurso de chocar ovo já entra com o Dino nascido
  const hatched = Boolean(src.hatched) || xp > 25 || (src.petCount || 0) > 0 || (src.expeditionsDone || 0) > 0;

  return {
    hatched,
    name,
    trait,
    leaves,
    xp,
    petCount: safeInt(src.petCount, 0, 0, 999999),
    equipped,
    ownedAccessories,
    ownedRoomItems,
    activeRoomItems,
    relics,
    expeditionsDone: safeInt(src.expeditionsDone, 0, 0, 999999),
    careDays,
    stats,
    dailyQuestDate: today,
    dailyQuestsDone,
    dailyEnergy,
    dailyAdventureUsed,
    moodCheckinDate: sameMoodDay ? today : "",
    moodToday,
    visitedSteps,
    lastRewardText: String(src.lastRewardText || "").replace(/[<>]/g, "").slice(0, 180),
    updatedAt: safeInt(src.updatedAt, 0, 0, Number.MAX_SAFE_INTEGER),
  };
}

/**
 * Merge monotônico entre estado na nuvem e estado local:
 * - Nunca reduz XP, stats, relíquias, itens desbloqueados nem dias de cuidado
 * - Usa as preferências mais recentes (nome, acessório equipado, decoração ativa) pelo maior updatedAt
 */
export function mergeDinoStates(aRaw, bRaw) {
  const a = normalizeDinoState(aRaw);
  const b = normalizeDinoState(bRaw);
  const newer = b.updatedAt >= a.updatedAt ? b : a;

  const ownedAccessories = uniqueStrings([...a.ownedAccessories, ...b.ownedAccessories], VALID_ACC_IDS);
  const ownedRoomItems = uniqueStrings([...a.ownedRoomItems, ...b.ownedRoomItems], VALID_ROOM_IDS);
  const relics = uniqueStrings([...a.relics, ...b.relics], VALID_RELIC_IDS);
  const careDays = uniqueStrings([...a.careDays, ...b.careDays], null, 365);
  const visitedSteps = uniqueStrings([...a.visitedSteps, ...b.visitedSteps], null, 32);
  const dailyQuestsDone = uniqueStrings([...a.dailyQuestsDone, ...b.dailyQuestsDone], VALID_QUEST_IDS);

  return normalizeDinoState({
    ...newer,
    hatched: a.hatched || b.hatched,
    leaves: newer.leaves,
    xp: Math.max(a.xp, b.xp),
    petCount: Math.max(a.petCount, b.petCount),
    expeditionsDone: Math.max(a.expeditionsDone, b.expeditionsDone),
    ownedAccessories,
    ownedRoomItems,
    activeRoomItems: newer.activeRoomItems.filter((id) => ownedRoomItems.includes(id)),
    relics,
    careDays,
    visitedSteps,
    dailyQuestsDone,
    dailyEnergy: Math.max(a.dailyEnergy, b.dailyEnergy),
    dailyAdventureUsed: a.dailyAdventureUsed || b.dailyAdventureUsed,
    stats: {
      voz: Math.max(a.stats.voz, b.stats.voz),
      foco: Math.max(a.stats.foco, b.stats.foco),
      ritmo: Math.max(a.stats.ritmo, b.stats.ritmo),
      calma: Math.max(a.stats.calma, b.stats.calma),
    },
    updatedAt: Math.max(a.updatedAt, b.updatedAt, Date.now()),
  });
}

let cloudPushTimer = null;

function scheduleCloudPush(state) {
  if (typeof window === "undefined" || typeof fetch === "undefined") return;
  if (typeof navigator !== "undefined" && !navigator.onLine) return;
  if (cloudPushTimer) clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(() => {
    fetch("/api/dino", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    }).catch(() => {});
  }, 1200);
}

export async function syncDinoFromCloud() {
  const local = loadDinoState();
  if (typeof window === "undefined" || typeof fetch === "undefined") {
    return { state: local, synced: false };
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { state: local, synced: false };
  }
  try {
    const res = await fetch("/api/dino");
    if (!res.ok) return { state: local, synced: false };
    const data = await res.json();
    if (data?.state) {
      const merged = mergeDinoStates(data.state, local);
      saveDinoState(merged, { skipCloudPush: true });
      // Se o local tinha novidades, envia o merge atualizado para a nuvem
      if (merged.updatedAt > (data.state.updatedAt || 0)) {
        scheduleCloudPush(merged);
      }
      return { state: merged, synced: true };
    }
    // Primeira vez na nuvem: salva estado local lá
    scheduleCloudPush(local);
    return { state: local, synced: true };
  } catch {
    return { state: local, synced: false };
  }
}

export function loadDinoState() {
  if (typeof window === "undefined") return normalizeDinoState(DEFAULT_DINO_STATE);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = Number(localStorage.getItem("caa_ninho_companion_v1") || 0);
      const startVal = Math.max(20, Number.isFinite(legacy) ? legacy : 20);
      return normalizeDinoState({ ...DEFAULT_DINO_STATE, leaves: startVal, xp: startVal, careDays: [todayStr()] });
    }
    return normalizeDinoState(JSON.parse(raw));
  } catch {
    return normalizeDinoState(DEFAULT_DINO_STATE);
  }
}

export function saveDinoState(next, options = {}) {
  const normalized = normalizeDinoState({ ...next, updatedAt: Date.now() });
  if (typeof window === "undefined") return normalized;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent("caa-dino-updated", { detail: normalized }));
  } catch {}
  if (!options.skipCloudPush) {
    scheduleCloudPush(normalized);
  }
  return normalized;
}

function registerCareDay(cur) {
  const today = todayStr();
  const days = Array.isArray(cur.careDays) ? cur.careDays : [];
  if (days.includes(today)) return days;
  return [...days.slice(-364), today];
}

function addDailyEnergy(cur, gain) {
  return Math.min(DAILY_ENERGY_GOAL, (Number(cur.dailyEnergy) || 0) + Math.max(0, Number(gain) || 0));
}

function applyQuestBonus(state, questId) {
  const quest = DAILY_QUESTS.find((q) => q.id === questId);
  if (!quest) return state;
  const done = Array.isArray(state.dailyQuestsDone) ? state.dailyQuestsDone : [];
  if (done.includes(questId)) return state;
  return {
    ...state,
    leaves: state.leaves + quest.reward,
    xp: state.xp + quest.reward,
    dailyEnergy: addDailyEnergy(state, quest.energy),
    dailyQuestsDone: [...done, questId],
    stats: {
      ...state.stats,
      [quest.stat]: (state.stats[quest.stat] || 1) + 1,
    },
    lastRewardText: `🏆 Missão "${quest.title}" concluída! +${quest.reward} 🌿`,
  };
}

export function hatchDino({ name = "Dino", trait = "curiosidade" } = {}) {
  const cur = loadDinoState();
  const cleanName = String(name || "Dino").replace(/[<>]/g, "").trim().slice(0, 20) || "Dino";
  const cleanTrait = VALID_TRAIT_IDS.has(trait) ? trait : "curiosidade";
  const bonus = cur.hatched ? 0 : 10;
  return saveDinoState({
    ...cur,
    hatched: true,
    name: cleanName,
    trait: cleanTrait,
    leaves: cur.leaves + bonus,
    xp: cur.xp + bonus,
    dailyEnergy: addDailyEnergy(cur, 10),
    careDays: registerCareDay(cur),
    lastRewardText: `🥚✨ ${cleanName} nasceu feliz para caminhar no seu ritmo! (+10 🌿)`,
  });
}

export function submitDinoCheckin(moodId) {
  const cur = loadDinoState();
  const mood = CHECKIN_MOODS.find((m) => m.id === moodId);
  if (!mood) return { ok: false, state: cur, message: "Humor inválido." };
  const today = todayStr();
  if (cur.moodCheckinDate === today) {
    return { ok: true, alreadyDone: true, state: cur, message: mood.reply };
  }
  let next = {
    ...cur,
    hatched: true,
    moodCheckinDate: today,
    moodToday: mood.id,
    leaves: cur.leaves + mood.bonusLeaves,
    xp: cur.xp + mood.bonusLeaves,
    dailyEnergy: addDailyEnergy(cur, mood.bonusEnergy),
    careDays: registerCareDay(cur),
    stats: { ...cur.stats, calma: (cur.stats.calma || 1) + 1 },
    lastRewardText: mood.reply,
  };
  next = applyQuestBonus(next, "quest_care");
  return { ok: true, alreadyDone: false, state: saveDinoState(next), message: mood.reply };
}

export function earnDinoLeaves(amount = 10, reason = "", stat = "calma") {
  const cur = loadDinoState();
  const gain = Math.max(1, safeInt(amount, 5, 1, 200));
  const validStat = ["voz", "foco", "ritmo", "calma"].includes(stat) ? stat : "calma";

  let next = {
    ...cur,
    leaves: (Number(cur.leaves) || 0) + gain,
    xp: (Number(cur.xp) || 0) + gain,
    dailyEnergy: addDailyEnergy(cur, Math.min(12, Math.max(4, Math.round(gain * 0.8)))),
    careDays: registerCareDay(cur),
    stats: {
      ...cur.stats,
      [validStat]: (cur.stats[validStat] || 1) + 1,
    },
    lastRewardText: reason || `+${gain} folhinhas ganhas!`,
  };

  if (validStat === "voz") next = applyQuestBonus(next, "quest_voz");
  if (validStat === "ritmo") next = applyQuestBonus(next, "quest_ritmo");
  if (validStat === "foco") next = applyQuestBonus(next, "quest_foco");
  if (validStat === "calma" && reason && !reason.toLowerCase().includes("carinho")) {
    next = applyQuestBonus(next, "quest_foco");
  }

  return saveDinoState(next);
}

export function markStarterStep(stepId) {
  const cur = loadDinoState();
  if (cur.visitedSteps.includes(stepId)) return cur;
  const next = {
    ...cur,
    leaves: cur.leaves + 10,
    xp: cur.xp + 10,
    dailyEnergy: addDailyEnergy(cur, 8),
    careDays: registerCareDay(cur),
    visitedSteps: [...cur.visitedSteps, stepId],
    lastRewardText: "+10 folhinhas por explorar o app!",
  };
  return saveDinoState(next);
}

export function renameDino(newName) {
  const cur = loadDinoState();
  const clean = String(newName || "").replace(/[<>]/g, "").trim().slice(0, 20) || "Dino";
  return saveDinoState({ ...cur, hatched: true, name: clean, lastRewardText: `💚 Agora eu me chamo ${clean}!` });
}

export function petDino() {
  const cur = loadDinoState();
  const petCount = (cur.petCount || 0) + 1;
  const msg = PET_MESSAGES[petCount % PET_MESSAGES.length];
  const bonus = petCount % 3 === 0 ? 3 : 1;
  let next = {
    ...cur,
    hatched: true,
    petCount,
    leaves: cur.leaves + bonus,
    xp: cur.xp + 2,
    dailyEnergy: addDailyEnergy(cur, 3),
    careDays: registerCareDay(cur),
    stats: { ...cur.stats, calma: (cur.stats.calma || 1) + (petCount % 4 === 0 ? 1 : 0) },
    lastRewardText: msg,
  };
  next = applyQuestBonus(next, "quest_care");
  return { state: saveDinoState(next), message: msg };
}

export function feedDino(snackId) {
  const cur = loadDinoState();
  const snack = DINO_SNACKS.find((s) => s.id === snackId);
  if (!snack) return { ok: false, state: cur, message: "Lanche inválido." };
  if (cur.leaves < snack.cost) {
    return { ok: false, state: cur, message: `Precisa de ${snack.cost} 🌿 (você tem ${cur.leaves} 🌿).` };
  }
  let next = {
    ...cur,
    hatched: true,
    leaves: cur.leaves - snack.cost,
    xp: cur.xp + snack.xp,
    dailyEnergy: addDailyEnergy(cur, snack.energy),
    careDays: registerCareDay(cur),
    stats: { ...cur.stats, [snack.stat]: (cur.stats[snack.stat] || 1) + 1 },
    lastRewardText: snack.msg,
  };
  next = applyQuestBonus(next, "quest_care");
  return { ok: true, state: saveDinoState(next), message: snack.msg };
}

export function equipDinoAccessory(accId) {
  const cur = loadDinoState();
  const acc = DINO_ACCESSORIES.find((a) => a.id === accId);
  if (!acc) return cur;

  const alreadyOwned = cur.ownedAccessories.includes(accId);
  if (alreadyOwned) {
    return saveDinoState({ ...cur, equipped: accId, lastRewardText: `${acc.icon} ${acc.label} equipado!` });
  }
  if (cur.xp >= acc.cost) {
    return saveDinoState({
      ...cur,
      ownedAccessories: [...cur.ownedAccessories, accId],
      equipped: accId,
      lastRewardText: `✨ Novo acessório desbloqueado grátis: ${acc.icon} ${acc.label}!`,
    });
  }
  if (cur.leaves >= acc.cost) {
    return saveDinoState({
      ...cur,
      leaves: cur.leaves - acc.cost,
      ownedAccessories: [...cur.ownedAccessories, accId],
      equipped: accId,
      lastRewardText: `✨ Você desbloqueou ${acc.icon} ${acc.label}!`,
    });
  }
  return cur;
}

export function toggleRoomItem(itemId) {
  const cur = loadDinoState();
  const item = DINO_ROOM_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, state: cur };

  const owned = cur.ownedRoomItems.includes(itemId);
  if (owned) {
    const active = cur.activeRoomItems.includes(itemId);
    const nextActive = active
      ? cur.activeRoomItems.filter((id) => id !== itemId)
      : [...cur.activeRoomItems, itemId];
    return {
      ok: true,
      state: saveDinoState({
        ...cur,
        activeRoomItems: nextActive,
        lastRewardText: active ? `${item.label} guardado.` : `${item.icon} ${item.label} colocado no Santuário!`,
      }),
    };
  }

  if (cur.leaves < item.cost) {
    return { ok: false, state: cur, message: `Faltam ${item.cost - cur.leaves} folhinhas 🌿.` };
  }

  return {
    ok: true,
    state: saveDinoState({
      ...cur,
      leaves: cur.leaves - item.cost,
      xp: cur.xp + 8,
      ownedRoomItems: [...cur.ownedRoomItems, itemId],
      activeRoomItems: [...cur.activeRoomItems, itemId],
      careDays: registerCareDay(cur),
      lastRewardText: `🏡 ${item.icon} ${item.label} chegou ao Santuário do ${cur.name}!`,
    }),
  };
}

export function hasFreeDailyAdventure(state) {
  return Boolean(state && state.dailyEnergy >= DAILY_ENERGY_GOAL && !state.dailyAdventureUsed);
}

export function completeExpedition(expId, choiceIdx = 0) {
  const cur = loadDinoState();
  const exp = DINO_EXPEDITIONS.find((e) => e.id === expId);
  if (!exp) return { ok: false, state: cur, message: "Expedição não encontrada." };

  const useFreePass = hasFreeDailyAdventure(cur);
  const actualCost = useFreePass ? 0 : exp.cost;

  if (cur.leaves < actualCost) {
    return { ok: false, state: cur, message: `Você precisa de ${exp.cost} 🌿 (ou encher a Energia do Dia 30/30⚡).` };
  }

  const choice = exp.choices[choiceIdx] || exp.choices[0];
  const newRelic = !cur.relics.includes(exp.relic.id);
  const nextRelics = newRelic ? [...cur.relics, exp.relic.id] : cur.relics;

  const next = saveDinoState({
    ...cur,
    hatched: true,
    leaves: cur.leaves - actualCost + 6,
    xp: cur.xp + choice.bonusXp,
    dailyAdventureUsed: cur.dailyAdventureUsed || useFreePass,
    relics: nextRelics,
    expeditionsDone: (cur.expeditionsDone || 0) + 1,
    careDays: registerCareDay(cur),
    stats: {
      ...cur.stats,
      [exp.stat]: (cur.stats[exp.stat] || 1) + 2,
    },
    lastRewardText: newRelic
      ? `🎉 Relíquia descoberta: ${exp.relic.icon} ${exp.relic.name}! (+${choice.bonusXp} XP)`
      : `🧭 Expedição concluída em ${exp.title}! (+${choice.bonusXp} XP)`,
  });

  return {
    ok: true,
    usedFreePass: useFreePass,
    state: next,
    outcome: choice.outcome,
    relic: exp.relic,
    newRelic,
    bonusXp: choice.bonusXp,
  };
}

export function getDinoStage(xpOrLeaves) {
  const score = safeInt(xpOrLeaves, 0, 0, 999999);
  let active = DINO_STAGES[0];
  let nextStage = DINO_STAGES[1] || null;
  for (let i = 0; i < DINO_STAGES.length; i++) {
    if (score >= DINO_STAGES[i].min) {
      active = DINO_STAGES[i];
      nextStage = DINO_STAGES[i + 1] || null;
    }
  }
  return { active, nextStage };
}
