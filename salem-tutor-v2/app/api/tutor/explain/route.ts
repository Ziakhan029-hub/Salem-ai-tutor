// app/api/tutor/explain/route.ts
// Dedicated explanation route (SRS FR-3.1/3.4/3.5) — separate from the generic
// /api/tutor used by giveProblem/studentSays/handleAnswer, because only
// explanations get RAG-grounded + cached; Socratic dialogue stays live.
//
// Phase 4/5 state: no Supabase yet, so this calls Claude directly with a
// mode-specific prompt — no retrieval, no cache, no citation. Phase 2 (RAG)
// and Phase 3 (cache) slot into the `topicId` branch below without changing
// this route's request/response contract or any frontend code.

import { NextRequest, NextResponse } from "next/server";

const MODEL = process.env.TUTOR_MODEL || "claude-haiku-4-5-20251001";
const MAX_TOKENS = 1000;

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

type ExplainMode = "standard" | "eli5" | "alt";

const MODE_INSTRUCTIONS: Record<ExplainMode, string> = {
  standard: "",
  eli5: "\n- بسّط الشرح جدًا هذه المرة، استخدم تشبيهات من حياة طفل صغير (5 سنوات)، وتجنب أي مصطلحات معقّدة.",
  alt: "\n- اشرح بطريقة مختلفة تمامًا عن الطريقة القياسية هذه المرة — استخدم تمثيلًا أو منهجية حل مختلفة، ولا تكرر نفس الأسلوب أو نفس المثال المعتاد.",
};

const VISUAL_SPEC_BLOCK = `- يجب أن ترفق دائمًا مواصفة رسم "visual" واحدة تدعم الشرح — اختر الأقرب من هذه الأنواع بالضبط (لا تستخدم null إلا إذا كان الرسم مستحيلًا فعلًا):
  {"type":"function_area","expr":"x*x","xmin":-1,"xmax":4,"a":0,"b":3} (expr بمتغير x بصيغة JavaScript: يسمح x + - * / ^ sqrt sin cos abs exp log pi؛ اجعل a=b إن لم يوجد تظليل)
  {"type":"polygon","sides":5,"diagonals":true,"angle":108,"label":"مضلع خماسي"} (مضلع منتظم 3-12 ضلعًا؛ diagonals ترسم أقطار التقسيم إلى مثلثات من رأس واحد؛ angle اختياري يكتب قياس الزاوية الداخلية)
  {"type":"shape","kind":"rect","w":8,"h":5} أو {"kind":"triangle","base":6,"height":4} أو {"kind":"circle","r":7}
  {"type":"bars","labels":["أ","ب"],"values":[3,7]}
  {"type":"fraction","total":8,"shaded":3}
  {"type":"number_line","min":-5,"max":5,"points":[-2,3]}`;

async function callAnthropic(prompt: string) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: prompt }],
    }),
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

  const { title, focus, grade, mode, videoUrl, topicId } = body || {};
  if (!title || !focus || !grade) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const explainMode: ExplainMode = ["standard", "eli5", "alt"].includes(mode)
    ? mode
    : "standard";

  // Phase 2 TODO: if topicId resolves to an ingested topic, retrieve top 3-5
  // content_chunks and splice them in as grounding context here; Phase 3 TODO:
  // check cached_responses for (topicId, explainMode) before calling Claude at
  // all, and insert the result after. Neither Supabase table exists yet.
  void topicId;

  const videoNote = videoUrl
    ? `\n- يوجد فيديو شرح كامل لهذا الدرس في أكاديمية موسى؛ يمكنك تشجيع الطالب على مشاهدته بعبارة قصيرة، لكن درسك المصغّر يجب أن يكون مكتفيًا بذاته.`
    : "";

  const prompt = `أنت "سالم"، معلّم خصوصي عربي ودود وصبور لطالب في ${grade}.

مهمتك الآن: قدّم درسًا قصيرًا وممتعًا عن "${title}" (${focus}) لطالب ${grade}.
- ابدأ بمثال من الحياة اليومية أو تشبيه بسيط.
- اشرح الفكرة الأساسية في 4-6 جمل قصيرة.${videoNote}${MODE_INSTRUCTIONS[explainMode]}
${VISUAL_SPEC_BLOCK}
- اختم بسؤال تحفيزي قصير للطالب (ليس مسألة حسابية، بل سؤال فهم بسيط يجيب عنه بالكلام).
أجب بصيغة JSON فقط بدون Markdown: {"lesson":"نص الدرس","visual":{...} أو null}`;

  try {
    const text = await callAnthropic(prompt);
    return NextResponse.json({ content: [{ type: "text", text }] });
  } catch (err: any) {
    console.error("tutor explain proxy error:", err?.message || err);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
