import crypto from "crypto";

// Painel /dashboard: senha única do dono (só o hash PBKDF2 fica no código; a senha não).
const SALT = "3657483c9447fe9136d1665e77419b68";
const ITER = 210000;
const HASH = "f6adf81e489bfdb8f69532a4b8a128e3805ade718575469ea395a0c8aed154b7";
export const COOKIE = "caa_painel";
const VALIDADE_MS = 7 * 24 * 3600 * 1000;

function chave() {
  const base = process.env.CLERK_SECRET_KEY || process.env.ENCRYPTION_KEY;
  if (!base) throw new Error("sem segredo para assinar a sessão do painel");
  return crypto.createHash("sha256").update(base + "|caa-painel-v1").digest();
}

export function senhaConfere(senha) {
  const h = crypto.pbkdf2Sync(String(senha || ""), Buffer.from(SALT, "hex"), ITER, 32, "sha256");
  return crypto.timingSafeEqual(h, Buffer.from(HASH, "hex"));
}

export function criarSessao() {
  const exp = String(Date.now() + VALIDADE_MS);
  const sig = crypto.createHmac("sha256", chave()).update(exp).digest("hex");
  return `${exp}.${sig}`;
}

export function sessaoValida(valor) {
  if (!valor || !valor.includes(".")) return false;
  const [exp, sig] = valor.split(".");
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const esperado = crypto.createHmac("sha256", chave()).update(exp).digest("hex");
  return sig.length === esperado.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(esperado));
}

export function autorizado(req) {
  try { return sessaoValida(req.cookies.get(COOKIE)?.value); } catch { return false; }
}

let tabela = null;
export function garantirTabela(d1Query) {
  if (!tabela) {
    tabela = (async () => {
      await d1Query(`CREATE TABLE IF NOT EXISTS analytics_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts TEXT NOT NULL DEFAULT (datetime('now')),
        type TEXT NOT NULL, path TEXT, label TEXT, href TEXT, referrer TEXT,
        utm_source TEXT, utm_medium TEXT, utm_campaign TEXT,
        visitor_id TEXT, session_id TEXT, user_id TEXT,
        device TEXT, browser TEXT, country TEXT, duration_ms INTEGER)`);
      await d1Query("CREATE INDEX IF NOT EXISTS idx_ae_ts ON analytics_events(ts)");
      await d1Query("CREATE INDEX IF NOT EXISTS idx_ae_type_ts ON analytics_events(type, ts)");
      await d1Query("CREATE INDEX IF NOT EXISTS idx_ae_user ON analytics_events(user_id, ts)");
    })().catch((e) => { tabela = null; throw e; });
  }
  return tabela;
}
