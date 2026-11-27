import { auth } from "@clerk/nextjs/server";
import Stripe from "stripe";
import { d1Query } from "../../../../lib/d1";
import { ensureV2Schema } from "../../../../lib/migrations";

export const runtime = "nodejs";

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    return Response.json({ error: "Portal de cobrança indisponível" }, { status: 503 });
  }

  try {
    await ensureV2Schema();
    const rows = await d1Query("SELECT stripe_customer_id FROM users WHERE id=? LIMIT 1", [userId]);
    const customerId = rows?.[0]?.stripe_customer_id;

    if (!customerId) {
      return Response.json(
        { error: "Nenhuma assinatura ativa vinculada a esta conta." },
        { status: 404 }
      );
    }

    const stripe = new Stripe(secretKey);
    const origin = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/$/, "");
    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/perfil`,
    });

    return Response.json({ url: portal.url });
  } catch (e) {
    console.error("Stripe portal error:", e.message);
    return Response.json({ error: "Não foi possível abrir o portal de assinatura." }, { status: 500 });
  }
}
