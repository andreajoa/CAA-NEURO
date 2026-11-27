import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../lib/d1";
import { isAdmin } from "../../../lib/admin";
import { decrypt } from "../../lib/crypto";
import { ensureV2Schema } from "../../../lib/migrations";
import { getAiGatewayStatus } from "../../../lib/aiGateway";
import { isBillingUiEnabled, isFreeBetaMode } from "../../../lib/billing";

export const runtime = "nodejs";

function safeDec(v) {
  if (!v) return "";
  try {
    return decrypt(v);
  } catch {
    return v;
  }
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const admin = isAdmin(userId);

  try {
    await ensureV2Schema().catch(() => {});

    if (admin) {
      const [
        totalUsers,
        totalFamilia,
        totalPro,
        totalFree,
        totalClinica,
        totalInstituicao,
        totalPatients,
        totalSessions,
        totalCards,
        avgDuration,
        newUsersWeek,
        newUsersMonth,
        sessionsPerDay,
        usersPerDay,
        recentSessions,
        topUsers,
        feedbackStats,
      ] = await Promise.all([
        d1Query("SELECT COUNT(*) as total FROM users"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE plano='familia'"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE plano='pro'"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE plano='gratuito' OR plano IS NULL"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE plano='clinica'"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE plano='instituicao'"),
        d1Query("SELECT COUNT(*) as total FROM patients"),
        d1Query("SELECT COUNT(*) as total FROM sessions"),
        d1Query("SELECT COUNT(*) as total FROM cards"),
        d1Query("SELECT AVG(duracao_minutos) as media FROM sessions WHERE duracao_minutos IS NOT NULL"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE created_at > datetime('now','-7 days')"),
        d1Query("SELECT COUNT(*) as total FROM users WHERE created_at > datetime('now','-30 days')"),
        d1Query(
          `SELECT date(created_at) as dia, COUNT(*) as total FROM sessions
           WHERE created_at > datetime('now','-30 days')
           GROUP BY dia ORDER BY dia ASC`
        ),
        d1Query(
          `SELECT date(created_at) as dia, COUNT(*) as total FROM users
           WHERE created_at > datetime('now','-30 days')
           GROUP BY dia ORDER BY dia ASC`
        ),
        d1Query(
          `SELECT s.created_at, s.duracao_minutos, s.evolucao_observada,
                  p.nome as paciente_nome, u.email as profissional_email
           FROM sessions s
           LEFT JOIN patients p ON s.patient_id = p.id
           LEFT JOIN users u ON s.user_id = u.id
           ORDER BY s.created_at DESC LIMIT 10`
        ),
        d1Query(
          `SELECT u.email, u.plano, u.created_at,
                  COUNT(DISTINCT p.id) as total_pacientes,
                  COUNT(DISTINCT s.id) as total_sessoes
           FROM users u
           LEFT JOIN patients p ON p.user_id = u.id
           LEFT JOIN sessions s ON s.user_id = u.id
           GROUP BY u.id ORDER BY total_sessoes DESC LIMIT 10`
        ),
        d1Query("SELECT COUNT(*) as total, SUM(CASE WHEN status='novo' THEN 1 ELSE 0 END) as novos FROM feedbacks").catch(() => [{ total: 0, novos: 0 }]),
      ]);

      const familiaCount = Number(totalFamilia?.[0]?.total || 0);
      const proCount = Number(totalPro?.[0]?.total || 0);
      const clinicaCount = Number(totalClinica?.[0]?.total || 0);
      const instCount = Number(totalInstituicao?.[0]?.total || 0);
      const payingTotal = familiaCount + proCount + clinicaCount + instCount;
      const mrr = Math.round((familiaCount * 19.9 + proCount * 35 + clinicaCount * 149 + instCount * 399) * 100) / 100;

      const decryptedRecent = (recentSessions || []).map((s) => ({
        ...s,
        paciente_nome: safeDec(s.paciente_nome) || "Paciente",
        evolucao_observada: safeDec(s.evolucao_observada),
      }));

      return Response.json({
        is_admin: true,
        runtime: {
          free_beta: isFreeBetaMode(),
          billing_visible: isBillingUiEnabled(),
          ai_gateway: getAiGatewayStatus(),
        },
        totals: {
          users: totalUsers?.[0]?.total || 0,
          familia: familiaCount,
          pro: proCount,
          clinica: clinicaCount,
          instituicao: instCount,
          free: totalFree?.[0]?.total || 0,
          patients: totalPatients?.[0]?.total || 0,
          sessions: totalSessions?.[0]?.total || 0,
          cards: totalCards?.[0]?.total || 0,
          feedbacks_total: Number(feedbackStats?.[0]?.total || 0),
          feedbacks_novos: Number(feedbackStats?.[0]?.novos || 0),
          avg_duration: Math.round(avgDuration?.[0]?.media || 0),
          new_users_week: newUsersWeek?.[0]?.total || 0,
          new_users_month: newUsersMonth?.[0]?.total || 0,
          mrr,
          arr: Math.round(mrr * 12 * 100) / 100,
          conversion_rate:
            totalUsers?.[0]?.total > 0 ? Math.round((payingTotal / totalUsers[0].total) * 100) : 0,
        },
        sessionsPerDay: sessionsPerDay || [],
        usersPerDay: usersPerDay || [],
        recentSessions: decryptedRecent,
        topUsers: topUsers || [],
      });
    }

    const [patients, sessions, cards, avgDur, sessPerDay] = await Promise.all([
      d1Query("SELECT COUNT(*) as total FROM patients WHERE user_id=?", [userId]),
      d1Query("SELECT COUNT(*) as total FROM sessions WHERE user_id=?", [userId]),
      d1Query("SELECT COUNT(*) as total FROM cards WHERE user_id=?", [userId]),
      d1Query("SELECT AVG(duracao_minutos) as media FROM sessions WHERE user_id=? AND duracao_minutos IS NOT NULL", [userId]),
      d1Query(
        `SELECT date(created_at) as dia, COUNT(*) as total FROM sessions
         WHERE user_id=? AND created_at > datetime('now','-30 days')
         GROUP BY dia ORDER BY dia ASC`,
        [userId]
      ),
    ]);

    return Response.json({
      is_admin: false,
      totals: {
        patients: patients?.[0]?.total || 0,
        sessions: sessions?.[0]?.total || 0,
        cards: cards?.[0]?.total || 0,
        avg_duration: Math.round(avgDur?.[0]?.media || 0),
      },
      sessionsPerDay: sessPerDay || [],
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
