// Real moosa.tv/ar content taxonomy (SRS §7) — static fallback until Phase 1's
// ingestion pipeline populates a `topics` table this can be swapped for a
// `SELECT DISTINCT subject, stage, year, semester FROM topics` query.

export const SUBJECTS = ["الرياضيات", "الهندسة", "الفيزياء", "الدورات الاحترافية"] as const;

// Stage+year combined, since moosa.tv only publishes one intermediate year
// (ثالث متوسط) alongside all three secondary years.
export const STAGE_YEARS = [
  { value: "ثالث متوسط", label: "ثالث متوسط" },
  { value: "أول ثانوي", label: "أول ثانوي" },
  { value: "ثاني ثانوي", label: "ثاني ثانوي" },
  { value: "ثالث ثانوي", label: "ثالث ثانوي" },
] as const;

export const SEMESTERS = [
  { value: "الفصل الأول", label: "الفصل الأول" },
  { value: "الفصل الثاني", label: "الفصل الثاني" },
] as const;

// Standalone exam tracks — not grade-bound, their own selector per §7.
export const EXAM_TRACKS = [
  { value: "تحضير اختبار القدرات", label: "تحضير اختبار القدرات (Qudurat)" },
  { value: "تجهيز اختبار رياضيات التحصيلي", label: "تجهيز اختبار رياضيات التحصيلي (Tahsili)" },
] as const;
