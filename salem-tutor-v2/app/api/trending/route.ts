// app/api/trending/route.ts
// SRS §5.1.1: trending should be computed, not random — rank by recent pageviews
// if analytics exist, falling back to most-recently-published lessons, filtered
// to the requested stage/year. No analytics integration in this v2 pass, so this
// is the recency-only fallback.
//
// Phase 1 TODO: once `topics` is populated by the ingestion pipeline, replace the
// empty result below with:
//   select id as "topicId", name_ar as "nameAr", subject, stage, year, source_lesson_url as "url"
//   from topics where stage = $1 order by published_at desc nulls last limit 8
// The response shape is already the shape the frontend expects, so that swap
// requires no other code change.

import { NextRequest, NextResponse } from "next/server";

export type TrendingItem = {
  topicId: string;
  nameAr: string;
  subject: string;
  stage: string;
  url: string | null;
};

export async function GET(req: NextRequest) {
  const stage = req.nextUrl.searchParams.get("stage") || "";
  void stage; // will filter once real topics exist

  // No ingestion pipeline yet (Supabase not wired up) — return an empty list so
  // the frontend hides the trending section instead of showing fake data.
  const items: TrendingItem[] = [];
  return NextResponse.json({ items });
}
