import { auth } from "@clerk/nextjs/server";
import { getDatabase } from "../../../lib/d1";
import { ensureV2Schema } from "../../../lib/migrations";

export const runtime = "nodejs";

export async function GET(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await ensureV2Schema();
    const db = getDatabase(request);
    const row = await db.prepare("SELECT * FROM user_prefs WHERE user_id=?").bind(userId).first();
    return Response.json({
      prefs: row || {
        onboarding_done: 0,
        app_mode: "familia",
        age_group: "crianca",
        neuro_focus: "tea",
        patient_pin: "1234",
      },
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await ensureV2Schema();
    const body = await request.json();
    const onboardingDone =
      body.onboarding_done === undefined ? null : body.onboarding_done ? 1 : 0;

    const cleanPin =
      body.patient_pin !== undefined
        ? String(body.patient_pin).replace(/\D/g, "").slice(0, 6) || "1234"
        : null;

    const a11yJson =
      body.a11y_settings !== undefined
        ? typeof body.a11y_settings === "string"
          ? body.a11y_settings
          : JSON.stringify(body.a11y_settings)
        : null;

    const db = getDatabase(request);
    await db
      .prepare(
        `INSERT INTO user_prefs (
           user_id, onboarding_done, nome_profissional, registro_crfa, profissao, conselho_regional,
           telefone, assinatura_base64, app_mode, age_group, neuro_focus, patient_pin, a11y_settings, updated_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(user_id) DO UPDATE SET
           onboarding_done = CASE WHEN ? IS NULL THEN onboarding_done ELSE excluded.onboarding_done END,
           nome_profissional = COALESCE(excluded.nome_profissional, nome_profissional),
           registro_crfa = COALESCE(excluded.registro_crfa, registro_crfa),
           profissao = COALESCE(excluded.profissao, profissao),
           conselho_regional = COALESCE(excluded.conselho_regional, conselho_regional),
           telefone = COALESCE(excluded.telefone, telefone),
           assinatura_base64 = COALESCE(excluded.assinatura_base64, assinatura_base64),
           app_mode = COALESCE(excluded.app_mode, app_mode),
           age_group = COALESCE(excluded.age_group, age_group),
           neuro_focus = COALESCE(excluded.neuro_focus, neuro_focus),
           patient_pin = COALESCE(excluded.patient_pin, patient_pin),
           a11y_settings = COALESCE(excluded.a11y_settings, a11y_settings),
           updated_at = datetime('now')`
      )
      .bind(
        userId,
        onboardingDone ?? 0,
        body.nome_profissional || null,
        body.registro_crfa || null,
        body.profissao || null,
        body.conselho_regional || null,
        body.telefone || null,
        body.assinatura_base64 || null,
        body.app_mode || null,
        body.age_group || null,
        body.neuro_focus || null,
        cleanPin,
        a11yJson,
        onboardingDone
      )
      .run();
    return Response.json({ success: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
