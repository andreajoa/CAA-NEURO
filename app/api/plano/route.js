import { auth } from "@clerk/nextjs/server";
import { getPlanoUsuario } from "../../../lib/checkPlano";

export const runtime = "nodejs";

export async function GET() {
  const { userId } = await auth();
  const info = await getPlanoUsuario(userId);
  return Response.json(info);
}
