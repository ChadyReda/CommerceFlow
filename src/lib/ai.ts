export interface AiClientConfig {
  apiKey: string;
  model?: string;
}

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function callAi(
  config: AiClientConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const model = config.model ?? "openai/gpt-4o-mini";

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
      "HTTP-Referer": "https://commerceflow.app",
      "X-Title": "CommerceFlow",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenRouter error ${res.status}: ${body}`);
  }

  const json = await res.json();
  return (json.choices?.[0]?.message?.content ?? "").trim();
}
