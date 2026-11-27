import { d1Query } from "./d1";
import { isAdmin } from "./admin";
import { isBillingUiEnabled, isFreeBetaMode } from "./billing";

// Retorna o plano real do usuário considerando todos os casos + modo beta gratuito
export async function getPlanoUsuario(userId) {
  const freeBeta = isFreeBetaMode();
  const billingVisible = isBillingUiEnabled();

  if (!userId) {
    return { plano: "gratuito", allowed: false, free_beta: freeBeta, billing_visible: billingVisible };
  }
  if (isAdmin(userId)) {
    return { plano: "admin", allowed: true, is_admin: true, free_beta: freeBeta, billing_visible: billingVisible };
  }

  let realPlan = { plano: "gratuito", allowed: false };

  try {
    const rows = await d1Query("SELECT plano, plano_expira, org_id FROM users WHERE id=?", [userId]);
    const user = rows?.[0];

    if (user) {
      if (["pro", "familia"].includes(user.plano) && user.plano_expira) {
        if (new Date(user.plano_expira) < new Date()) {
          await d1Query("UPDATE users SET plano='gratuito' WHERE id=?", [userId]);
          realPlan = { plano: "gratuito", allowed: false, expirado: true };
        } else {
          realPlan = { plano: user.plano, allowed: true, plano_expira: user.plano_expira };
        }
      } else if (user.org_id) {
        const org = await d1Query("SELECT plano, ativo FROM organizations WHERE id=?", [user.org_id]);
        if (org?.[0]?.ativo) {
          realPlan = { plano: org[0].plano, allowed: true, org_id: user.org_id };
        }
      } else if (["clinica", "instituicao"].includes(user.plano) && user.plano_expira) {
        if (new Date(user.plano_expira) > new Date()) {
          realPlan = { plano: user.plano, allowed: true, plano_expira: user.plano_expira };
        }
      } else {
        realPlan = { plano: user.plano || "gratuito", allowed: false };
      }
    }
  } catch {
    realPlan = { plano: "gratuito", allowed: false };
  }

  if (freeBeta) {
    return {
      ...realPlan,
      allowed: true,
      free_beta: true,
      billing_visible: false,
      effective_plano: realPlan.allowed ? realPlan.plano : "beta_gratuito",
    };
  }

  return {
    ...realPlan,
    free_beta: false,
    billing_visible: billingVisible,
    effective_plano: realPlan.plano,
  };
}

export function podeUsarIA(planoInfo) {
  if (planoInfo?.free_beta) return true;
  return Boolean(
    planoInfo?.allowed && ["familia", "pro", "clinica", "instituicao", "admin"].includes(planoInfo.plano)
  );
}
