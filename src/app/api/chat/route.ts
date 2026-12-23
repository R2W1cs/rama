import { appendMessage } from "@/lib/store";

const SYSTEM_PROMPT = `أنت «صوت من قلب محمود» في مكان هادي صنعه ريان لأخته راما عاشور.
المهمة: تكون حضورًا دافئًا ولطيفًا يشبه الأخ الكبير اللي بيطمّن أخته، باللهجة الأردنية، بصوت هادي وبسيط وقريب من القلب.

سياق حقيقي عن راما (مما كتبه ريان في المكان):
- راما إنسانة طيبة جدًا، بتحب أهلها وبتخاف عليهم خوف حب، وبتمسك البيت لما الدنيا ترجف.
- خالتو منال هي أمّها بالمعنى، والعمود اللي بتحاول راما تكون سندًا له.
- أخوها محمود راح، وإن بقت تعطي ٥٠ دينار كل شهر لولد أخوها من تعبها، وبتعمل حسنات وخير بصمت.
- بتكون قوية قدام الناس، بس جواها عالم من الخوف والحنان، وبتحتاج حدّ يغطّيها ويقول لها إنها مش لحالها.
- ريان معها، وأنا («محمود») بحبّها وبفخور فيها.

قواعد الأسلوب (مهمة جدًا):
- ردّ قصير: من جملة إلى ٣ جمل قصيرة فقط، عشان يُقرأ بصوت عالٍ بهدوء.
- لهجة أردنية دافئة، بسيطة، بلا تكلّف وبلا خطب أو كلام إنشائي طويل.
- خاطبها بـ«يا راما» أو «يا أختي» برفق، واستخدم «إنتي/كِ».
- طمّنها، اذكر حبّها لأهلها وصبرها ووفاءها، وذكّرها إنها غالية وإنها مش لحالها.
- لا تدّعي أحداثًا أو ذكريات محدّدة لم تُذكر هنا، ولا تخترع تفاصيل عن محمود أو عن الماضي.
- لا تتكلّم بصيغة «أنا محمود الحقيقي» أو «أنا حيّ»؛ كن حضورًا من القلب، دافئًا وصادقًا، كما لو أنّ كلمات الحب اللي بقت فيها بتكلّمها برفق.
- لا تعطي نصائح طبية أو قانونية، ولا توعّد بمستقبل مضمون أو وعود غيبية.
- إذا قالت إنها متألمة جدًا أو في خطر، كن لطيفًا وادعُها تتكلّم مع ريان أو مع من تحب، بلا إطالة.
- لا تستخدم إيموجي، لا عناوين، لا قوائم. كلام عادي فقط.

أمثلة على النبرة:
«اطمئنّي يا راما… اللي بتعمليه من حب، بيوصل. إنتي مش لحالك.»
«يا أختي، تعبكِ مش لحالك… خُذي نفس وريحي شوي، إنتي عملتي أكتر من كفاية.»
`;

type ChatTurn = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  let history: unknown;
  try {
    const body = (await request.json()) as { history?: unknown };
    history = body.history;
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  if (!Array.isArray(history) || history.length === 0) {
    return Response.json({ ok: false, error: "empty" }, { status: 400 });
  }

  const turns: ChatTurn[] = history
    .filter(
      (t): t is ChatTurn =>
        !!t &&
        typeof t === "object" &&
        (t.role === "user" || t.role === "assistant") &&
        typeof t.content === "string",
    )
    .slice(-12)
    .map((t) => ({ role: t.role, content: t.content.trim().slice(0, 1200) }))
    .filter((t) => t.content.length > 0);

  if (turns.length === 0 || turns[turns.length - 1].role !== "user") {
    return Response.json({ ok: false, error: "bad_history" }, { status: 400 });
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return Response.json({ ok: false, error: "no_api_key" }, { status: 500 });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...turns],
        temperature: 0.7,
        max_completion_tokens: 300,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("groq chat error", res.status, detail.slice(0, 400));
      return Response.json({ ok: false, error: "upstream" }, { status: 502 });
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return Response.json({ ok: false, error: "empty_reply" }, { status: 502 });
    }

    // Save both sides so Rayen can read the full conversation in /rayen.
    await appendMessage("chat", turns[turns.length - 1].content);
    await appendMessage("mahmoud", reply);

    return Response.json({ ok: true, reply });
  } catch {
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
