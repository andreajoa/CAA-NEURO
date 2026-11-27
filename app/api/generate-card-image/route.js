import { auth } from "@clerk/nextjs/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { d1Query } from "../../../lib/d1";
import { getPlanoUsuario, podeUsarIA } from "../../../lib/checkPlano";
import { checkRateLimit } from "../../../lib/rateLimit";
import { consumeQuota } from "../../../lib/quotas";

export const runtime = "nodejs";

function getR2Client() {
  if (!process.env.R2_ENDPOINT || !process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) {
    return null;
  }
  return new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true,
  });
}

async function persistToR2(remoteUrl, userId, descricao) {
  const client = getR2Client();
  if (!client || !process.env.R2_BUCKET_NAME) return remoteUrl;

  try {
    const imgRes = await fetch(remoteUrl, { signal: AbortSignal.timeout(15000) });
    if (!imgRes.ok) return remoteUrl;
    const contentType = imgRes.headers.get("content-type") || "image/png";
    const ext = contentType.includes("webp") ? "webp" : contentType.includes("jpeg") ? "jpg" : "png";
    const buffer = Buffer.from(await imgRes.arrayBuffer());
    const key = `users/${userId}/images/ai-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    await client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        Metadata: { label: encodeURIComponent(String(descricao).slice(0, 80)), source: "fal-ai" },
      })
    );

    return `/api/images/file?key=${encodeURIComponent(key)}`;
  } catch (e) {
    console.error("R2 persist warning:", e.message);
    return remoteUrl;
  }
}

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await checkRateLimit(userId, "generate-card-image");
  if (!rl.allowed) return Response.json({ error: rl.message }, { status: 429 });

  try {
    const planoInfo = await getPlanoUsuario(userId);
    if (!podeUsarIA(planoInfo)) {
      return Response.json(
        {
          error: "geração_bloqueada",
          message: "Geração de imagens disponível apenas nos planos pagos.",
          upgrade_url: "/planos",
        },
        { status: 403 }
      );
    }

    const quota = await consumeQuota(userId, "fal-image");
    if (!quota.allowed) {
      return Response.json({ error: quota.message, quota_exceeded: true }, { status: 429 });
    }

    if (!process.env.FAL_API_KEY) {
      return Response.json({ error: "Serviço de geração de imagens não configurado." }, { status: 503 });
    }

    const { descricao, estilo } = await request.json();
    if (!descricao?.trim()) return Response.json({ error: "Descrição obrigatória" }, { status: 400 });

    const cleanDesc = String(descricao).trim().slice(0, 200);
    const estiloPrompt =
      estilo === "realista"
        ? "realistic photo, clean white background, centered object"
        : "flat illustration, pictogram style, AAC communication card, simple shapes, bold outlines, white background, child-friendly, colorful";

    const prompt = `${estiloPrompt}, ${cleanDesc}, suitable for augmentative and alternative communication (AAC), high contrast, clear and simple`;

    const response = await fetch("https://fal.run/fal-ai/flux/schnell", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${process.env.FAL_API_KEY}`,
      },
      body: JSON.stringify({
        prompt,
        image_size: "square",
        num_inference_steps: 4,
        num_images: 1,
        enable_safety_checker: true,
      }),
    });

    const data = await response.json();
    if (!response.ok) return Response.json({ error: data.detail || "Erro na geração" }, { status: 500 });

    const tempUrl = data.images?.[0]?.url;
    if (!tempUrl) return Response.json({ error: "Imagem não gerada" }, { status: 500 });

    const permanentUrl = await persistToR2(tempUrl, userId, cleanDesc);

    await d1Query(
      "INSERT INTO images (user_id, url, nome, fonte, created_at) VALUES (?,?,?,?,datetime('now'))",
      [userId, permanentUrl, cleanDesc, "fal-ai"]
    ).catch(() => {});

    return Response.json({
      success: true,
      url: permanentUrl,
      descricao: cleanDesc,
      quota_remaining: quota.remaining,
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
