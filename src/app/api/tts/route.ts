export async function POST(request: Request) {
  let input: unknown;
  try {
    const body = (await request.json()) as { input?: unknown };
    input = body.input;
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  if (typeof input !== "string" || !input.trim()) {
    return Response.json({ ok: false, error: "empty" }, { status: 400 });
  }
  const text = input.trim().slice(0, 600);

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return Response.json({ ok: false, error: "no_api_key" }, { status: 500 });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "canopylabs/orpheus-arabic-saudi",
        voice: "abdullah",
        response_format: "wav",
        input: text,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("groq tts error", res.status, detail.slice(0, 400));
      return Response.json({ ok: false, error: "upstream" }, { status: 502 });
    }

    const buffer = await res.arrayBuffer();
    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
