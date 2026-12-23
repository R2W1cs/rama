import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getVisitStats } from "@/lib/visits";

export async function GET() {
  const jar = await cookies();
  if (!verifySession(jar.get(SESSION_COOKIE)?.value)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const stats = await getVisitStats();
  return Response.json({ ok: true, stats });
}
