import { buildSystemPrompt } from "@/lib/chat-context";
import type { Lang } from "@/lib/i18n";

export const maxDuration = 60;

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const MAX_TURNS = 12;
const MAX_TURN_CHARS = 4000;
const MAX_TOTAL_CHARS = 16000;
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT = 20;

const requestLog = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (requestLog.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);

  if (recent.length >= RATE_LIMIT) {
    requestLog.set(key, recent);
    return true;
  }

  recent.push(now);
  requestLog.set(key, recent);

  if (requestLog.size > 1000) {
    for (const [entryKey, times] of requestLog) {
      if (times.length === 0 || now - times[times.length - 1] > RATE_WINDOW_MS) {
        requestLog.delete(entryKey);
      }
    }
  }

  return false;
}

function sanitizeMessages(raw: unknown): ChatTurn[] | null {
  if (!Array.isArray(raw)) return null;

  const turns: ChatTurn[] = [];
  let totalChars = 0;

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;

    if ((role !== "user" && role !== "assistant") || typeof content !== "string") continue;

    const trimmed = content.trim();
    if (!trimmed || trimmed.length > MAX_TURN_CHARS) continue;
    if (totalChars + trimmed.length > MAX_TOTAL_CHARS) break;

    totalChars += trimmed.length;
    turns.push({ role, content: trimmed });
  }

  if (turns.length === 0 || turns[turns.length - 1].role !== "user") return null;
  return turns.slice(-MAX_TURNS);
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "local";
}

interface UpstreamPayload {
  choices?: Array<{ message?: { content?: unknown } }>;
  error?: { message?: unknown };
}

export async function POST(request: Request) {
  if (isRateLimited(clientKey(request))) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as
    | { messages?: unknown; lang?: unknown }
    | null;

  const turns = sanitizeMessages(body?.messages);
  if (!turns) {
    return Response.json({ error: "invalid_messages" }, { status: 400 });
  }

  const lang: Lang = body?.lang === "id" ? "id" : "en";
  const apiKey = process.env.API_KEY_ALIBABA;
  const baseUrl = (process.env.AI_BASE_URL ?? "").replace(/\/+$/, "");
  const model = process.env.AI_MODEL ?? "qwen3.8-max";

  if (!apiKey || !baseUrl) {
    console.error("[chat] API_KEY_ALIBABA or AI_BASE_URL is not configured");
    return Response.json({ error: "not_configured" }, { status: 500 });
  }

  const retrievalQuery = turns
    .filter((turn) => turn.role === "user")
    .slice(-3)
    .map((turn) => turn.content)
    .join("\n");
  const systemPrompt = buildSystemPrompt(retrievalQuery, lang);

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...turns],
        temperature: 0.3,
        top_p: 0.9,
        max_tokens: 1400,
        stream: false,
      }),
      signal: AbortSignal.timeout(55_000),
    });

    if (!upstream.ok) {
      const details = await upstream.text().catch(() => "");
      console.error(`[chat] upstream ${upstream.status}: ${details.slice(0, 400)}`);
      return Response.json({ error: "upstream_error" }, { status: 502 });
    }

    const payload = (await upstream.json()) as UpstreamPayload;
    const reply = payload.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      console.error("[chat] upstream returned no text content");
      return Response.json({ error: "empty_reply" }, { status: 502 });
    }

    return Response.json({ reply: reply.trim() });
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown";
    console.error(`[chat] request failed: ${reason}`);
    return Response.json({ error: "request_failed" }, { status: 502 });
  }
}
