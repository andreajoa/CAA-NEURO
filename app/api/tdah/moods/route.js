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
      "SELECT * FROM tdah_moods WHERE user_id=? ORDER BY created_at DESC LIMIT 80",
      [userId]
    );
    const moods = (rows || []).map((r) => ({
      id: r.id,
      emotion: r.emotion,
      quadrant: r.quadrant || "calmo",
      energy: Number(r.energy) || 3,
      triggers: safeDec(r.triggers),
      note: safeDec(r.note),
      created_at: r.created_at,
    }));
    return Response.json({ moods });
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
    const emotion = String(body.emotion || "").trim().slice(0, 60);
    if (!emotion) {
      return Response.json({ error: "Selecione uma emoção." }, { status: 400 });
    }

    const quadrant = ["calmo", "feliz", "tenso", "exausto"].includes(body.quadrant) ? body.quadrant : "calmo";
    const energyNum = Number(body.energy);
    const energy = Number.isFinite(energyNum) ? Math.min(5, Math.max(1, Math.round(energyNum))) : 3;
    const triggers = String(body.triggers || "").trim().slice(0, 300);
    const note = String(body.note || "").trim().slice(0, 500);

    const inserted = await d1Query(
      `INSERT INTO tdah_moods (user_id, emotion, quadrant, energy, triggers, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now')) RETURNING id`,
      [userId, emotion, quadrant, energy, safeEnc(triggers), safeEnc(note)]
    );

    return Response.json({
      ok: true,
      mood: {
        id: inserted?.[0]?.id,
        emotion,
        quadrant,
        energy,
        triggers,
        note,
        created_at: new Date().toISOString(),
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
    await d1Query("DELETE FROM tdah_moods WHERE id=? AND user_id=?", [id, userId]);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
