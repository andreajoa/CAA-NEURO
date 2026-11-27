import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../lib/d1";
import { ensureV2Schema } from "../../../lib/migrations";
import { mergeDinoStates, normalizeDinoState } from "../../../lib/dinoBuddy";

export const runtime = "nodejs";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const rows = await d1Query("SELECT state_json, updated_at FROM dino_profiles WHERE user_id=?", [userId]);
    if (!rows?.length) {
      return Response.json({ state: null });
    }
    let parsed = null;
    try {
      parsed = normalizeDinoState(JSON.parse(rows[0].state_json));
    } catch {
      parsed = null;
    }
    return Response.json({ state: parsed, updated_at: rows[0].updated_at });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const body = await request.json();
    const incoming = body?.state;
    if (!incoming || typeof incoming !== "object") {
      return Response.json({ error: "Estado inválido" }, { status: 400 });
    }

    const serializedCheck = JSON.stringify(incoming);
    if (serializedCheck.length > 16384) {
      return Response.json({ error: "Estado muito grande" }, { status: 413 });
    }

    const existingRows = await d1Query("SELECT state_json FROM dino_profiles WHERE user_id=?", [userId]);
    let merged = normalizeDinoState(incoming);
    if (existingRows?.length) {
      try {
        const cloud = normalizeDinoState(JSON.parse(existingRows[0].state_json));
        merged = mergeDinoStates(cloud, merged);
      } catch {
        // Keep normalized incoming if previous row was malformed
      }
    }

    await d1Query(
      `INSERT INTO dino_profiles (user_id, state_json, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET state_json=excluded.state_json, updated_at=datetime('now')`,
      [userId, JSON.stringify(merged)]
    );

    return Response.json({ ok: true, state: merged });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
