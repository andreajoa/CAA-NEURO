import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../lib/d1";
import { ensureV2Schema } from "../../../lib/migrations";
import { encrypt, decrypt } from "../../lib/crypto";

export const runtime = "nodejs";

function safeEncrypt(value) {
  if (!value) return null;
  try {
    return encrypt(String(value));
  } catch {
    return String(value);
  }
}

function safeDecrypt(value) {
  if (!value) return "";
  try {
    return decrypt(value);
  } catch {
    return value;
  }
}

export async function GET(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const patientId = new URL(request.url).searchParams.get("patient_id");
    const rows = patientId
      ? await d1Query(
          "SELECT * FROM aba_diary WHERE user_id=? AND patient_id=? ORDER BY occurred_at DESC, created_at DESC LIMIT 100",
          [userId, patientId]
        )
      : await d1Query(
          "SELECT * FROM aba_diary WHERE user_id=? ORDER BY occurred_at DESC, created_at DESC LIMIT 100",
          [userId]
        );

    const entries = (rows || []).map((row) => ({
      id: row.id,
      patient_id: row.patient_id,
      occurred_at: row.occurred_at,
      antecedent: safeDecrypt(row.antecedent),
      behavior: safeDecrypt(row.behavior),
      consequence: safeDecrypt(row.consequence),
      calming_strategy: safeDecrypt(row.calming_strategy),
      intensity: row.intensity,
      mood: row.mood || "",
      created_at: row.created_at,
    }));

    return Response.json({ entries });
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
    const behavior = String(body.behavior || "").trim();
    if (!behavior) {
      return Response.json({ error: "Descreva o comportamento ou episódio observado." }, { status: 400 });
    }

    const intensityNum = Number(body.intensity);
    const intensity = Number.isFinite(intensityNum) ? Math.min(5, Math.max(1, Math.round(intensityNum))) : 3;
    const occurredAt = String(body.occurred_at || new Date().toISOString()).slice(0, 32);

    const inserted = await d1Query(
      `INSERT INTO aba_diary (user_id, patient_id, occurred_at, antecedent, behavior, consequence, calming_strategy, intensity, mood, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now')) RETURNING id`,
      [
        userId,
        body.patient_id ? Number(body.patient_id) : null,
        occurredAt,
        safeEncrypt(String(body.antecedent || "").slice(0, 800)),
        safeEncrypt(behavior.slice(0, 800)),
        safeEncrypt(String(body.consequence || "").slice(0, 800)),
        safeEncrypt(String(body.calming_strategy || "").slice(0, 800)),
        intensity,
        String(body.mood || "").slice(0, 40),
      ]
    );

    return Response.json({ ok: true, id: inserted?.[0]?.id });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return Response.json({ error: "ID obrigatório" }, { status: 400 });
    await d1Query("DELETE FROM aba_diary WHERE id=? AND user_id=?", [id, userId]);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
