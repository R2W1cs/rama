import { recordVisit } from "@/lib/visits";

export async function POST(request: Request) {
  let visitorId: unknown;
  try {
    const body = (await request.json()) as { visitorId?: unknown };
    visitorId = body.visitorId;
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (typeof visitorId !== "string" || !visitorId.trim()) {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  try {
    await recordVisit(visitorId);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "save_failed" }, { status: 500 });
  }
}
