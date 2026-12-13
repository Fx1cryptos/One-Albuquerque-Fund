const DEFAULT_QWEN_MODEL = process.env.QWEN_MODEL_NAME || 'qwen2.5-72b-instruct';

export function isQwenConfigured(): boolean {
  return Boolean(process.env.QWEN_ENDPOINT_URL?.trim());
}

export function getQwenModelName(): string {
  return DEFAULT_QWEN_MODEL;
}

export async function generateWithQwen(params: {
  systemInstruction: string;
  prompt: string;
}): Promise<{ text: string; modelName: string }> {
  const endpointUrl = process.env.QWEN_ENDPOINT_URL?.trim();
  if (!endpointUrl) {
    throw new Error(
      'QWEN_ENDPOINT_URL is not configured. Connect an authorized Qwen / Ollama inference endpoint or select Gemini as your active provider.'
    );
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (process.env.QWEN_API_KEY?.trim()) {
    headers.Authorization = `Bearer ${process.env.QWEN_API_KEY.trim()}`;
  }

  const normalizedEndpoint = endpointUrl.endsWith('/chat/completions')
    ? endpointUrl
    : `${endpointUrl.replace(/\/$/, '')}/v1/chat/completions`;

  const response = await fetch(normalizedEndpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: DEFAULT_QWEN_MODEL,
      messages: [
        { role: 'system', content: params.systemInstruction },
        { role: 'user', content: params.prompt },
      ],
    }),
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(
      `Qwen provider responded with HTTP ${response.status}${bodyText ? `: ${bodyText.slice(0, 180)}` : ''}`
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    message?: { content?: string };
  };

  const text =
    data.choices?.[0]?.message?.content?.trim() ||
    data.message?.content?.trim();

  if (!text) {
    throw new Error('Qwen inference endpoint returned an empty completion.');
  }

  return {
    text,
    modelName: DEFAULT_QWEN_MODEL,
  };
}
