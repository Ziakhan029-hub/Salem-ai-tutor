-- Salem v2 — initial schema (SRS §8, Phase 1)
-- Run once via scripts/migrate.mjs against SUPABASE_DB_URL.

create extension if not exists vector;

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  device_id text unique,                        -- anonymous identity (Phase 7)
  auth_user_id uuid references auth.users(id),   -- nullable until real login exists
  name text,
  default_stage text,
  default_year text,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  created_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active','completed','abandoned'))
);

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  subject text not null,
  stage text not null,
  year text not null,
  semester text,
  source_lesson_url text,
  source_lesson_id text unique,       -- ULID-like ID parsed from the lesson URL, §7
  playlist_slug text,                 -- /ar/sequential/[slug], for FR-2.2 ordering
  playlist_order int,
  published_at timestamptz,           -- recency signal for Phase 4 trending
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists topics_stage_year_subject_idx on topics (stage, year, subject);

create table if not exists content_chunks (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id) on delete cascade,
  chunk_index int not null,
  text text not null,
  embedding vector(1024),             -- voyage-multilingual-2 dimension
  source_url text not null,
  created_at timestamptz not null default now()
);
create index if not exists content_chunks_embedding_idx on content_chunks
  using hnsw (embedding vector_cosine_ops);

create table if not exists roadmap_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  order_index int not null,
  source text not null check (source in ('catalog','custom','trending')),
  topic_id uuid references topics(id),
  custom_topic_text text,
  status text not null default 'pending' check (status in ('pending','active','done')),
  unique (session_id, order_index)
);

create table if not exists cached_responses (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references topics(id),
  custom_topic_hash text,
  stage text,
  year text,
  mode text not null check (mode in ('standard','eli5','alt')),
  explanation_text text not null,
  diagram_json jsonb,
  citation_lesson_title text,
  citation_lesson_url text,
  model_used text,
  created_at timestamptz not null default now(),
  hit_count int not null default 0,
  last_hit_at timestamptz
);
create unique index if not exists cached_responses_topic_mode_idx
  on cached_responses (topic_id, mode) where topic_id is not null;
create unique index if not exists cached_responses_custom_idx
  on cached_responses (custom_topic_hash, stage, year, mode) where custom_topic_hash is not null;

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  session_id uuid references sessions(id) on delete set null,
  topic_id uuid references topics(id),
  year_tag text,
  subject_tag text,
  topic_tag text,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists notes_student_tags_idx on notes (student_id, subject_tag, topic_tag, year_tag);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  role text not null check (role in ('tutor','student')),
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_session_created_idx on messages (session_id, created_at);

create table if not exists cache_daily_stats (
  date date primary key,
  hits int not null default 0,
  misses int not null default 0
);
