import { auth, currentUser } from "@clerk/nextjs/server";
import Stripe from "stripe";
import { BILLING_PLANS, isBillingUiEnabled, resolveStripePriceId } from "../../../../lib/billing";
import { isAdmin } from "../../../../lib/admin";

export const runtime = "nodejs";

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  if (!isBillingUiEnabled() && !isAdmin(userId)) {
    return Response.json(
      { error: "O CAA Neuro está 100% gratuito durante a fase de validação." },
      { status: 403 }
    );
  }

  try {
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!secretKey) {
      return Response.json({ error: "Pagamento temporariamente indisponível" }, { status: 503 });
    }

    const stripe = new Stripe(secretKey);
    const user = await currentUser();
    const email = user?.emailAddresses?.[0]?.emailAddress || "";
    const origin = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/$/, "");
    const body = await request.json().catch(() => ({}));

    const plano = BILLING_PLANS[body.plano] ? body.plano : "individual";
    const interval = body.interval === "yearly" ? "yearly" : "monthly";
    const planCfg = BILLING_PLANS[plano];
    const priceId = resolveStripePriceId(plano, interval);
    const embedded = body.embedded === true;

    if (!priceId) {
      return Response.json({ error: `Preço do plano ${plano} (${interval}) não configurado no Stripe` }, { status: 503 });
    }

    const meta = {
      userId,
      plano,
      interval,
      max_prof: String(planCfg.maxProf),
      max_pac: String(planCfg.maxPac),
    };

    const basePayload = {
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: email || undefined,
      client_reference_id: userId,
      metadata: meta,
      subscription_data: { metadata: meta },
      locale: "pt-BR",
      allow_promotion_codes: true,
    };

    if (embedded) {
      const session = await stripe.checkout.sessions.create({
        ...basePayload,
        ui_mode: "embedded_page",
        return_url: `${origin}/upgrade/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      });
      return Response.json({ clientSecret: session.client_secret });
    }

    const session = await stripe.checkout.sessions.create({
      ...basePayload,
      success_url: `${origin}/upgrade/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/planos`,
    });
    return Response.json({ url: session.url });
  } catch (e) {
    console.error("STRIPE CHECKOUT ERROR:", e.message);
    return Response.json({ error: "Não foi possível iniciar o pagamento" }, { status: 500 });
  }
}
