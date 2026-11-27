import { auth } from "@clerk/nextjs/server";
import { d1Query } from "../../../../lib/d1";
import { ensureV2Schema } from "../../../../lib/migrations";

export const runtime = "nodejs";

function safeParseArray(raw) {
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function hydrateTask(row) {
  return {
    id: row.id,
    title: row.title,
    period: row.period || "manha",
    scheduled_time: row.scheduled_time || "",
    duration_min: Number(row.duration_min) || 20,
    energy_level: row.energy_level || "media",
    recurring: row.recurring || "none",
    category: row.category || "rotina",
    steps: safeParseArray(row.steps_json),
    done_dates: safeParseArray(row.done_dates_json),
    created_at: row.created_at,
  };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const rows = await d1Query(
      "SELECT * FROM tdah_tasks WHERE user_id=? ORDER BY CASE period WHEN 'manha' THEN 1 WHEN 'tarde' THEN 2 WHEN 'noite' THEN 3 ELSE 4 END, COALESCE(scheduled_time, '99:99') ASC, created_at ASC",
      [userId]
    );
    return Response.json({ tasks: (rows || []).map(hydrateTask) });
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
    const list = Array.isArray(body.tasks) ? body.tasks : [body];
    const created = [];

    for (const item of list.slice(0, 12)) {
      const title = String(item?.title || "").trim().slice(0, 140);
      if (!title) continue;

      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const period = ["manha", "tarde", "noite", "livre"].includes(item.period) ? item.period : "manha";
      const scheduledTime = String(item.scheduled_time || "").slice(0, 5);
      const durationMin = Math.min(240, Math.max(5, Number(item.duration_min) || 20));
      const energyLevel = ["baixa", "media", "alta"].includes(item.energy_level) ? item.energy_level : "media";
      const recurring = ["none", "daily", "weekdays", "weekly"].includes(item.recurring) ? item.recurring : "none";
      const category = String(item.category || "rotina").slice(0, 32);

      const rawSteps = Array.isArray(item.steps) ? item.steps : [];
      const steps = rawSteps
        .map((s, idx) =>
          typeof s === "string"
            ? { id: `s_${idx}`, text: s.slice(0, 160), done: false }
            : { id: s?.id || `s_${idx}`, text: String(s?.text || "").slice(0, 160), done: Boolean(s?.done) }
        )
        .filter((s) => s.text);

      await d1Query(
        `INSERT INTO tdah_tasks (id, user_id, title, period, scheduled_time, duration_min, energy_level, recurring, steps_json, done_dates_json, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, datetime('now'))`,
        [id, userId, title, period, scheduledTime, durationMin, energyLevel, recurring, JSON.stringify(steps), category]
      );

      created.push({
        id,
        title,
        period,
        scheduled_time: scheduledTime,
        duration_min: durationMin,
        energy_level: energyLevel,
        recurring,
        category,
        steps,
        done_dates: [],
      });
    }

    if (!created.length) {
      return Response.json({ error: "Informe o título da tarefa." }, { status: 400 });
    }

    return Response.json({ ok: true, task: created[0], tasks: created });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureV2Schema();
    const body = await request.json();
    const id = String(body.id || "").trim();
    if (!id) return Response.json({ error: "ID obrigatório" }, { status: 400 });

    const existingRows = await d1Query("SELECT * FROM tdah_tasks WHERE id=? AND user_id=?", [id, userId]);
    if (!existingRows?.length) {
      return Response.json({ error: "Tarefa não encontrada" }, { status: 404 });
    }
    const current = hydrateTask(existingRows[0]);

    let doneDates = current.done_dates;
    if (body.toggle_date) {
      const dateStr = String(body.toggle_date).slice(0, 10);
      if (doneDates.includes(dateStr)) {
        doneDates = doneDates.filter((d) => d !== dateStr);
      } else {
        doneDates = [...doneDates, dateStr].slice(-60);
      }
    } else if (Array.isArray(body.done_dates)) {
      doneDates = body.done_dates.slice(-60);
    }

    let steps = current.steps;
    if (body.toggle_step_id) {
      steps = steps.map((s) => (s.id === body.toggle_step_id ? { ...s, done: !s.done } : s));
    } else if (Array.isArray(body.steps)) {
      steps = body.steps;
    }

    const title = body.title !== undefined ? String(body.title).trim().slice(0, 140) || current.title : current.title;
    const period = ["manha", "tarde", "noite", "livre"].includes(body.period) ? body.period : current.period;
    const scheduledTime = body.scheduled_time !== undefined ? String(body.scheduled_time).slice(0, 5) : current.scheduled_time;
    const durationMin = body.duration_min !== undefined ? Math.min(240, Math.max(5, Number(body.duration_min) || 20)) : current.duration_min;
    const energyLevel = ["baixa", "media", "alta"].includes(body.energy_level) ? body.energy_level : current.energy_level;
    const recurring = ["none", "daily", "weekdays", "weekly"].includes(body.recurring) ? body.recurring : current.recurring;

    await d1Query(
      `UPDATE tdah_tasks
       SET title=?, period=?, scheduled_time=?, duration_min=?, energy_level=?, recurring=?, steps_json=?, done_dates_json=?
       WHERE id=? AND user_id=?`,
      [title, period, scheduledTime, durationMin, energyLevel, recurring, JSON.stringify(steps), JSON.stringify(doneDates), id, userId]
    );

    return Response.json({
      ok: true,
      task: {
        ...current,
        title,
        period,
        scheduled_time: scheduledTime,
        duration_min: durationMin,
        energy_level: energyLevel,
        recurring,
        steps,
        done_dates: doneDates,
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
    await d1Query("DELETE FROM tdah_tasks WHERE id=? AND user_id=?", [id, userId]);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
