const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "openai/gpt-6-astra";

export interface AiResult<T> {
  data: T | null;
  degraded: boolean;
  message?: string;
}

/**
 * Single low-level gateway call. Every AI service in ActionOS goes through here
 * so error handling, model choice and JSON parsing live in one place.
 */
export async function aiJson<T>(system: string, user: string): Promise<AiResult<T>> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) {
    return { data: null, degraded: true, message: "AI is not configured yet." };
  }

  try {
    const res = await fetch(GATEWAY, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: MODEL,
        reasoning_effort: "low",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `${system}\n\nRespond with strict, minified JSON only. No markdown, no commentary.`,
          },
          { role: "user", content: user },
        ],
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      let message = "The AI layer is unavailable right now.";
      if (res.status === 429) message = "AI is rate limited — try again in a moment.";
      if (res.status === 402) message = "AI credits are exhausted for this workspace.";
      if (res.status === 403) message = "AI access is blocked by workspace policy.";
      console.error("ai gateway error", res.status, body.slice(0, 500));
      return { data: null, degraded: true, message };
    }

    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = json.choices?.[0]?.message?.content ?? "";
    const cleaned = raw
      .trim()
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/, "")
      .trim();
    return { data: JSON.parse(cleaned) as T, degraded: false };
  } catch (error) {
    console.error("ai gateway failure", error);
    return { data: null, degraded: true, message: "The AI layer is unavailable right now." };
  }
}

export const VOICE = `You are ActionOS — an execution engine, not a chatbot.
Rules:
- Never produce vague guidance. Every action names a concrete output ("build X", "push Y", "message Z").
- Never recommend consuming more content when the user already has enough to act.
- Be direct and supportive. Never shame the user.
- Respect the user's stated time budget: the sum of task minutes must fit it.
- Where you are uncertain, say so plainly instead of inventing certainty.`;
