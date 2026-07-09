// app/api/tutor/route.ts
// المعلّم الذكي — Claude API proxy for moosa.tv
//
// .env:
//   ANTHROPIC_API_KEY=sk-ant-...
//   TUTOR_MODEL=claude-haiku-4-5-20251001
//
// The response is normalized to Anthropic shape:
//   { content: [ { type: "text", text: "..." } ] }
// so the tutor app never needs to change.

import { NextRequest, NextResponse } from "next/server";

const MODEL = process.env.TUTOR_MODEL || "claude-haiku-4-5-20251001";
const MAX_TOKENS = 1000;

// ---- simple in-memory rate limit: 30 req / 5 min per IP ----
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const e = hits.get(ip);
  if (!e || now > e.reset) {
    hits.set(ip, { count: 1, reset: now + 5 * 60 * 1000 });
    return false;
  }
  return ++e.count > 30;
}

// content is either plain text, or an Anthropic-style content-block array
// (the drawing-board feature sends [{type:"image",...}, {type:"text",...}]).
type ContentBlock =
  | { type: "text"; text: string }
  | { type: "image"; source: { type: "base64"; media_type: string; data: string } };
type Msg = { role: string; content: string | ContentBlock[] };

async function callAnthropic(messages: Msg[]) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: MAX_TOKENS, messages }),
  });
  if (!r.ok) throw new Error("anthropic " + r.status + " " + (await r.text()));
  const data = await r.json();
  return (data.content || [])
    .filter((b: any) => b.type === "text")
    .map((b: any) => b.text)
    .join("\n");
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  const messages: Msg[] = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (JSON.stringify(messages).length > 40_000) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }

  try {
    const text = await callAnthropic(messages);
    // Normalize to Anthropic response shape — the app expects this.
    return NextResponse.json({ content: [{ type: "text", text }] });
  } catch (err: any) {
    console.error("tutor proxy error:", err?.message || err);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
