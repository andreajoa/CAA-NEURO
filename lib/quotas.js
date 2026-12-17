import { d1Query } from "./d1";
import { isAdmin } from "./admin";
import { ensureV2Schema } from "./migrations";

const QUOTA_CONFIG = {
  "fal-image": { limit: Number(process.env.BETA_MONTHLY_IMAGE_QUOTA || 10), period: "monthly", label: "imagens com IA por mês" },
  "ai-insights": { limit: Number(process.env.BETA_DAILY_INSIGHTS_QUOTA || 20), period: "daily", label: "análises clínicas por dia" },
  "ai-assistant": { limit: Number(process.env.BETA_DAILY_AI_QUOTA || 60), period: "daily", label: "usos do assistente IA por dia" },
  "ai-board": { limit: Number(process.env.AI_BOARD_DAILY_QUOTA || 40), period: "daily", label: "pranchas criadas com IA por dia" },
  "ai-board-anon": { limit: Number(process.env.AI_BOARD_ANON_DAILY_QUOTA || 8), period: "daily", label: "pranchas com IA por dia sem cadastro (crie sua conta grátis para fazer mais)" },
};

function currentPeriodKey(period) {
  const iso = new Date().toISOString();
  return period === "monthly" ? iso.slice(0, 7) : iso.slice(0, 10);
}

export async function consumeQuota(userId, feature) {
  if (!userId || isAdmin(userId)) {
    return { allowed: true, remaining: 9999, limit: 9999 };
  }

  const cfg = QUOTA_CONFIG[feature];
  if (!cfg) return { allowed: true, remaining: 9999, limit: 9999 };

  try {
    await ensureV2Schema();
    const periodKey = currentPeriodKey(cfg.period);
    const rows = await d1Query(
      "SELECT used_count FROM usage_quotas WHERE user_id=? AND feature=? AND period_key=?",
      [userId, feature, periodKey]
    );
    const used = Number(rows?.[0]?.used_count || 0);

    if (used >= cfg.limit) {
      return {
        allowed: false,
        used,
        limit: cfg.limit,
        remaining: 0,
        message: `Você atingiu a cota gratuita de proteção (${cfg.limit} ${cfg.label}). Ela renova automaticamente no próximo ciclo.`,
      };
    }

    await d1Query(
      `INSERT INTO usage_quotas (user_id, feature, period_key, used_count, updated_at)
       VALUES (?, ?, ?, 1, datetime('now'))
       ON CONFLICT(user_id, feature, period_key)
       DO UPDATE SET used_count = used_count + 1, updated_at = datetime('now')`,
      [userId, feature, periodKey]
    );

    return {
      allowed: true,
      used: used + 1,
      limit: cfg.limit,
      remaining: Math.max(0, cfg.limit - used - 1),
    };
  } catch (e) {
    console.error("Quota check warning:", e.message);
    return { allowed: true, remaining: cfg.limit, limit: cfg.limit };
  }
}
