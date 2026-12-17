import { auth, clerkClient } from "@clerk/nextjs/server";
import { d1Query } from "../../../../lib/d1";

export const runtime = "nodejs";

// Exclusão da conta pelo próprio usuário (exigência do Google Play e direito da LGPD, art. 18).
const TABELAS = [
  "sessions",
  "patients",
  "cards",
  "shared_boards",
  "images",
  "user_prefs",
  "org_members",
  "agenda",
  "feedbacks",
  "aba_diary",
  "emergency_profiles",
  "usage_quotas",
  "tdah_tasks",
  "tdah_meds",
  "tdah_moods",
  "activity_results",
  "dino_profiles",
  "rate_limits",
  "app_logs",
];

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Entre na sua conta para excluir." }, { status: 401 });

  let body = {};
  try {
    body = await request.json();
  } catch {}
  if (String(body?.confirmacao || "").trim().toUpperCase() !== "EXCLUIR") {
    return Response.json({ error: "Digite EXCLUIR para confirmar." }, { status: 400 });
  }

  const falhas = [];
  for (const t of TABELAS) {
    try {
      await d1Query(`DELETE FROM ${t} WHERE user_id = ?`, [userId]);
    } catch (e) {
      // Tabela pode não existir em bancos antigos; seguimos com as demais.
      if (!/no such table/i.test(e?.message || "")) falhas.push(t);
    }
  }
  try {
    await d1Query("DELETE FROM users WHERE id = ? OR user_id = ?", [userId, userId]);
  } catch {
    falhas.push("users");
  }
  try {
    await d1Query("INSERT INTO audit_logs (user_id, acao, recurso, detalhes) VALUES (?, ?, ?, ?)", [
      userId,
      "conta_excluida",
      "account",
      falhas.length ? `pendente: ${falhas.join(",")}` : "ok",
    ]);
  } catch {}

  try {
    const client = await clerkClient();
    await client.users.deleteUser(userId);
  } catch (e) {
    return Response.json(
      { error: "Seus dados foram apagados, mas não consegui fechar o login. Escreva para privacidade@caaneuro.online." },
      { status: 500 }
    );
  }

  return Response.json({ ok: true, pendentes: falhas });
}
