/**
 * Cloud AI Gateway — CAA Neuro
 * Ordem de prioridade:
 *   1. Llama 3.3 70B na nuvem (OpenAI-compatible: OPENAI_BASE_URL + OPENAI_API_KEY + OPENAI_MODEL)
 *   2. Ollama Cloud / Kaggle GPU (OLLAMA_BASE_URL + OLLAMA_API_KEY + OLLAMA_MODEL)
 *   3. Gemini Cloud (GEMINI_API_KEY + GEMINI_MODEL)
 *   4. Fallback local determinístico (nunca quebra a experiência)
 */

function normalizeOpenAiOrigin(baseUrl) {
  return String(baseUrl || "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/v1$/i, "");
}

function getConfig() {
  const openaiBaseUrl = (process.env.OPENAI_BASE_URL || process.env.LLAMA_BASE_URL || "").trim();
  const openaiApiKey = (process.env.OPENAI_API_KEY || process.env.LLAMA_API_KEY || process.env.GROQ_API_KEY || "").trim();
  const openaiModel = (process.env.OPENAI_MODEL || process.env.LLAMA_MODEL || "llama-3.3-70b-versatile").trim();

  const resolvedOpenAiBase =
    openaiBaseUrl || (process.env.GROQ_API_KEY ? "https://api.groq.com/openai" : "");

  return {
    openaiBaseUrl: resolvedOpenAiBase,
    openaiApiKey,
    openaiModel,
    ollamaBaseUrl: (process.env.OLLAMA_BASE_URL || "").trim().replace(/\/+$/, ""),
    ollamaApiKey: (process.env.OLLAMA_API_KEY || "").trim(),
    ollamaModel: (process.env.OLLAMA_MODEL || "llama3.3").trim(),
    geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
    geminiModel: (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
  };
}

export function getAiGatewayStatus() {
  const cfg = getConfig();
  const providers = [];
  if (cfg.openaiBaseUrl && cfg.openaiApiKey) {
    providers.push({ id: "llama-cloud", model: cfg.openaiModel, active: true });
  }
  if (cfg.ollamaBaseUrl) {
    providers.push({ id: "ollama-cloud", model: cfg.ollamaModel, active: true });
  }
  if (cfg.geminiApiKey) {
    providers.push({ id: "gemini", model: cfg.geminiModel, active: true });
  }
  return {
    primary: providers[0] || { id: "local-fallback", model: "deterministic", active: true },
    providers,
    lgpdPseudonymization: true,
  };
}

function extractJsonObject(raw) {
  const trimmed = String(raw || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function callOpenAiCompatible({ baseUrl, apiKey, model, systemPrompt, userPrompt, jsonMode = false, maxTokens = 1200 }) {
  const origin = normalizeOpenAiOrigin(baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 24000);
  try {
    const body = {
      model,
      max_tokens: maxTokens,
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };
    if (jsonMode) body.response_format = { type: "json_object" };

    const res = await fetch(`${origin}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "CAA-Neuro-AI/2.0",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Llama/OpenAI HTTP ${res.status}: ${errText.slice(0, 120)}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("Resposta vazia do Llama 3.3");
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

async function callOllama({ baseUrl, apiKey, model, systemPrompt, userPrompt, jsonMode = false }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        ...(jsonMode ? { format: "json" } : {}),
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        options: { temperature: 0.35 },
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    const content = data?.message?.content?.trim();
    if (!content) throw new Error("Resposta vazia do Ollama");
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini({ apiKey, model, systemPrompt, userPrompt, jsonMode = false, maxTokens = 1200 }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: maxTokens,
          ...(jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!content) throw new Error("Resposta vazia do Gemini");
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

export async function completeText({ systemPrompt, userPrompt, maxTokens = 1400, fallbackText = "" }) {
  const cfg = getConfig();
  const errors = [];

  if (cfg.openaiBaseUrl && cfg.openaiApiKey) {
    try {
      const text = await callOpenAiCompatible({
        baseUrl: cfg.openaiBaseUrl,
        apiKey: cfg.openaiApiKey,
        model: cfg.openaiModel,
        systemPrompt,
        userPrompt,
        jsonMode: false,
        maxTokens,
      });
      return { text, provider: "llama-cloud", model: cfg.openaiModel };
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (cfg.ollamaBaseUrl) {
    try {
      const text = await callOllama({
        baseUrl: cfg.ollamaBaseUrl,
        apiKey: cfg.ollamaApiKey,
        model: cfg.ollamaModel,
        systemPrompt,
        userPrompt,
        jsonMode: false,
      });
      return { text, provider: "ollama-cloud", model: cfg.ollamaModel };
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (cfg.geminiApiKey) {
    try {
      const text = await callGemini({
        apiKey: cfg.geminiApiKey,
        model: cfg.geminiModel,
        systemPrompt,
        userPrompt,
        jsonMode: false,
        maxTokens,
      });
      return { text, provider: "gemini", model: cfg.geminiModel };
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (fallbackText) {
    return { text: fallbackText, provider: "local-fallback", model: "deterministic", warnings: errors };
  }
  throw new Error(errors.join(" | ") || "Nenhum provedor de IA configurado na nuvem");
}

export async function completeJson({ systemPrompt, userPrompt, maxTokens = 1000, fallbackData = null }) {
  const cfg = getConfig();
  const errors = [];

  if (cfg.openaiBaseUrl && cfg.openaiApiKey) {
    try {
      const raw = await callOpenAiCompatible({
        baseUrl: cfg.openaiBaseUrl,
        apiKey: cfg.openaiApiKey,
        model: cfg.openaiModel,
        systemPrompt,
        userPrompt,
        jsonMode: true,
        maxTokens,
      });
      const data = extractJsonObject(raw);
      if (data) return { data, provider: "llama-cloud", model: cfg.openaiModel };
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (cfg.ollamaBaseUrl) {
    try {
      const raw = await callOllama({
        baseUrl: cfg.ollamaBaseUrl,
        apiKey: cfg.ollamaApiKey,
        model: cfg.ollamaModel,
        systemPrompt,
        userPrompt,
        jsonMode: true,
      });
      const data = extractJsonObject(raw);
      if (data) return { data, provider: "ollama-cloud", model: cfg.ollamaModel };
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (cfg.geminiApiKey) {
    try {
      const raw = await callGemini({
        apiKey: cfg.geminiApiKey,
        model: cfg.geminiModel,
        systemPrompt,
        userPrompt,
        jsonMode: true,
        maxTokens,
      });
      const data = extractJsonObject(raw);
      if (data) return { data, provider: "gemini", model: cfg.geminiModel };
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (fallbackData) {
    return { data: fallbackData, provider: "local-fallback", model: "deterministic", warnings: errors };
  }
  throw new Error(errors.join(" | ") || "Falha ao obter resposta JSON da IA");
}

/**
 * LGPD (Arts. 11, 14 e 33): remove identificadores diretos antes de enviar
 * qualquer resumo clínico para modelos de IA externos.
 */
function scrubPiiText(text, namesToRemove = []) {
  let out = String(text || "");
  for (const name of namesToRemove) {
    const clean = String(name || "").trim();
    if (clean.length >= 3) {
      const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(escaped, "gi"), "[IDENTIFICADOR_REMOVIDO]");
      for (const part of clean.split(/\s+/).filter((p) => p.length >= 4)) {
        const partEsc = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out = out.replace(new RegExp(`\\b${partEsc}\\b`, "gi"), "[NOME]");
      }
    }
  }
  out = out
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL]")
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[CPF]")
    .replace(/\b(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?\d{4,5}-?\d{4}\b/g, "[TELEFONE]");
  return out;
}

export function pseudonymizeClinicalContext(patient = {}, sessions = []) {
  const namesToRemove = [patient.nome, patient.responsavel, patient.escola].filter(Boolean);

  let ageBand = "não informada";
  if (patient.data_nascimento) {
    const years = Math.floor((Date.now() - new Date(patient.data_nascimento).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
    if (Number.isFinite(years) && years >= 0 && years < 120) {
      if (years < 6) ageBand = "primeira infância (0–5 anos)";
      else if (years < 12) ageBand = "criança (6–11 anos)";
      else if (years < 18) ageBand = "adolescente (12–17 anos)";
      else if (years < 60) ageBand = "adulto (18–59 anos)";
      else ageBand = "idoso (60+ anos)";
    }
  }

  const anonymizedSessions = sessions.map((s, idx) => ({
    ordem: idx + 1,
    mesAno: (s.created_at || "").slice(0, 7) || "recente",
    duracao_minutos: s.duracao_minutos || null,
    evolucao: scrubPiiText(s.evolucao_observada || "sem registro", namesToRemove),
    objetivo: scrubPiiText(s.objetivos_sessao || "", namesToRemove),
    notas: scrubPiiText(s.notas || "", namesToRemove),
  }));

  return {
    codigoPaciente: `PAC-${String(patient.id || "0").padStart(4, "0")}`,
    faixaEtaria: ageBand,
    diagnostico: scrubPiiText(patient.diagnostico || "não informado", namesToRemove),
    medicamentos: scrubPiiText(patient.medicamentos || "nenhum informado", namesToRemove),
    objetivos: scrubPiiText(patient.objetivos_terapeuticos || "não informado", namesToRemove),
    observacoes: scrubPiiText(patient.observacoes || "nenhuma", namesToRemove),
    sessoes: anonymizedSessions,
  };
}
