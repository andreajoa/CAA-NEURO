import { NextResponse } from "next/server";
import { COOKIE, criarSessao, senhaConfere } from "../../../../lib/painel";

export const runtime = "nodejs";

const falhas = new Map(); // ip -> {n, ate}; só em memória, nada é gravado

export async function POST(req) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "?";
  const f = falhas.get(ip);
  if (f && f.n >= 8 && f.ate > Date.now()) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde 15 minutos." }, { status: 429 });
  }
  let senha = "";
  try { senha = (await req.json())?.senha || ""; } catch {}
  if (!senhaConfere(senha)) {
    const n = (f && f.ate > Date.now() ? f.n : 0) + 1;
    falhas.set(ip, { n, ate: Date.now() + 15 * 60 * 1000 });
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }
  falhas.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, criarSessao(), {
    httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 7 * 24 * 3600,
  });
  return res;
}
