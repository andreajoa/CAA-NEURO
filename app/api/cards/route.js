import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { d1Query } from "../../../lib/d1";

export const runtime = "nodejs";

function extractLogicalId(dbId, userId, boardKey) {
  const prefix = `${userId}:${boardKey}:`;
  if (typeof dbId === "string" && dbId.startsWith(prefix)) {
    return dbId.slice(prefix.length);
  }
  return dbId;
}

function makeScopedId(rawId, userId, boardKey, idx) {
  const base = String(rawId || `card-${idx}-${crypto.randomUUID().slice(0, 8)}`).trim();
  const prefix = `${userId}:${boardKey}:`;
  return base.startsWith(prefix) ? base : `${prefix}${base}`;
}

export async function GET(req) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const profile = searchParams.get("profile") || "infantil";
  const level = searchParams.get("level") || "emergente";
  const boardKey = `${profile}-${level}`;

  const userRows = await d1Query(
    "SELECT * FROM cards WHERE user_id = ? AND card_key = ? ORDER BY COALESCE(position_index, 9999), created_at ASC",
    [userId, boardKey]
  );

  if (userRows?.length) {
    const cards = userRows.map((c) => ({
      id: extractLogicalId(c.id, userId, boardKey),
      label: c.label,
      image: c.image_url || "",
      image_url: c.image_url || "",
      cat: c.category || "core",
      category: c.category || "core",
      position_index: c.position_index,
    }));
    return NextResponse.json({ cards, source: "user" });
  }

  const adminKey = boardKey.replace("-", "_");
  const defaults = await d1Query(
    "SELECT cards FROM admin_defaults WHERE key = ? LIMIT 1",
    [adminKey]
  );

  let cards = [];
  if (defaults?.length) {
    try {
      cards = JSON.parse(defaults[0].cards || "[]");
    } catch {
      cards = [];
    }
  }

  return NextResponse.json({ cards, source: cards.length ? "admin_default" : "empty" });
}

export async function POST(req) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const profile = body.profile || "infantil";
  const level = body.level || "emergente";
  const boardKey = `${profile}-${level}`;
  const cards = Array.isArray(body.cards) ? body.cards.slice(0, 200) : [];

  const seenIds = new Set();
  const prepared = cards.map((card, i) => {
    let rawId = String(card.id || crypto.randomUUID()).trim();
    if (seenIds.has(rawId)) rawId = `${rawId}-${i}`;
    seenIds.add(rawId);
    return {
      dbId: makeScopedId(rawId, userId, boardKey, i),
      label: String(card.label || "").slice(0, 120),
      imageUrl: String(card.image || card.image_url || "").slice(0, 1000),
      category: String(card.cat || card.category || "core").slice(0, 40),
      positionIndex: card.position_index ?? i,
    };
  });

  await d1Query("DELETE FROM cards WHERE user_id = ? AND card_key = ?", [userId, boardKey]);

  const chunkSize = 15;
  for (let start = 0; start < prepared.length; start += chunkSize) {
    const chunk = prepared.slice(start, start + chunkSize);
    const placeholders = chunk.map(() => "(?, ?, ?, ?, ?, ?, ?)").join(", ");
    const params = [];
    for (const item of chunk) {
      params.push(
        item.dbId,
        userId,
        boardKey,
        item.label,
        item.imageUrl,
        item.category,
        item.positionIndex
      );
    }
    await d1Query(
      `INSERT OR REPLACE INTO cards (id, user_id, card_key, label, image_url, category, position_index) VALUES ${placeholders}`,
      params
    );
  }

  return NextResponse.json({ ok: true, count: prepared.length });
}
