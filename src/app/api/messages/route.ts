import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { appendMessage, getMessages } from "@/lib/store";

export async function GET() {
  const jar = await cookies();
  if (!verifySession(jar.get(SESSION_COOKIE)?.value)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const messages = await getMessages();
  return Response.json({ ok: true, messages });
}

export async function POST(request: Request) {
  let kind: unknown;
  let text: unknown;
  try {
    const body = (await request.json()) as { kind?: unknown; text?: unknown };
    kind = body.kind;
    text = body.text;
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  if (kind !== "note" && kind !== "chat") {
    return Response.json({ ok: false, error: "bad_kind" }, { status: 400 });
  }
  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ ok: false, error: "empty" }, { status: 400 });
  }

  try {
    const message = await appendMessage(kind, text);
    return Response.json({ ok: true, message });
  } catch {
    return Response.json({ ok: false, error: "save_failed" }, { status: 500 });
  }
}
