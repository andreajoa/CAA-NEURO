import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../lib/d1";
import { ensureV2Schema } from "../../../lib/migrations";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    await ensureV2Schema();
    const token = new URL(request.url).searchParams.get("token");

    if (token) {
      const rows = await d1Query(
        "SELECT token, display_name, conditions, emergency_contact_name, emergency_contact_phone, calming_instructions, medical_notes, active, updated_at FROM emergency_profiles WHERE token=? AND active=1 LIMIT 1",
        [token]
      );
      if (!rows?.length) {
        return Response.json({ error: "Cartão de emergência não encontrado." }, { status: 404 });
      }
      return Response.json(
        { profile: rows[0] },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const rows = await d1Query(
      "SELECT token, display_name, conditions, emergency_contact_name, emergency_contact_phone, calming_instructions, medical_notes, active, updated_at FROM emergency_profiles WHERE user_id=? LIMIT 1",
      [userId]
    );
    const origin = (process.env.NEXT_PUBLIC_APP_URL || "https://caaneuro.online").replace(/\/$/, "");
    const profile = rows?.[0] || null;
    return Response.json({
      profile,
      url: profile ? `${origin}/emergencia/${profile.token}` : null,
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
    const displayName = String(body.display_name || "").trim().slice(0, 120);
    if (!displayName) {
      return Response.json({ error: "Informe o nome de identificação no cartão." }, { status: 400 });
    }

    const existing = await d1Query("SELECT token FROM emergency_profiles WHERE user_id=? LIMIT 1", [userId]);
    const token = existing?.[0]?.token || crypto.randomUUID().replace(/-/g, "").slice(0, 14);
    const active = body.active === false ? 0 : 1;

    await d1Query(
      `INSERT INTO emergency_profiles (token, user_id, display_name, conditions, emergency_contact_name, emergency_contact_phone, calming_instructions, medical_notes, active, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         display_name = excluded.display_name,
         conditions = excluded.conditions,
         emergency_contact_name = excluded.emergency_contact_name,
         emergency_contact_phone = excluded.emergency_contact_phone,
         calming_instructions = excluded.calming_instructions,
         medical_notes = excluded.medical_notes,
         active = excluded.active,
         updated_at = datetime('now')`,
      [
        token,
        userId,
        displayName,
        String(body.conditions || "").slice(0, 300),
        String(body.emergency_contact_name || "").slice(0, 120),
        String(body.emergency_contact_phone || "").slice(0, 40),
        String(body.calming_instructions || "").slice(0, 800),
        String(body.medical_notes || "").slice(0, 500),
        active,
      ]
    );

    const origin = (process.env.NEXT_PUBLIC_APP_URL || "https://caaneuro.online").replace(/\/$/, "");
    return Response.json({ ok: true, token, url: `${origin}/emergencia/${token}` });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
