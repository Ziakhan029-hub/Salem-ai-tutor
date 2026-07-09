// app/api/tutor/route.ts
// المعلّم الذكي — Gemini API proxy for moosa.tv
//
// .env:
//   GEMINI_API_KEY=AIza...
//   TUTOR_MODEL=gemini-3.1-flash-lite
//
// The response is normalized to Anthropic shape:
//   { content: [ { type: "text", text: "..." } ] }
// so the tutor app never needs to change.

import { NextRequest, NextResponse } from "next/server";

const MODEL = process.env.TUTOR_MODEL || "gemini-3.1-flash-lite";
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

// Anthropic-style message content → Gemini "parts" (text + inline images)
function contentToGeminiParts(content: string | ContentBlock[]) {
  if (typeof content === "string") return [{ text: content }];
  return content
    .map((b: any) => {
      if (typeof b === "string") return { text: b };
      if (b?.type === "image" && b?.source?.type === "base64") {
        return { inlineData: { mimeType: b.source.media_type, data: b.source.data } };
      }
      return { text: b?.text ?? "" };
    })
    .filter((p: any) => p.inlineData || p.text);
}

async function callGemini(messages: Msg[]) {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: contentToGeminiParts(m.content),
  }));
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    MODEL + ":generateContent?key=" + process.env.GEMINI_API_KEY;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        maxOutputTokens: MAX_TOKENS * 8,
        temperature: 0.7,
        // 2.5-flash spends most of the token budget "thinking" by default,
        // which can leave the visible answer empty — turn it off.
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });
  if (!r.ok) throw new Error("gemini " + r.status + " " + (await r.text()));
  const data = await r.json();
  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts ?? [])
    .map((p: any) => p?.text ?? "")
    .join("");
  if (!text) throw new Error("gemini empty response (finishReason: " + (cand?.finishReason ?? "none") + ")");
  return text;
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
    const text = await callGemini(messages);
    // Normalize to Anthropic response shape — the app expects this.
    return NextResponse.json({ content: [{ type: "text", text }] });
  } catch (err: any) {
    console.error("tutor proxy error:", err?.message || err);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
