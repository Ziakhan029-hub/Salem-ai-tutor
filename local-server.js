// local-server.js — المعلّم الذكي laptop test server (zero dependencies)
//
// Run Salem on your laptop with the Claude API:
//   ANTHROPIC_API_KEY=sk-ant-... node local-server.js
//
// Then open: http://localhost:3000
// (almualim-tutor-agent.html must be in this same folder with
//  API_ENDPOINT = "/api/tutor")
//
// Optional env vars:
//   TUTOR_MODEL=claude-sonnet-4-6   PORT=3000

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
const MODEL = process.env.TUTOR_MODEL || "claude-sonnet-4-6";
const HTML = path.join(__dirname, "almualim-tutor-agent.html");

async function proxyToAnthropic(messages) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 1000, messages }),
  });
  if (!r.ok) throw new Error("anthropic " + r.status + " " + (await r.text()));
  return r.json(); // already in the Anthropic shape the app expects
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
        res.writeHead(500).end("almualim-tutor-agent.html not found next to this file");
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
        const out = await proxyToAnthropic(messages);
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
  console.log("  Backend: anthropic  (model: " + MODEL + ")");
  if (!ANTHROPIC_API_KEY) {
    console.log("");
    console.log("  No ANTHROPIC_API_KEY found — set it before starting:");
    console.log("    ANTHROPIC_API_KEY=sk-ant-... node local-server.js");
  }
  console.log("");
});
