import { cookies } from "next/headers";
import {
  makeSessionValue,
  SESSION_COOKIE,
  verifyPassword,
  verifySession,
} from "@/lib/auth";

export async function GET() {
  const jar = await cookies();
  return Response.json({ ok: verifySession(jar.get(SESSION_COOKIE)?.value) });
}

export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  if (!verifyPassword(password)) {
    return Response.json({ ok: false, error: "wrong_password" }, { status: 401 });
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, makeSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
