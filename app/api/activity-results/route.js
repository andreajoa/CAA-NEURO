import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../lib/d1";
import { ensureV2Schema } from "../../../lib/migrations";
import { getAccessiblePatient } from "../../../lib/patientAccess";

export const runtime = "nodejs";

export async function GET(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const patientId = new URL(request.url).searchParams.get("patient_id");
    if (patientId) {
      const ok = await getAccessiblePatient(patientId, userId);
      if (!ok) return Response.json({ error: "Paciente não encontrado" }, { status: 404 });
      const rows = await d1Query(
        "SELECT * FROM activity_results WHERE patient_id=? ORDER BY created_at DESC LIMIT 40",
        [patientId]
      );
      return Response.json({ results: rows || [] });
    }

    const rows = await d1Query(
      "SELECT * FROM activity_results WHERE user_id=? ORDER BY created_at DESC LIMIT 40",
      [userId]
    );
    return Response.json({ results: rows || [] });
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
    const gameMode = String(body.game_mode || "").trim().slice(0, 40);
    if (!gameMode) return Response.json({ error: "game_mode obrigatório" }, { status: 400 });

    const patientId = body.patient_id ? Number(body.patient_id) : null;
    if (patientId) {
      const ok = await getAccessiblePatient(patientId, userId);
      if (!ok) return Response.json({ error: "Paciente não encontrado" }, { status: 404 });
    }

    const score = Math.max(0, Number(body.score) || 0);
    const total = Math.max(1, Number(body.total) || 1);
    const durationSec = body.duration_sec ? Math.max(1, Number(body.duration_sec)) : null;

    const inserted = await d1Query(
      `INSERT INTO activity_results (user_id, patient_id, game_mode, score, total, duration_sec, created_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now')) RETURNING id`,
      [userId, patientId, gameMode, score, total, durationSec]
    );

    return Response.json({ ok: true, id: inserted?.[0]?.id });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
