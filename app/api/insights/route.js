import { auth } from "@clerk/nextjs/server";
import { decryptPatient, decryptSession } from "../../lib/crypto";
import { d1Query } from "../../../lib/d1";
import { getPlanoUsuario, podeUsarIA } from "../../../lib/checkPlano";
import { getAccessiblePatient } from "../../../lib/patientAccess";
import { checkRateLimit } from "../../../lib/rateLimit";
import { consumeQuota } from "../../../lib/quotas";
import { completeText, pseudonymizeClinicalContext } from "../../../lib/aiGateway";

export const runtime = "nodejs";

export async function GET(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await checkRateLimit(userId, "insights");
  if (!rl.allowed) return Response.json({ error: rl.message }, { status: 429 });

  const planoInfo = await getPlanoUsuario(userId);
  if (!podeUsarIA(planoInfo)) {
    return Response.json({
      error: "plano_insuficiente",
      message: "Análise clínica com IA disponível nos planos pagos.",
      plano_atual: planoInfo.plano,
      upgrade_url: "/planos",
    }, { status: 403 });
  }

  const quota = await consumeQuota(userId, "ai-insights");
  if (!quota.allowed) {
    return Response.json({ error: quota.message, quota_exceeded: true }, { status: 429 });
  }

  const patientId = new URL(request.url).searchParams.get("patient_id");
  if (!patientId) return Response.json({ error: "patient_id obrigatório" }, { status: 400 });

  try {
    const rawPatient = await getAccessiblePatient(patientId, userId);
    if (!rawPatient) return Response.json({ error: "Paciente não encontrado" }, { status: 404 });
    const patient = decryptPatient(rawPatient);

    const rawSessions = (await d1Query(
      "SELECT * FROM sessions WHERE patient_id=? ORDER BY created_at DESC LIMIT 20",
      [patientId]
    )) || [];
    const sessions = rawSessions.map(decryptSession);

    if (sessions.length === 0) {
      return Response.json({ insight: null, message: "Registre pelo menos uma sessão para gerar análise." });
    }

    const safeCtx = pseudonymizeClinicalContext(patient, sessions);
    const resumo = safeCtx.sessoes
      .map(
        (s) =>
          `Sessão ${s.ordem} (${s.mesAno}): ${s.evolucao}${s.objetivo ? ` | Objetivo: ${s.objetivo}` : ""}${s.duracao_minutos ? ` | ${s.duracao_minutos}min` : ""}${s.notas ? ` | Notas: ${s.notas}` : ""}`
      )
      .join("\n");

    const systemPrompt =
      "Você é um assistente clínico especializado em neurodesenvolvimento, CAA (Comunicação Aumentativa e Alternativa), TEA e TDAH. Escreva em português brasileiro claro, acolhedor e objetivo, sem inventar dados ausentes.";

    const userPrompt = `Analise este histórico clínico pseudonimizado (LGPD) e gere um parecer prático:

PERFIL ANONIMIZADO:
- Código: ${safeCtx.codigoPaciente}
- Faixa etária: ${safeCtx.faixaEtaria}
- Diagnóstico: ${safeCtx.diagnostico}
- Medicamentos: ${safeCtx.medicamentos}
- Objetivos terapêuticos: ${safeCtx.objetivos}
- Observações: ${safeCtx.observacoes}

HISTÓRICO (${safeCtx.sessoes.length} sessões):
${resumo}

Estruture a resposta em 6 blocos objetivos:
1. Progresso geral observado
2. Pontos fortes identificados
3. Pontos de atenção
4. Sugestões práticas para próximas sessões e rotina em casa
5. Tendência de evolução (crescente, estável ou requer atenção)
6. Próximos passos recomendados`;

    const fallbackText = `Resumo automático local (${safeCtx.sessoes.length} sessões registradas para ${safeCtx.codigoPaciente}, faixa etária: ${safeCtx.faixaEtaria}).\n\n1. Progresso geral: Foram registradas ${safeCtx.sessoes.length} sessões com acompanhamento contínuo.\n2. Pontos fortes: Continuidade dos registros terapêuticos e definição de objetivos (${safeCtx.objetivos}).\n3. Pontos de atenção: Configure OPENAI_BASE_URL/OPENAI_API_KEY (Llama 3.3) no ambiente para análise aprofundada por IA.\n4. Próximos passos: Manter registro de cards usados, rotina visual e evolução por sessão.`;

    const result = await completeText({ systemPrompt, userPrompt, maxTokens: 1500, fallbackText });

    await d1Query(
      "INSERT INTO audit_logs (user_id, acao, recurso, detalhes, created_at) VALUES (?, 'IA_INSIGHT', 'patients', ?, datetime('now'))",
      [userId, JSON.stringify({ patient_id: patientId, provider: result.provider, model: result.model, lgpd_pseudonymized: true })]
    ).catch(() => {});

    return Response.json({
      insight: result.text,
      sessions_analyzed: sessions.length,
      plano: planoInfo.effective_plano || planoInfo.plano,
      provider: result.provider,
      model: result.model,
      lgpd_pseudonymized: true,
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
