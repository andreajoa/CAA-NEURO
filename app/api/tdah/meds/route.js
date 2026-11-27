import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../../lib/d1";
import { ensureV2Schema } from "../../../../lib/migrations";
import { encrypt, decrypt } from "../../../lib/crypto";

export const runtime = "nodejs";

function safeEnc(v) {
  if (!v) return "";
  try {
    return encrypt(String(v));
  } catch {
    return String(v);
  }
}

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

  try {
    await ensureV2Schema();
    const rows = await d1Query(
      "SELECT * FROM tdah_meds WHERE user_id=? ORDER BY taken_at DESC, created_at DESC LIMIT 60",
      [userId]
    );
    const meds = (rows || []).map((r) => ({
      id: r.id,
      med_name: safeDec(r.med_name),
      dose: safeDec(r.dose),
      taken_at: r.taken_at,
      onset_min: Number(r.onset_min) || 30,
      peak_min: Number(r.peak_min) || 150,
      duration_min: Number(r.duration_min) || 480,
      notes: safeDec(r.notes),
      created_at: r.created_at,
    }));
    return Response.json({ meds });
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
    const medName = String(body.med_name || "").trim().slice(0, 80);
    if (!medName) {
      return Response.json({ error: "Informe o nome da medicação." }, { status: 400 });
    }

    const dose = String(body.dose || "").trim().slice(0, 40);
    const takenAt = String(body.taken_at || new Date().toISOString()).slice(0, 32);
    const onsetMin = Math.min(240, Math.max(5, Number(body.onset_min) || 30));
    const peakMin = Math.min(720, Math.max(onsetMin, Number(body.peak_min) || 150));
    const durationMin = Math.min(1440, Math.max(60, Number(body.duration_min) || 480));
    const notes = String(body.notes || "").trim().slice(0, 400);

    const inserted = await d1Query(
      `INSERT INTO tdah_meds (user_id, med_name, dose, taken_at, onset_min, peak_min, duration_min, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now')) RETURNING id`,
      [userId, safeEnc(medName), safeEnc(dose), takenAt, onsetMin, peakMin, durationMin, safeEnc(notes)]
    );

    return Response.json({
      ok: true,
      med: {
        id: inserted?.[0]?.id,
        med_name: medName,
        dose,
        taken_at: takenAt,
        onset_min: onsetMin,
        peak_min: peakMin,
        duration_min: durationMin,
        notes,
      },
    });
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
    await d1Query("DELETE FROM tdah_meds WHERE id=? AND user_id=?", [id, userId]);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
