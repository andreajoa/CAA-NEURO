import { auth } from "@clerk/nextjs/server";
import { checkRateLimit } from "../../../lib/rateLimit";
import { consumeQuota } from "../../../lib/quotas";
import { completeJson } from "../../../lib/aiGateway";

export const runtime = "nodejs";

const AGE_CONTEXT = {
  crianca: "uma criança (2 a 11 anos) com apoio de um adulto — use linguagem muito simples, concreta, positiva e lúdica",
  adolescente: "um adolescente (12 a 17 anos) — use linguagem direta, respeitosa, sem ser infantilizada",
  adulto: "um adulto (18+) — use linguagem prática, acolhedora, sem julgamentos e focada em reduzir sobrecarga executiva",
  idoso: "uma pessoa idosa (60+) — use frases claras, calmas, diretas e fáceis de ler",
};

function buildFallback(mode, text, spiciness = 3) {
  const clean = String(text || "").trim();
  if (mode === "breakdown") {
    const count = Math.min(7, Math.max(3, Number(spiciness) + 1));
    const baseSteps = [
      { text: `Separar apenas o que você precisa para começar: "${clean.slice(0, 60)}"`, minutes: 3 },
      { text: "Fazer o primeiro passo minúsculo (sem buscar perfeição)", minutes: 5 },
      { text: "Avançar na parte principal em um bloco curto de foco", minutes: 10 },
      { text: "Fazer uma pausa rápida para beber água e respirar", minutes: 2 },
      { text: "Finalizar o essencial e conferir se já está bom o suficiente", minutes: 5 },
      { text: "Guardar os materiais ou marcar como concluído", minutes: 2 },
      { text: "Celebrar o esforço de hoje — feito é melhor que perfeito", minutes: 1 },
    ].slice(0, count);
    return {
      title: clean.slice(0, 80) || "Tarefa dividida",
      estimated_min: baseSteps.reduce((acc, s) => acc + s.minutes, 0),
      energy_level: Number(spiciness) >= 4 ? "baixa" : "media",
      encouragement: "Você não precisa fazer tudo de uma vez. Só o primeiro micro-passo já conta muito!",
      steps: baseSteps,
    };
  }

  if (mode === "braindump") {
    const parts = clean
      .split(/[\n.;,]+|\be\s+tamb[eé]m\b|\bdepois\b/i)
      .map((p) => p.trim())
      .filter((p) => p.length >= 3)
      .slice(0, 6);
    const periods = ["manha", "tarde", "noite"];
    const tasks = (parts.length ? parts : [clean.slice(0, 80) || "Organizar meu dia"]).map((item, idx) => ({
      title: item.charAt(0).toUpperCase() + item.slice(1, 90),
      period: periods[idx % periods.length],
      duration_min: 15,
      energy_level: idx === 0 ? "media" : "baixa",
      steps: [`Começar "${item.slice(0, 45)}" por 5 minutos`, "Finalizar o essencial"],
    }));
    return {
      summary: `Organizei seu despejo mental em ${tasks.length} tarefa(s) simples e sem pressa.`,
      tasks,
    };
  }

  if (mode === "formalize") {
    return {
      rewritten: clean,
      explanation: "Texto preservado localmente. Quando o servidor Llama 3.3 estiver com chave ativa, a reescrita inteligente ajusta o tom automaticamente.",
      tips: ["Use frases curtas e um pedido claro por parágrafo.", "Se precisar de tempo para responder, diga exatamente quando retorna."],
    };
  }

  return {
    tone_label: "Neutro / Objetivo",
    emotion_level: "baixo",
    literal_meaning: "A mensagem parece comunicar informação direta, sem sinais claros de conflito.",
    reassurance: "Mensagens curtas por texto muitas vezes parecem secas apenas por pressa de quem escreveu, não por raiva de você.",
    suggested_replies: [
      "Obrigado por avisar! Entendi perfeitamente.",
      "Combinado! Qualquer dúvida te chamo por aqui.",
    ],
  };
}

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await checkRateLimit(userId, "ai-assistant");
  if (!rl.allowed) return Response.json({ error: rl.message }, { status: 429 });

  const quota = await consumeQuota(userId, "ai-assistant");
  if (!quota.allowed) {
    return Response.json({ error: quota.message, quota_exceeded: true }, { status: 429 });
  }

  try {
    const body = await request.json();
    const mode = ["breakdown", "braindump", "formalize", "judge"].includes(body.mode)
      ? body.mode
      : "breakdown";
    const text = String(body.text || "").trim().slice(0, 2000);
    if (!text) {
      return Response.json({ error: "Digite ou fale algo para o assistente analisar." }, { status: 400 });
    }

    const spiciness = Math.min(5, Math.max(1, Number(body.spiciness) || 3));
    const ageGroup = AGE_CONTEXT[body.ageGroup] ? body.ageGroup : "adulto";
    const tone = String(body.tone || "gentil").slice(0, 40);

    const systemPrompt = `Você é o Assistente Neuro do CAA Neuro, especialista acolhedor em função executiva, TDAH, Autismo (TEA) e AuDHD.
Adapte sempre a resposta para ${AGE_CONTEXT[ageGroup]}.
Responda ESTRITAMENTE em JSON válido, em português brasileiro natural, claro, sem culpa e sem julgamentos.`;

    let userPrompt = "";
    if (mode === "breakdown") {
      userPrompt = `Divida a tarefa abaixo em passos práticos para destravar quem tem TDAH ou sobrecarga executiva.
Nível de detalhamento (1=poucos passos amplos, 5=micro-passos minúsculos para dia de zero energia): ${spiciness}/5.
Tarefa: "${text}"

Retorne JSON EXATO neste formato:
{
  "title": "título curto e claro da tarefa",
  "estimated_min": 25,
  "energy_level": "baixa" | "media" | "alta",
  "encouragement": "frase curta e acolhedora sem pressão",
  "steps": [
    { "text": "passo concreto e iniciável agora", "minutes": 5 }
  ]
}`;
    } else if (mode === "braindump") {
      userPrompt = `A pessoa fez um despejo mental desorganizado (falado ou digitado). Transforme isso em uma lista calma de tarefas acionáveis distribuídas no dia (manha, tarde, noite), sem exagerar na quantidade (máximo 7 tarefas).
Texto original: "${text}"

Retorne JSON EXATO neste formato:
{
  "summary": "resumo acolhedor em 1 frase do que foi organizado",
  "tasks": [
    {
      "title": "tarefa curta e clara",
      "period": "manha" | "tarde" | "noite",
      "duration_min": 15,
      "energy_level": "baixa" | "media" | "alta",
      "steps": ["primeiro micro-passo", "segundo passo"]
    }
  ]
}`;
    } else if (mode === "formalize") {
      const toneMap = {
        gentil: "gentil, caloroso e educado",
        profissional: "profissional, claro e objetivo (para trabalho/clientes)",
        direto: "curto, direto ao ponto e fácil de ler (sem rodeios)",
        escola: "respeitoso e colaborativo para falar com professores ou escola",
        limites: "firme e educado para dizer não ou colocar limites sem sentir culpa",
      };
      userPrompt = `Reescreva a mensagem abaixo com tom ${toneMap[tone] || tone}. Preserve a intenção real da pessoa sem soar robótico.
Mensagem original: "${text}"

Retorne JSON EXATO neste formato:
{
  "rewritten": "mensagem reescrita pronta para copiar e enviar",
  "explanation": "explicação breve de 1 frase do que melhorou no tom",
  "tips": ["dica curta opcional 1", "dica curta opcional 2"]
}`;
    } else {
      userPrompt = `Ajude uma pessoa neurodivergente (especialmente autista ou com ansiedade social/rejeição) a interpretar com calma e literalidade o tom emocional desta mensagem que ela recebeu.
Mensagem recebida: "${text}"

Retorne JSON EXATO neste formato:
{
  "tone_label": "ex: Neutro e direto / Carinhoso / Apressado / Irritado / Ambíguo",
  "emotion_level": "baixo" | "medio" | "alto",
  "literal_meaning": "o que a pessoa está realmente dizendo ou pedindo, de forma literal e simples",
  "reassurance": "frase calma que evita catastrofização (ex: explicar que mensagens curtas geralmente são só pressa)",
  "suggested_replies": ["sugestão de resposta curta e segura 1", "sugestão de resposta 2"]
}`;
    }

    const fallbackData = buildFallback(mode, text, spiciness);
    const result = await completeJson({
      systemPrompt,
      userPrompt,
      maxTokens: 1100,
      fallbackData,
    });

    return Response.json({
      mode,
      result: result.data,
      provider: result.provider,
      model: result.model,
      quota_remaining: quota.remaining,
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
