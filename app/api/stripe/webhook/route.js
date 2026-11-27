import Stripe from "stripe";
import { d1Query } from "../../../../lib/d1";
import { ensureV2Schema } from "../../../../lib/migrations";

export const runtime = "nodejs";

function computeExpiry(subscriptionPeriodEnd, interval = "monthly") {
  if (subscriptionPeriodEnd && Number.isFinite(Number(subscriptionPeriodEnd))) {
    return new Date(Number(subscriptionPeriodEnd) * 1000).toISOString();
  }
  const expira = new Date();
  if (interval === "yearly") expira.setFullYear(expira.getFullYear() + 1);
  else expira.setMonth(expira.getMonth() + 1);
  return expira.toISOString();
}

async function activatePlan(metadata = {}, extras = {}) {
  const userId = metadata.userId;
  if (!userId) return;

  await ensureV2Schema();

  const plano = metadata.plano || "individual";
  const maxProf = Number.parseInt(metadata.max_prof || "1", 10);
  const maxPac = Number.parseInt(metadata.max_pac || "50", 10);
  const expiraIso = computeExpiry(extras.periodEnd, metadata.interval);
  const customerId = extras.customerId || null;

  if (plano === "individual" || plano === "familia") {
    const dbPlano = plano === "familia" ? "familia" : "pro";
    await d1Query(
      `INSERT INTO users (id, plano, plano_expira, stripe_customer_id) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET plano=?, plano_expira=?, stripe_customer_id=COALESCE(?, stripe_customer_id)`,
      [userId, dbPlano, expiraIso, customerId, dbPlano, expiraIso, customerId]
    );
    return;
  }

  let membership = await d1Query(
    "SELECT org_id FROM org_members WHERE user_id=? AND role='admin' LIMIT 1",
    [userId]
  );

  let orgId = membership?.[0]?.org_id;
  if (!orgId) {
    const created = await d1Query(
      `INSERT INTO organizations (nome, tipo, plano, ativo, max_profissionais, max_pacientes, created_at)
       VALUES (?, ?, ?, 1, ?, ?, datetime('now')) RETURNING id`,
      [
        plano === "instituicao" ? "Minha Instituição" : "Minha Clínica",
        plano === "instituicao" ? "instituicao" : "clinica",
        plano,
        maxProf,
        maxPac,
      ]
    );
    orgId = created?.[0]?.id;
    if (orgId) {
      await d1Query(
        "INSERT OR IGNORE INTO org_members (org_id, user_id, role, ativo, joined_at) VALUES (?, ?, 'admin', 1, datetime('now'))",
        [orgId, userId]
      );
    }
  } else {
    await d1Query(
      "UPDATE organizations SET plano=?, ativo=1, max_profissionais=?, max_pacientes=? WHERE id=?",
      [plano, maxProf, maxPac, orgId]
    );
  }

  await d1Query(
    `INSERT INTO users (id, plano, plano_expira, org_id, stripe_customer_id) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET plano=?, plano_expira=?, org_id=COALESCE(?, org_id), stripe_customer_id=COALESCE(?, stripe_customer_id)`,
    [userId, plano, expiraIso, orgId || null, customerId, plano, expiraIso, orgId || null, customerId]
  );
}

async function deactivatePlan(metadata = {}) {
  const userId = metadata.userId;
  if (!userId) return;

  await d1Query(
    `INSERT INTO users (id, plano) VALUES (?, 'gratuito')
     ON CONFLICT(id) DO UPDATE SET plano='gratuito', plano_expira=NULL`,
    [userId]
  );
  const membership = await d1Query(
    "SELECT org_id FROM org_members WHERE user_id=? AND role='admin' LIMIT 1",
    [userId]
  );
  if (membership?.length) {
    await d1Query("UPDATE organizations SET ativo=0 WHERE id=?", [membership[0].org_id]);
  }
}

export async function POST(request) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secretKey || !webhookSecret) {
    console.error("Credenciais do webhook Stripe não configuradas");
    return Response.json({ error: "Webhook indisponível" }, { status: 503 });
  }

  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  if (!sig) return Response.json({ error: "Assinatura ausente" }, { status: 400 });

  const stripe = new Stripe(secretKey);
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (e) {
    return Response.json({ error: `Webhook error: ${e.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        await activatePlan(
          { ...session.metadata, userId: session.metadata?.userId || session.client_reference_id },
          { customerId: typeof session.customer === "string" ? session.customer : null }
        );
        break;
      }
      case "invoice.paid": {
        const invoice = event.data.object;
        const subMeta = invoice.subscription_details?.metadata || invoice.parent?.subscription_details?.metadata || {};
        const periodEnd = invoice.lines?.data?.[0]?.period?.end || null;
        if (subMeta?.userId) {
          await activatePlan(subMeta, {
            customerId: typeof invoice.customer === "string" ? invoice.customer : null,
            periodEnd,
          });
        }
        break;
      }
      case "customer.subscription.updated": {
        const subscription = event.data.object;
        if (["active", "trialing"].includes(subscription.status)) {
          await activatePlan(subscription.metadata, {
            customerId: typeof subscription.customer === "string" ? subscription.customer : null,
            periodEnd: subscription.current_period_end,
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        await deactivatePlan(event.data.object.metadata);
        break;
      }
    }
  } catch (e) {
    console.error("Webhook DB error:", e.message);
    return Response.json({ error: "Falha ao processar assinatura" }, { status: 500 });
  }
  return Response.json({ received: true });
}
