// local-server.js — المعلّم الذكي laptop test server (zero dependencies)
//
// Run Salem on your laptop with Gemini (free tier, no billing needed):
//   1. Get a key at https://aistudio.google.com/apikey
//   2. GEMINI_API_KEY=AIza... node local-server.js
//
// Then open: http://localhost:3000
// (index.html must be in this same folder with
//  API_ENDPOINT = "/api/tutor")
//
// Optional env vars:
//   TUTOR_MODEL=gemini-3.1-flash-lite   PORT=3000

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const MODEL = process.env.TUTOR_MODEL || "gemini-3.1-flash-lite";
const HTML = path.join(__dirname, "index.html");

// Anthropic-style message content → Gemini "parts" (text + inline images)
function contentToGeminiParts(content) {
  if (typeof content === "string") return [{ text: content }];
  if (Array.isArray(content)) {
    return content
      .map((b) => {
        if (typeof b === "string") return { text: b };
        if (b?.type === "image" && b?.source?.type === "base64") {
          return { inlineData: { mimeType: b.source.media_type, data: b.source.data } };
        }
        return { text: b?.text ?? "" };
      })
      .filter((p) => p.inlineData || p.text);
  }
  return [{ text: String(content ?? "") }];
}

async function proxyToGemini(messages) {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: contentToGeminiParts(m.content),
  }));
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    MODEL + ":generateContent?key=" + GEMINI_API_KEY;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        maxOutputTokens: 8000,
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
    .map((p) => p?.text ?? "")
    .join("");
  if (!text) throw new Error("gemini empty response (finishReason: " + (cand?.finishReason ?? "none") + ")");
  // Normalize to Anthropic shape the app expects
  return { content: [{ type: "text", text }] };
}

const server = http.createServer((req, res) => {
  // Support CORS for easy browser/local testing (e.g. from file:// or other origins/ports)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  // Serve the app
  if (req.method === "GET" && (req.url === "/" || req.url.startsWith("/index"))) {
    fs.readFile(HTML, (err, buf) => {
      if (err) {
        res.writeHead(500).end("index.html not found next to this file");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(buf);
    });
    return;
  }

  // Proxy tutor calls
  if (req.method === "POST" && req.url === "/api/tutor") {
    let body = "";
    req.on("data", (c) => {
      body += c;
      if (body.length > 60_000) req.destroy(); // size guard
    });
    req.on("end", async () => {
      try {
        const parsed = JSON.parse(body);
        const messages = parsed && parsed.messages;
        if (!Array.isArray(messages) || messages.length === 0) {
          res.writeHead(400, { "Content-Type": "application/json" })
             .end(JSON.stringify({ error: "bad_request" }));
          return;
        }
        const out = await proxyToGemini(messages);
        res.writeHead(200, { "Content-Type": "application/json" })
           .end(JSON.stringify(out));
      } catch (err) {
        console.error("proxy error:", err.message);
        res.writeHead(502, { "Content-Type": "application/json" })
           .end(JSON.stringify({ error: "upstream", detail: err.message }));
      }
    });
    return;
  }

  res.writeHead(404).end("not found");
});

server.listen(PORT, () => {
  console.log("");
  console.log("  المعلّم الذكي — local test server");
  console.log("  App:     http://localhost:" + PORT);
  console.log("  Backend: gemini  (model: " + MODEL + ")");
  if (!GEMINI_API_KEY) {
    console.log("");
    console.log("  No GEMINI_API_KEY found — set it before starting:");
    console.log("    GEMINI_API_KEY=AIza... node local-server.js");
    console.log("  Get a free key at: https://aistudio.google.com/apikey");
  }
  console.log("");
});
