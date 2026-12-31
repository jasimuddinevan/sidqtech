-- Sidq Tech Cloudflare D1 (SQLite) Schema
-- Apply via: npm run db:init

CREATE TABLE IF NOT EXISTS review_requests (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  website TEXT NOT NULL,
  spend_tier TEXT NOT NULL,
  goal TEXT NOT NULL DEFAULT '',
  source_path TEXT NOT NULL DEFAULT '/',
  meeting_slot TEXT,
  meeting_timezone TEXT,
  region TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_review_requests_created_at
  ON review_requests (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_review_requests_email
  ON review_requests (email);

CREATE TABLE IF NOT EXISTS docs_articles (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  category TEXT NOT NULL,
  published_at TEXT NOT NULL,
  read_time TEXT NOT NULL,
  author TEXT NOT NULL,
  author_role TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  takeaways_json TEXT NOT NULL,
  sections_json TEXT NOT NULL,
  seo_title TEXT,
  seo_description TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_docs_articles_status_featured_updated
  ON docs_articles (status, featured DESC, updated_at DESC);
