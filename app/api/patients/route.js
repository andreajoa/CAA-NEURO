import { auth } from "@clerk/nextjs/server";
import { encryptPatient, decryptPatient } from "../../lib/crypto";
import { d1Query } from "../../../lib/d1";
import { getAccessiblePatient } from "../../../lib/patientAccess";
import { getPlanoUsuario } from "../../../lib/checkPlano";

export const runtime = "nodejs";
const LIMITE_GRATUITO = 3;
const LIMITE_INDIVIDUAL = 50;

async function getOrgContext(userId) {
  try {
    const rows = await d1Query("SELECT org_id FROM users WHERE id=?", [userId]);
    const orgId = rows?.[0]?.org_id || null;
    if (!orgId) return { orgId: null, maxPac: null };
    const org = await d1Query("SELECT ativo, max_pacientes FROM organizations WHERE id=? AND ativo=1", [orgId]);
    if (org?.[0]) return { orgId, maxPac: org[0].max_pacientes };
    return { orgId: null, maxPac: null };
  } catch {
    return { orgId: null, maxPac: null };
  }
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { orgId } = await getOrgContext(userId);

    let rows;
    if (orgId) {
      const members = await d1Query("SELECT user_id FROM org_members WHERE org_id=? AND ativo!=0", [orgId]);
      const ids = (members || []).map((m) => m.user_id);
      if (!ids.length) return Response.json({ patients: [] });
      rows = await d1Query(
        `SELECT * FROM patients WHERE user_id IN (${ids.map(() => "?").join(",")}) ORDER BY created_at DESC`,
        ids
      );
    } else {
      rows = await d1Query("SELECT * FROM patients WHERE user_id=? ORDER BY created_at DESC", [userId]);
    }

    const patients = (rows || []).map((row) => decryptPatient({ ...row, nome: row.nome || row.name || "" }));
    return Response.json({ patients });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const planoInfo = await getPlanoUsuario(userId);
    const { orgId, maxPac } = await getOrgContext(userId);

    if (!planoInfo.free_beta && !planoInfo.is_admin) {
      if (planoInfo.plano === "gratuito") {
        const count = await d1Query("SELECT COUNT(*) as total FROM patients WHERE user_id=?", [userId]);
        if ((count?.[0]?.total || 0) >= LIMITE_GRATUITO) {
          return Response.json(
            {
              error: "limite_atingido",
              message: `Plano gratuito: até ${LIMITE_GRATUITO} pacientes. Faça upgrade para continuar.`,
              upgrade_url: "/planos",
              limite: LIMITE_GRATUITO,
            },
            { status: 403 }
          );
        }
      } else if (planoInfo.plano === "pro") {
        const count = await d1Query("SELECT COUNT(*) as total FROM patients WHERE user_id=?", [userId]);
        if ((count?.[0]?.total || 0) >= LIMITE_INDIVIDUAL) {
          return Response.json(
            {
              error: "limite_atingido",
              message: `Limite de ${LIMITE_INDIVIDUAL} pacientes atingido no plano Profissional.`,
              upgrade_url: "/planos",
            },
            { status: 403 }
          );
        }
      } else if (orgId && maxPac) {
        const members = await d1Query("SELECT user_id FROM org_members WHERE org_id=?", [orgId]);
        const ids = (members || []).map((m) => m.user_id);
        if (ids.length) {
          const count = await d1Query(
            `SELECT COUNT(*) as total FROM patients WHERE user_id IN (${ids.map(() => "?").join(",")})`,
            ids
          );
          if ((count?.[0]?.total || 0) >= maxPac) {
            return Response.json(
              { error: "limite_atingido", message: `Limite de ${maxPac} pacientes atingido.` },
              { status: 403 }
            );
          }
        }
      }
    }

    const raw = await request.json();
    if (!raw.nome?.trim()) return Response.json({ error: "Nome obrigatório" }, { status: 400 });
    const e = encryptPatient(raw);

    const result = await d1Query(
      `INSERT INTO patients (user_id,nome,name,data_nascimento,diagnostico,responsavel,escola,medicamentos,objetivos_terapeuticos,observacoes,anexos,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime('now')) RETURNING id`,
      [
        userId,
        e.nome,
        e.nome,
        e.data_nascimento || null,
        e.diagnostico || null,
        e.responsavel || null,
        e.escola || null,
        e.medicamentos || null,
        e.objetivos_terapeuticos || null,
        e.observacoes || null,
        "[]",
      ]
    );
    return Response.json({ success: true, id: result?.[0]?.id });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const raw = await request.json();
    if (!raw.id) return Response.json({ error: "ID obrigatório" }, { status: 400 });
    const e = encryptPatient(raw);
    if (!(await getAccessiblePatient(raw.id, userId))) {
      return Response.json({ error: "Paciente não encontrado" }, { status: 404 });
    }
    await d1Query(
      `UPDATE patients SET nome=?,name=?,data_nascimento=?,diagnostico=?,responsavel=?,escola=?,medicamentos=?,objetivos_terapeuticos=?,observacoes=?,updated_at=datetime('now')
       WHERE id=?`,
      [
        e.nome,
        e.nome,
        e.data_nascimento || null,
        e.diagnostico || null,
        e.responsavel || null,
        e.escola || null,
        e.medicamentos || null,
        e.objetivos_terapeuticos || null,
        e.observacoes || null,
        raw.id,
      ]
    );
    return Response.json({ success: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return Response.json({ error: "ID obrigatório" }, { status: 400 });
    await d1Query("DELETE FROM patients WHERE id=? AND user_id=?", [id, userId]);
    return Response.json({ success: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
