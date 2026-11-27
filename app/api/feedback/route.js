import { auth, currentUser } from "@clerk/nextjs/server";
import { d1Query } from "../../../lib/d1";
import { isAdmin } from "../../../lib/admin";
import { ensureV2Schema } from "../../../lib/migrations";
import { checkRateLimit } from "../../../lib/rateLimit";

export const runtime = "nodejs";

const VALID_CATEGORIES = new Set(["bug", "ideia", "confuso", "elogio"]);
const VALID_STATUSES = new Set(["novo", "em_analise", "resolvido"]);

export async function POST(request) {
  const { userId } = await auth();
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const requester = userId || `anon:${forwardedFor || "unknown"}`;

  const rl = await checkRateLimit(requester, "feedback");
  if (!rl.allowed) return Response.json({ error: rl.message }, { status: 429 });

  try {
    await ensureV2Schema();
    const body = await request.json().catch(() => ({}));
    const message = String(body.message || "").trim().slice(0, 2000);
    if (message.length < 3) {
      return Response.json({ error: "Escreva pelo menos 3 caracteres no feedback." }, { status: 400 });
    }

    const category = VALID_CATEGORIES.has(body.category) ? body.category : "ideia";
    const ratingNum = Number(body.rating);
    const rating = Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5 ? Math.round(ratingNum) : null;
    const pagePath = String(body.page_path || "").slice(0, 200);
    const appMode = String(body.app_mode || "").slice(0, 40);
    const ageGroup = String(body.age_group || "").slice(0, 40);
    const userAgent = String(request.headers.get("user-agent") || "").slice(0, 240);

    let email = String(body.email || "").trim().slice(0, 160);
    if (!email && userId) {
      const user = await currentUser().catch(() => null);
      email = user?.emailAddresses?.[0]?.emailAddress || "";
    }

    const inserted = await d1Query(
      `INSERT INTO feedbacks (user_id, user_email, page_path, app_mode, age_group, category, rating, message, user_agent, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'novo', datetime('now')) RETURNING id`,
      [userId || null, email || null, pagePath || null, appMode || null, ageGroup || null, category, rating, message, userAgent]
    );

    return Response.json({ ok: true, id: inserted?.[0]?.id });
  } catch (e) {
    console.error("Feedback POST error:", e.message);
    return Response.json({ error: "Não foi possível salvar o feedback." }, { status: 500 });
  }
}

export async function GET(request) {
  const { userId } = await auth();
  if (!userId || !isAdmin(userId)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureV2Schema();
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const category = url.searchParams.get("category");

    const where = [];
    const params = [];
    if (status && VALID_STATUSES.has(status)) {
      where.push("status = ?");
      params.push(status);
    }
    if (category && VALID_CATEGORIES.has(category)) {
      where.push("category = ?");
      params.push(category);
    }

    const sql = `SELECT * FROM feedbacks ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT 200`;
    const feedbacks = (await d1Query(sql, params)) || [];
    return Response.json({ feedbacks });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { userId } = await auth();
  if (!userId || !isAdmin(userId)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureV2Schema();
    const body = await request.json();
    const id = Number(body.id);
    const status = body.status;
    if (!id || !VALID_STATUSES.has(status)) {
      return Response.json({ error: "Dados inválidos" }, { status: 400 });
    }
    await d1Query("UPDATE feedbacks SET status = ? WHERE id = ?", [status, id]);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
