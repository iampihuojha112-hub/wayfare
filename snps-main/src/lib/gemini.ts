import "server-only";

/**
 * Gemini client — a thin, dependency-free wrapper over the Generative Language
 * REST API. Every call is best-effort: on a missing key, bad key, network
 * error or timeout it returns `null`, and callers fall back to the
 * deterministic engine. This keeps the app fully functional with or without AI.
 */

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-2.0-flash";
const TIMEOUT_MS = 15000;

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
}

function model(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

interface GeminiOptions {
  system?: string;
  temperature?: number;
  maxOutputTokens?: number;
}

/** Single-prompt generation. Returns trimmed text, or null on any failure. */
export async function geminiGenerate(
  prompt: string,
  opts: GeminiOptions = {},
): Promise<string | null> {
  return geminiChat([{ role: "user", text: prompt }], opts);
}

/** Multi-turn chat. Returns the model's reply text, or null on any failure. */
export async function geminiChat(
  turns: ChatTurn[],
  opts: GeminiOptions = {},
): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const body: Record<string, unknown> = {
      contents: turns.map((t) => ({
        role: t.role,
        parts: [{ text: t.text }],
      })),
      generationConfig: {
        temperature: opts.temperature ?? 0.7,
        maxOutputTokens: opts.maxOutputTokens ?? 600,
      },
    };
    if (opts.system) {
      body.systemInstruction = { parts: [{ text: opts.system }] };
    }

    const res = await fetch(
      `${ENDPOINT}/${model()}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
      },
    );

    if (!res.ok) {
      // 400/401/403 → bad key; 429 → quota. Caller falls back silently.
      return null;
    }

    const json = await res.json();
    const text: string | undefined =
      json?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("")
        .trim();
    return text && text.length > 0 ? text : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
