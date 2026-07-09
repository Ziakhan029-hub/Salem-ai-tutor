# Salem (سالم) Tutor — v2
## Software Requirements Specification & Implementation Guide

**Product:** AI Tutor for Moosa Academy (moosa.tv)
**Prepared for:** Zia — Founder, Moosa Academy
**Version:** 2.0 — extends the existing Salem v1 architecture
**Date:** July 2026

---

### How to read this document

Salem v2 is treated as an **extension** of the Salem tutor already built for moosa.tv (Setup screen with course cards, desert dune-map journey, Socratic tutor chat, 5-type canvas diagram engine, provider-agnostic Next.js proxy) — not a rebuild. **Part A** (Sections 1–9) is the requirements spec. **Part B** (Sections 10–15) is the implementation guide.

---

# PART A — Software Requirements Specification

## 1. Executive Summary

Salem v2 extends the existing tutor with a unified learning-path builder (year/topic/trending selection → one merged roadmap), two new explanation modes ("teach me like I'm 5," "explain another way"), and a new notes module with tagging and PDF export.

The core engineering decision this document makes explicit: **content grounding is solved with RAG** (retrieval over indexed moosa.tv content), and **cost is solved with response caching** over Salem's finite, shared curriculum — not by training a custom model, which would cost more in engineering time and real money, and perform worse than the multi-provider LLM setup already in place.

## 2. Reuse Map — What Already Exists vs. What's New

| Component in the new spec | Status | Notes |
|---|---|---|
| Year/grade selection | ✅ Exists (Setup screen grade selector) | Extend taxonomy to match real site categories (§7) |
| Custom topic text input | ✅ Exists (free-topic field) | Keep as-is |
| Trending topic tags | ⚠️ Exists but static | Currently hardcoded suggestion chips — needs to become data-driven (§5.1) |
| Roadmap from selections | ⚠️ Partially exists (dune-map journey) | Currently built from ONE course OR one free topic — needs multi-select merge logic (§5.2) |
| Salem tutor screen — text + diagram | ✅ Exists | Canvas engine, 5 diagram types — reuse as-is |
| Video tag → moosa.tv page | ✅ Exists ("video-loop": every station links to the real lesson video) | Reuse, just re-surface as an explicit tag/chip |
| "Teach me like I'm 5" | 🆕 New | New tutor prompt mode |
| "Explain another way" | 🆕 New | New tutor prompt mode |
| Notes section, tagging, PDF export | 🆕 New | Entirely new module |
| "Train our own model on our content" | ❌ Not recommended | Replaced by RAG + caching — see §3 |

## 3. Critical Architecture Decision: RAG + Caching, Not Model Training

**3.1 The problem as stated:** pull all content from moosa.tv/ar, train it in-house, avoid API calls because they're costly.

**3.2 Why training doesn't achieve this**
- Training a model from scratch needs billions of tokens, large GPU clusters, and months of dedicated ML work — a cost tier that doesn't fit a solo-founder project.
- Fine-tuning an existing open model is more feasible in theory, but still needs meaningful GPU rental and curated training examples, and fine-tuning is a **behavior/style** mechanism, not a reliable way to inject **facts** — a fine-tuned model can still misremember or hallucinate the content it was tuned on.
- Even done well, a self-trained model would likely underperform Haiku/Claude/Gemini/DeepSeek on Arabic reasoning, Socratic dialogue, and structured diagram-JSON generation — all tasks Salem already depends on.
- Net effect: more engineering time, more real money, and a quality regression from what v1 already ships.

**3.3 What "use our content" actually means: RAG**
Retrieval-Augmented Generation, not training:
1. Index moosa.tv content once — chunk it, embed it, store it. A few hours of one-time work, near-zero ongoing cost.
2. At tutor time, retrieve the chunks relevant to the active topic and pass them into the LLM prompt as grounding context.
3. The LLM still runs via a call (API or self-hosted) — but its answer is now grounded in the real lesson content instead of general world knowledge, with no training step involved.

Salem already does half of this instinctively: the existing Setup screen builds a study path for a catalog course with **zero AI calls** — deterministic, from the real lesson list — and only calls the AI for free-topic planning. v2 should apply that same instinct to *explanation content*: known curriculum topics get RAG-grounded explanations from real lesson content; only genuinely novel free-text topics need a live planning call.

**3.4 The actual cost lever: caching**
Unlike a general-purpose chatbot, Salem's content space is **finite and shared across students**. Hundreds of students will ask to learn "شبه المنحرف" for "أول ثانوي" — the canonical explanation and diagram for that (topic × year × mode) is identical for all of them. So:
- Cache the canonical explanation text + diagram JSON per **(topic × year × mode: standard/ELI5/alternate)**.
- The first student to request it triggers one real LLM call; everyone after gets a free cache hit.
- Only genuinely dynamic content — custom free-text topics, and the live Socratic back-and-forth once a student answers something wrong — needs a fresh call every time.

This is the real fix for "costly hai": near-zero marginal cost on the majority of traffic, frontier-model quality retained, and it composes directly with the existing multi-provider setup (Anthropic / Ollama / OpenAI-compatible) and the ongoing OpenRouter / Groq / DeepSeek evaluation — no model training required.

## 4. Goals & Non-Goals

**Goals**
- G1 — Student picks a learning path (grade/year, custom topic, and/or trending tag) and gets an ordered roadmap in a couple of taps.
- G2 — Every explanation is grounded in Moosa Academy's real curriculum content, not generic model knowledge.
- G3 — Three explanation modes per topic: standard, ELI5, alternate approach.
- G4 — Students can take notes during a session, tag them, and export to PDF.
- G5 — Marginal cost per session stays near-zero via caching + RAG — no custom model training.

**Non-Goals (v2)**
- Not building a custom or fine-tuned LLM.
- Not replacing moosa.tv's video lessons — Salem should drive traffic back to them, not compete with them.
- Not handling grading/exam simulation (Qudurat/Tahsili modes remain a noted future item, out of scope here).

## 5. Functional Requirements

### 5.1 Screen 1 — Learning Path Builder

| ID | Requirement |
|---|---|
| FR-1.1 | Grade/stage selector matching the real site taxonomy: Stage (متوسط / ثانوي) × Year (أول/ثاني/ثالث) × Semester (الفصل الأول/الثاني), plus standalone exam tracks (تحضير القدرات, تجهيز التحصيلي). |
| FR-1.2 | Free-text custom topic input, paired with the year/stage dropdown. |
| FR-1.3 | Trending topic tags — data-driven (§5.1.1), not random; filtered to the selected stage/year. |
| FR-1.4 | Multi-select: a student can combine a custom topic + one or more trending tags (and/or a catalog course) into one session. |
| FR-1.5 | "Draw my roadmap" CTA proceeds to Screen 2. |

**5.1.1 "Trending" should be computed, not random.** Rank by (a) most-viewed lesson pages in the trailing 7–14 days if analytics exist, falling back to (b) most-recently-published lessons on a daily cron. Random tags risk surfacing a 3rd-secondary integration topic to a student who selected أول متوسط. At minimum, filter candidates to the selected stage/year.

### 5.2 Screen 2 — Roadmap Confirmation

| ID | Requirement |
|---|---|
| FR-2.1 | Merge all selections into one ordered roadmap: catalog-course lessons keep their official sequence; custom/trending items are appended after, in selection order. (Simplest, most predictable rule — avoids inventing a "smart" reorder the student can't anticipate.) |
| FR-2.2 | Where a selection maps to one of moosa.tv's existing curated playlists (`/ar/sequential/...`), pull that exact lesson order directly — don't ask the AI to invent an order for content that's already correctly ordered. |
| FR-2.3 | Visualize as the existing dune-map station journey — reuse, don't rebuild. |
| FR-2.4 | Persist roadmap + progress per student so a session is resumable (currently a gap — v1 roadmaps are effectively single-session). |
| FR-2.5 | "Start with Salem" begins Screen 3 on the first roadmap item. |

### 5.3 Screen 3 — Salem Tutor Screen

| ID | Requirement |
|---|---|
| FR-3.1 | Explain the current topic: text + diagram, reusing the existing 5-type canvas visual engine. |
| FR-3.2 | Explanation is RAG-grounded: retrieve real moosa.tv lesson content for the topic and pass it to the model as context, instead of relying on general knowledge. |
| FR-3.3 | Quick-action tag: 🎥 Video — opens the matching moosa.tv lesson page (reuse the existing video-loop deep link). |
| FR-3.4 | Quick-action tag: 👶 "Teach me like I'm 5" — re-explains the same topic, simplified, analogy-heavy. |
| FR-3.5 | Quick-action tag: 🔁 "Explain another way" — re-explains using a different method/analogy/representation than the first pass. |
| FR-3.6 | Existing Socratic loop (practice problem → guided correction on wrong answers → adaptive difficulty) is retained unchanged. |
| FR-3.7 | Where feasible, the explanation cites the lesson it drew from (e.g. a small "من درس: [عنوان الدرس]" label) — builds trust and reinforces the video-loop pattern. |
| FR-3.8 | "Next topic" advances the roadmap and updates the mini dune-map progress indicator. |

### 5.4 Notes Module (new)

| ID | Requirement |
|---|---|
| FR-4.1 | A notes panel below the chat, visible/expandable throughout a tutor session. |
| FR-4.2 | Add a note manually, or one-tap "save this explanation as a note" from any Salem message. |
| FR-4.3 | Each note is tagged with year/stage **and** subject **and** topic — not year alone (needed once a student has 50+ notes in a term). |
| FR-4.4 | Notes are filterable/searchable by any of those tags. |
| FR-4.5 | Export a single note, or all notes for a tag/topic/session, to PDF — Arabic RTL, matching brand styling (Tajawal font, existing palette). |

## 6. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Language | Arabic-first, full RTL, Tajawal font — matches the existing app |
| Performance | Cached responses render in <500ms; live-generated responses feel <5s (stream tokens) |
| Cost | No standard request should trigger more than one LLM call, except explicit Socratic follow-ups; cache hit rate is a tracked metric from day one |
| Mobile | Phone-first layout — the existing app is already phone-shell styled |
| Data privacy | Notes and roadmap progress are private per student; note content is never used to retrain any model |
| Scalability | The content corpus is on the order of a few hundred lessons across all subjects/stages — a single Postgres + pgvector instance is more than sufficient; no managed vector DB needed at this stage |
| Resilience | If the primary LLM provider is rate-limited or down, fall back to the next configured provider — extend the existing `MODEL_PROVIDER` abstraction into an ordered fallback list |

## 7. Real Content Taxonomy (verified against moosa.tv/ar)

Pulled directly from the live site — use this, not a generic "Year 1 / Year 2" model:

- **Subjects:** الرياضيات (Mathematics), الهندسة (Engineering), الفيزياء (Physics), plus الدورات الاحترافية (professional courses).
- **Stages/years:** ثالث متوسط (3rd intermediate), أول / ثاني / ثالث ثانوي (1st / 2nd / 3rd secondary).
- **Semester:** الفصل الأول / الفصل الثاني.
- **Standalone exam tracks:** تحضير اختبار القدرات (Qudurat prep), تجهيز اختبار رياضيات التحصيلي (Tahsili math prep) — these aren't grade-bound and should be their own "track" selector, not folded into the year dropdown.
- **Existing curated playlists:** moosa.tv already publishes ordered course pages at `/ar/sequential/[slug]` (e.g. a 12-lesson "Integration: fundamentals and concepts" series) — this is the exact ordering source FR-2.2 should pull from directly.
- **Lesson URL pattern:** `/ar/{subject}/{stage}/{year-cohort}/{semester}/{topic-slug}-{ID}` — deterministic, ID-suffixed (looks like a ULID) — a stable content-chunk key for the RAG index.
- **Content velocity:** multiple new lessons published per week (several items were "3–4 days ago" at time of writing) — ingestion needs to be a recurring job, not a one-time scrape.

## 8. Data Model

```
Student        { id, name, default_stage, default_year }
Session        { id, student_id, created_at, status }
RoadmapItem    { id, session_id, order, source: catalog|custom|trending,
                 topic_id (nullable), custom_topic_text (nullable),
                 status: pending|active|done }
Topic          { id, name_ar, subject, stage, year, semester,
                 source_lesson_url, source_lesson_id }
ContentChunk   { id, topic_id, text, embedding_vector, source_url }
CachedResponse { id, topic_id (nullable for custom text),
                 custom_topic_hash (nullable), mode: standard|eli5|alt,
                 explanation_text, diagram_json, created_at, hit_count }
Note           { id, student_id, session_id, topic_id,
                 year_tag, subject_tag, topic_tag, content, created_at }
Message        { id, session_id, role, content, created_at }
```

## 9. System Architecture

```
┌───────────────────────────────┐
│    Existing Salem Frontend     │  single-file HTML → grows into
│  Setup → Journey → Tutor       │  Next.js pages as scope grows
│  + NEW: Notes panel             │
└───────────────┬─────────────────┘
                │
┌───────────────▼─────────────────┐
│    Existing Next.js Proxy         │  extend, don't replace
│    /api/tutor (MODEL_PROVIDER)    │
│    + NEW: /api/roadmap             │
│    + NEW: /api/notes                │
│    + NEW: /api/notes/export-pdf      │
└───────────────┬───────────────────┘
                │
     ┌──────────┼───────────────┐
     │          │               │
┌────▼───┐  ┌───▼──────┐  ┌─────▼──────┐
│ Cache   │  │  RAG      │  │ Provider    │
│ Layer   │  │  Retrieval│  │ Abstraction │
│(Postgres)│  │(pgvector) │  │ (existing)  │
└─────────┘  └───────────┘  └─────┬───────┘
                                    │
                Anthropic / Ollama / OpenAI-compatible /
                OpenRouter / Groq / DeepSeek — the provider
                evaluation already underway plugs in right here

  Offline job — Content Ingestion Pipeline:
  moosa.tv content → export/crawl → chunk → embed → ContentChunk table
  (runs daily / on-publish, not per request)
```

---

# PART B — Implementation Guide

## 10. Recommended Stack

| Layer | Recommendation | Why |
|---|---|---|
| Frontend | Next.js (React), evolved from the single-file HTML | A Next.js proxy already exists; consolidating frontend + backend in one framework simplifies the new multi-screen flow and notes module |
| Database | Postgres + `pgvector` extension | Postgres schemas were already modeled for the Azeematy project — same skillset reuse; `pgvector` is free, self-hosted, and plenty for a few-hundred-lesson corpus |
| Embeddings | A multilingual embedding model with strong Arabic support (evaluate `multilingual-e5-large` or a multilingual embed endpoint) | Arabic retrieval quality varies a lot between embedding models — spot-check on real moosa.tv lesson text before committing |
| LLM | Stay provider-agnostic (existing pattern) | Haiku-tier default + Ollama/OpenRouter/Groq/DeepSeek fallback, exactly the strategy already being evaluated |
| PDF export | Server-side HTML-to-PDF via headless Chrome (e.g. Puppeteer) | Most reliable option for Arabic RTL + custom font (Tajawal) fidelity — style the note as HTML with the existing brand CSS, then render to PDF |
| Ingestion | A scheduled script (cron / serverless cron) hitting the CMS/DB export if available, otherwise a respectful crawl of `/ar/sequential/*` and subject listing pages | Exporting directly from your own backend is far more reliable than scraping your own rendered HTML |

## 11. Content Ingestion & RAG Pipeline

1. **Source** — prefer a direct export from Moosa Academy's own CMS/database over scraping the public site. If a direct export isn't practical yet, crawl `/ar/sequential/*` for curated ordering plus the subject/stage listing pages for the full lesson set.
2. **Chunk** — split each lesson's text content into ~300–500 token chunks, preserving metadata: subject, stage, year, semester, source URL, lesson ID.
3. **Embed** — generate embeddings per chunk, store in `ContentChunk`.
4. **Re-index trigger** — given multiple new lessons per week, run ingestion daily (or on a CMS webhook if available) — not a one-time job.
5. **Retrieve at tutor time** — given the active roadmap topic, similarity-search the top 3–5 chunks and pass them into the prompt as grounding context, alongside the mode instruction (standard/ELI5/alt).

## 12. Caching Strategy (the real cost fix)

- Cache key: `(topic_id, mode)` for catalog topics; `(hash(custom_topic_text), stage/year, mode)` for free-text topics.
- On a tutor request: check cache first → serve instantly on a hit → otherwise call the LLM once, store the result, then serve it.
- Cache the diagram JSON alongside the explanation text under the same key — the visual engine renders it client-side either way, so a cached diagram spec is exactly as fresh as a live one.
- Do **not** cache the Socratic correction dialogue or ELI5 follow-up chat that responds to a specific student's specific wrong answer — that part is genuinely per-student and should stay live.
- Track cache hit rate as a first-class metric from launch; expect it to climb steeply after the first few weeks as the canonical curriculum gets "warmed."

## 13. Phased Build Plan

| Phase | Scope | Notes |
|---|---|---|
| 0 | Audit current Salem code against the reuse map (§2) | Confirm what's truly reusable as-is vs. needs adjustment |
| 1 | Content ingestion pipeline + pgvector index | Can be built and validated independently of the frontend |
| 2 | RAG-ground the existing tutor explanation call | Smallest change, biggest quality/trust payoff (real citations) |
| 3 | Caching layer in front of the LLM call | Immediate, measurable cost reduction |
| 4 | Screen 1 rework: real taxonomy, data-driven trending tags, multi-select merge (§5.1–5.2) | |
| 5 | Screen 3 new quick-actions: ELI5, explain-another-way (§5.3) | |
| 6 | Notes module: capture, tagging, filtering, PDF export (§5.4) | |
| 7 | Roadmap persistence/resume (FR-2.4) + analytics on ELI5/alt-explanation click rates as a curriculum-quality signal | |

## 14. Open Questions / Risks

- Does Moosa Academy's CMS expose a clean content export (API or DB access), or does ingestion have to scrape the public site? This materially changes ingestion reliability and effort — worth confirming before Phase 1.
- Embedding quality for Arabic math/engineering terminology should be spot-checked early (retrieve-and-eyeball on ~10 real topics) before committing the full pipeline to one embedding model.
- PDF export with Arabic RTL + Tajawal via Puppeteer should be prototyped early — font-embedding issues are easier to catch on one note than after the whole module is built.
- Confirm whether "trending" needs real analytics (pageviews) or whether "most recently published" is an acceptable v2 proxy if analytics infrastructure isn't in place yet.

## 15. Summary of Key Recommendations

1. Replace "train our own model" with **RAG + caching** — cheaper, faster to ship, and higher quality than any self-training path.
2. Treat this as **Salem v2**, not a rebuild — reuse the Setup screen, dune-map journey, video-loop, Socratic engine, and diagram engine as-is.
3. Make "trending" **data-driven**, filtered by the selected year — not random.
4. Tag notes by **topic and subject**, not year alone.
5. Add **source citations** to explanations to build trust and reinforce traffic back to moosa.tv.
6. Make the **roadmap persistent** so sessions can resume across visits.
7. Pull ordering for known content from moosa.tv's own `/ar/sequential/*` pages instead of asking the AI to re-derive it.
