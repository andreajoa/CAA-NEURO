/**
 * Conjugação offline rápida de frases de CAA em Português do Brasil.
 * Transforma sequências telegráficas de pictogramas ("Me dá + Água", "Querer + Comer", "Dor + Cabeça")
 * em frases naturais mesmo sem internet.
 */

export function conjugateCaaOffline(words = []) {
  const clean = (Array.isArray(words) ? words : String(words || "").split(/\s+/))
    .map((w) => String(w || "").trim())
    .filter(Boolean);

  if (!clean.length) return "";
  if (clean.length === 1) return clean[0];

  const lower = clean.map((w) => w.toLowerCase());
  const joined = lower.join(" ");

  // Padrões de alta frequência em CAA brasileira
  if (lower[0] === "me dá" || lower[0] === "me da") {
    const rest = clean.slice(1).join(" ").toLowerCase();
    return `Por favor, me dá ${rest}.`;
  }
  if (lower[0] === "eu" && lower[1] === "querer") {
    const rest = clean.slice(2).join(" ").toLowerCase();
    return `Eu quero ${rest}.`.replace(/\s+\./, ".");
  }
  if (lower[0] === "querer") {
    const rest = clean.slice(1).join(" ").toLowerCase();
    return `Eu quero ${rest}.`.replace(/\s+\./, ".");
  }
  if (lower[0] === "não quero" || lower[0] === "nao quero") {
    const rest = clean.slice(1).join(" ").toLowerCase();
    return `Eu não quero ${rest}.`.replace(/\s+\./, ".");
  }
  if (lower.includes("dor")) {
    const other = clean.filter((w) => w.toLowerCase() !== "dor" && w.toLowerCase() !== "eu");
    if (!other.length) return "Estou com dor.";
    return `Estou com dor (${other.join(", ").toLowerCase()}).`;
  }
  if (lower[0] === "banheiro" || joined === "ir banheiro" || joined === "eu banheiro") {
    return "Preciso ir ao banheiro, por favor.";
  }
  if (lower[0] === "água" || lower[0] === "agua") {
    if (lower.includes("mais")) return "Quero mais água, por favor.";
    return "Quero beber água, por favor.";
  }
  if (lower[0] === "comer") {
    if (lower.includes("mais")) return "Quero comer mais, por favor.";
    if (lower.includes("acabou")) return "Já acabei de comer.";
    return "Estou com fome, quero comer.";
  }
  if (lower[0] === "ajuda") {
    const rest = clean.slice(1).join(" ").toLowerCase();
    return rest ? `Preciso de ajuda com ${rest}, por favor.` : "Preciso de ajuda, por favor.";
  }
  if (lower[0] === "eu" && ["feliz", "triste", "cansado", "bravo", "com medo", "medo"].includes(lower[1])) {
    if (lower[1] === "medo") return "Eu estou com medo.";
    return `Eu estou ${clean.slice(1).join(" ").toLowerCase()}.`;
  }

  // Fallback limpo com primeira letra maiúscula
  const sentence = clean.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
