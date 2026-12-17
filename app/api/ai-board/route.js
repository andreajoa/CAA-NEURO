import { auth } from "@clerk/nextjs/server";
import { completeJson } from "../../../lib/aiGateway";
import { consumeQuota } from "../../../lib/quotas";

export const runtime = "nodejs";

/**
 * Prancha inteira a partir de uma frase.
 * A IA escolhe as palavras, a frase falada e a cor (Fitzgerald) de cada cartão;
 * depois buscamos o pictograma ARASAAC de cada um.
 * Funciona sem cadastro (cota menor por IP) para escolas, UBS e prefeituras testarem.
 */

const CATEGORIAS = ["core", "pessoas", "acoes", "necessidades", "lugares", "emocoes", "saude", "social", "rotina", "escola"];
const PUBLICOS = {
  crianca: "criança pequena (3 a 8 anos), frases muito curtas e concretas",
  escolar: "estudante em sala de aula ou no AEE (Atendimento Educacional Especializado)",
  adolescente: "adolescente",
  adulto: "adulto (inclusive idoso ou pessoa após AVC)",
  publico: "qualquer pessoa num espaço público (praça, parque, UBS, museu, ônibus) — placa de baixa tecnologia",
};
const QTDS = [9, 12, 16, 20, 24, 30];

const SYSTEM_PROMPT = `Você é fonoaudióloga especialista em Comunicação Aumentativa e Alternativa (CAA) no Brasil.
Monte UMA prancha de comunicação para a situação descrita.
Regras:
- Português do Brasil, linguagem simples.
- "rotulo": 1 a 3 palavras, o que aparece embaixo da figura.
- "fala": frase curta, em 1ª pessoa quando fizer sentido, que a voz vai falar ao tocar (ex.: rótulo "Água" → fala "Eu quero água").
- "busca": UMA palavra simples, substantivo ou verbo no infinitivo, para achar o pictograma no ARASAAC (ex.: "dentista", "beber", "dor").
- "categoria": uma de ${CATEGORIAS.join(", ")} (core = sim, não, mais, ajuda, parar, acabou; pessoas = quem; acoes = verbos; necessidades = objetos e comida; lugares; emocoes; saude = dor, remédio, corpo; social = oi, obrigado, por favor; rotina = antes, depois, esperar; escola).
- Inclua as palavras essenciais Sim, Não, Ajuda e Parar (só elas de genéricas), a não ser que a quantidade seja menor que 9.
- TODO o resto (pelo menos 2/3 dos cartões) tem que ser ESPECÍFICO da situação: as pessoas, objetos, ações e lugares que aparecem nela.
  Exemplo "consulta no dentista": dentista, cadeira, abrir a boca, escova de dente, luz forte, barulho, cuspir, espere, dói aqui, terminou?
  Exemplo "hora do lanche": lanche, suco, biscoito, fruta, abrir, mais, acabou, guardar, lavar as mãos.
- Pense no que a pessoa PRECISA dizer ali: pedidos, recusas, dor, medo, perguntas ("Vai doer?", "Falta muito?").
- Português do Brasil correto e natural (nunca "Estou tudo bem"; use "Está tudo bem" ou "Eu estou bem").
- Rótulo com só a primeira letra maiúscula (ex.: "Abrir a boca"), nunca tudo em maiúsculas.
- Sem cartões repetidos. Nada de conteúdo clínico ou diagnóstico.
Responda SÓ com JSON: {"titulo":"...","cartoes":[{"rotulo":"","fala":"","busca":"","categoria":""}]}`;

function clean(s, max) {
  return String(s || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function clientIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "desconhecido"
  );
}

const pictoCache = new Map();

async function arasaac(term) {
  const key = term.toLowerCase();
  if (pictoCache.has(key)) return pictoCache.get(key);
  let found = null;
  // "br" = português do Brasil (banheiro, ônibus, suco); "pt" = de Portugal como reserva.
  for (const [lang, kind] of [["br", "bestsearch"], ["br", "search"], ["pt", "bestsearch"], ["pt", "search"]]) {
    try {
      const res = await fetch(`https://api.arasaac.org/v1/pictograms/${lang}/${kind}/${encodeURIComponent(term)}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        found = data.slice(0, 6).map((p) => `https://static.arasaac.org/pictograms/${p._id}/${p._id}_500.png`);
        break;
      }
    } catch {}
  }
  if (pictoCache.size > 3000) pictoCache.clear();
  pictoCache.set(key, found);
  return found;
}

async function withImages(cards) {
  const out = new Array(cards.length);
  let i = 0;
  async function worker() {
    while (i < cards.length) {
      const idx = i++;
      const c = cards[idx];
      const tries = [c.busca, c.rotulo, c.rotulo.split(" ")[0]].filter(Boolean);
      let images = null;
      for (const t of tries) {
        images = await arasaac(t);
        if (images) break;
      }
      out[idx] = { ...c, image: images?.[0] || "", alternativas: images?.slice(1) || [] };
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  return out;
}

const ESSENCIAIS = [
  { rotulo: "Sim", fala: "Sim", busca: "sim", categoria: "core" },
  { rotulo: "Não", fala: "Não", busca: "não", categoria: "core" },
  { rotulo: "Ajuda", fala: "Eu preciso de ajuda", busca: "ajudar", categoria: "core" },
  { rotulo: "Parar", fala: "Pare, por favor", busca: "parar", categoria: "core" },
  { rotulo: "Mais", fala: "Eu quero mais", busca: "mais", categoria: "core" },
  { rotulo: "Acabou", fala: "Acabou", busca: "acabar", categoria: "core" },
  { rotulo: "Banheiro", fala: "Eu preciso ir ao banheiro", busca: "banheiro", categoria: "necessidades" },
  { rotulo: "Água", fala: "Eu quero água", busca: "água", categoria: "necessidades" },
  { rotulo: "Dor", fala: "Estou com dor", busca: "dor", categoria: "saude" },
  { rotulo: "Medo", fala: "Estou com medo", busca: "medo", categoria: "emocoes" },
  { rotulo: "Esperar", fala: "Espere um pouco", busca: "esperar", categoria: "rotina" },
  { rotulo: "Obrigado", fala: "Obrigado", busca: "obrigado", categoria: "social" },
];

function fallbackBoard(texto, qtd) {
  const palavras = texto
    .toLowerCase()
    .replace(/[^a-zà-ú\s]/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !["para", "como", "uma", "com", "que", "quando", "onde", "hora", "sobre"].includes(w))
    .slice(0, 6)
    .map((w) => ({ rotulo: w[0].toUpperCase() + w.slice(1), fala: w[0].toUpperCase() + w.slice(1), busca: w, categoria: "necessidades" }));
  return { titulo: clean(texto, 60), cartoes: [...palavras, ...ESSENCIAIS].slice(0, qtd) };
}

function normalize(data, qtd) {
  const seen = new Set();
  const cartoes = [];
  for (const c of Array.isArray(data?.cartoes) ? data.cartoes : []) {
    let rotulo = clean(c?.rotulo, 32);
    if (rotulo && rotulo === rotulo.toUpperCase()) rotulo = rotulo[0] + rotulo.slice(1).toLowerCase();
    if (!rotulo) continue;
    const key = rotulo.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cartoes.push({
      rotulo,
      fala: clean(c?.fala, 90) || rotulo,
      busca: clean(c?.busca, 30).split(" ")[0] || rotulo,
      categoria: CATEGORIAS.includes(c?.categoria) ? c.categoria : "necessidades",
    });
    if (cartoes.length >= qtd) break;
  }
  for (const e of ESSENCIAIS) {
    if (cartoes.length >= qtd) break;
    if (!seen.has(e.rotulo.toLowerCase())) {
      seen.add(e.rotulo.toLowerCase());
      cartoes.push(e);
    }
  }
  return { titulo: clean(data?.titulo, 70), cartoes };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Pedido inválido" }, { status: 400 });
  }

  const texto = clean(body?.texto, 300);
  if (texto.length < 3) {
    return Response.json({ error: "Escreva a situação em poucas palavras. Ex.: consulta no dentista." }, { status: 400 });
  }
  const publico = PUBLICOS[body?.publico] ? body.publico : "crianca";
  const qtd = QTDS.includes(Number(body?.quantidade)) ? Number(body.quantidade) : 16;

  const { userId } = await auth().catch(() => ({ userId: null }));
  const quota = userId
    ? await consumeQuota(userId, "ai-board")
    : await consumeQuota(`ip:${clientIp(request)}`, "ai-board-anon");
  if (!quota.allowed) {
    return Response.json({ error: quota.message, quota }, { status: 429 });
  }

  const userPrompt = `Situação: "${texto}"
Para quem: ${PUBLICOS[publico]}
Quantidade de cartões: exatamente ${qtd}.`;

  let result;
  try {
    result = await completeJson({
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      maxTokens: 2200,
      fallbackData: fallbackBoard(texto, qtd),
    });
  } catch {
    result = { data: fallbackBoard(texto, qtd), provider: "local-fallback" };
  }

  const board = normalize(result.data, qtd);
  if (!board.titulo) board.titulo = texto.slice(0, 60);
  const cartoes = await withImages(board.cartoes);

  return Response.json({
    titulo: board.titulo,
    publico,
    cartoes,
    ia: result.provider,
    restante: quota.remaining,
    logado: Boolean(userId),
    creditos:
      "Pictogramas: Sergio Palao. Origem: ARASAAC (https://arasaac.org). Licença: CC BY-NC-SA. Propriedade: Governo de Aragão (Espanha).",
  });
}
