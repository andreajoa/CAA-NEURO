import { auth } from "@clerk/nextjs/server";
import { completeJson } from "../../../lib/aiGateway";
import { conjugateCaaOffline } from "../../../lib/caaGrammar";

export const runtime = "nodejs";

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const words = Array.isArray(body.words)
      ? body.words.map((w) => String(w || "").trim()).filter(Boolean).slice(0, 12)
      : [];
    const lang = String(body.lang || "pt-BR");

    if (!words.length) {
      return Response.json({ natural: "", provider: "empty" });
    }

    const offline = conjugateCaaOffline(words);
    if (words.length === 1) {
      return Response.json({ natural: words[0], provider: "single" });
    }

    const systemPrompt =
      "Você é um motor de conjugação natural para Comunicação Aumentativa e Alternativa (CAA). Converta pictogramas telegráficos em UMA única frase natural, educada e fiel à intenção exata do usuário, sem inventar palavras fora do contexto. Responda estritamente em JSON: {\"natural\": \"frase\"}.";

    const userPrompt = `Idioma desejado: ${lang}
Cards tocados pelo usuário (na ordem): ${JSON.stringify(words)}

Transforme em uma frase natural curta em ${lang}. Exemplo: ["Eu","Querer","Água"] -> {"natural":"Eu quero água, por favor."}`;

    const res = await completeJson({
      systemPrompt,
      userPrompt,
      maxTokens: 120,
      fallbackData: { natural: offline },
    });

    return Response.json({
      natural: String(res.data?.natural || offline).trim(),
      provider: res.provider,
    });
  } catch {
    return Response.json({ natural: "", provider: "error" });
  }
}
