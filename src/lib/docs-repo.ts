import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { batchD1, executeD1, isD1Configured, queryD1 } from "@/lib/d1";
import {
  DOC_ARTICLES,
  type DocArticle,
  type DocArticleStatus,
  type DocCategory,
  type DocSection,
} from "@/lib/docs-articles";

export const DOCS_CACHE_TAG = "docs-articles";

const VALID_CATEGORIES = new Set<DocCategory>([
  "Paid Acquisition",
  "Signal & Data",
  "Web Engineering",
  "Architectural SEO",
  "Security · AAS",
]);

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface DocsArticleRow {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  published_at: string;
  read_time: string;
  author: string;
  author_role: string;
  featured: number | boolean;
  status: string;
  takeaways_json: string;
  sections_json: string;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewLeadRow {
  id: string;
  event_type: string;
  name: string;
  email: string;
  website: string;
  spend_tier: string;
  goal: string;
  source_path: string;
  meeting_slot: string | null;
  meeting_timezone: string | null;
  region: string | null;
  created_at: string;
}

function parseJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeCategory(raw: string): DocCategory {
  return VALID_CATEGORIES.has(raw as DocCategory)
    ? (raw as DocCategory)
    : "Web Engineering";
}

function rowToDocArticle(row: DocsArticleRow): DocArticle {
  const takeaways = parseJsonArray<string>(row.takeaways_json, []);
  const sections = parseJsonArray<DocSection>(row.sections_json, []);

  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: normalizeCategory(row.category),
    publishedAt: row.published_at,
    readTime: row.read_time,
    author: row.author,
    authorRole: row.author_role,
    featured: Boolean(Number(row.featured)),
    status: row.status === "draft" ? "draft" : "published",
    ...(row.seo_title ? { seoTitle: row.seo_title } : {}),
    ...(row.seo_description ? { seoDescription: row.seo_description } : {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    takeaways,
    sections,
  };
}

/**
 * Cached public reader list for `/docs` and `/sitemap.xml`.
 * Falls back cleanly to built-in DOC_ARTICLES when D1 is unconfigured or before seeding.
 */
export async function getPublishedDocsArticles(): Promise<readonly DocArticle[]> {
  "use cache";
  cacheTag(DOCS_CACHE_TAG);
  cacheLife("minutes");

  if (!isD1Configured()) {
    return DOC_ARTICLES;
  }

  try {
    const allMeta = await queryD1<{ total: number }>(
      "SELECT COUNT(*) AS total FROM docs_articles;",
      [],
      { readOnly: true }
    );
    const totalCount = Number(allMeta.results[0]?.total ?? 0);
    if (totalCount === 0) {
      return DOC_ARTICLES;
    }

    const rows = await queryD1<DocsArticleRow>(
      `SELECT slug, title, excerpt, category, published_at, read_time, author, author_role,
              featured, status, takeaways_json, sections_json, seo_title, seo_description,
              created_at, updated_at
         FROM docs_articles
        WHERE status = 'published'
        ORDER BY featured DESC, updated_at DESC, created_at DESC;`,
      [],
      { readOnly: true }
    );

    return rows.results.map(rowToDocArticle);
  } catch (error) {
    console.warn("[docs-repo] Falling back to static DOC_ARTICLES:", error);
    return DOC_ARTICLES;
  }
}

export async function getPublishedDocBySlug(slug: string): Promise<DocArticle | undefined> {
  "use cache";
  cacheTag(DOCS_CACHE_TAG);
  cacheLife("minutes");

  if (!isD1Configured()) {
    return DOC_ARTICLES.find((article) => article.slug === slug);
  }

  try {
    const countRes = await queryD1<{ total: number }>(
      "SELECT COUNT(*) AS total FROM docs_articles;",
      [],
      { readOnly: true }
    );
    const totalCount = Number(countRes.results[0]?.total ?? 0);
    if (totalCount === 0) {
      return DOC_ARTICLES.find((article) => article.slug === slug);
    }

    const res = await queryD1<DocsArticleRow>(
      `SELECT slug, title, excerpt, category, published_at, read_time, author, author_role,
              featured, status, takeaways_json, sections_json, seo_title, seo_description,
              created_at, updated_at
         FROM docs_articles
        WHERE slug = ? AND status = 'published'
        LIMIT 1;`,
      [slug],
      { readOnly: true }
    );

    const row = res.results[0];
    return row ? rowToDocArticle(row) : undefined;
  } catch (error) {
    console.warn("[docs-repo] Falling back to static article lookup:", error);
    return DOC_ARTICLES.find((article) => article.slug === slug);
  }
}

/**
 * Uncached admin read returning every post (published + draft) from D1.
 */
export async function listAdminDocsArticles(): Promise<{
  d1Connected: boolean;
  seededCount: number;
  articles: DocArticle[];
  tableMissing?: boolean;
}> {
  if (!isD1Configured()) {
    return {
      d1Connected: false,
      seededCount: 0,
      articles: DOC_ARTICLES.map((item) => ({
        ...item,
        status: "published" as const,
      })),
    };
  }

  try {
    const res = await queryD1<DocsArticleRow>(
      `SELECT slug, title, excerpt, category, published_at, read_time, author, author_role,
              featured, status, takeaways_json, sections_json, seo_title, seo_description,
              created_at, updated_at
         FROM docs_articles
        ORDER BY featured DESC, updated_at DESC, created_at DESC;`,
      [],
      { readOnly: true, cacheMode: "no-store" }
    );
    const articles = res.results.map(rowToDocArticle);
    return {
      d1Connected: true,
      seededCount: articles.length,
      articles,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    const tableMissing = /no such table/i.test(msg);
    console.error("[docs-repo] Admin list failed:", error);
    return {
      d1Connected: true,
      seededCount: 0,
      articles: [],
      tableMissing,
    };
  }
}

export async function listAdminReviewRequests(limit = 40): Promise<ReviewLeadRow[]> {
  if (!isD1Configured()) return [];
  try {
    const safeLimit = Math.min(100, Math.max(1, Math.floor(limit)));
    const res = await queryD1<ReviewLeadRow>(
      `SELECT id, event_type, name, email, website, spend_tier, goal, source_path,
              meeting_slot, meeting_timezone, region, created_at
         FROM review_requests
        ORDER BY created_at DESC
        LIMIT ?;`,
      [safeLimit],
      { readOnly: true, cacheMode: "no-store" }
    );
    return res.results;
  } catch (error) {
    console.warn("[docs-repo] Unable to fetch review leads:", error);
    return [];
  }
}

export async function seedDocsArticlesToD1(): Promise<{ inserted: number }> {
  const now = new Date().toISOString();
  const statements = DOC_ARTICLES.map((article) => ({
    sql: `INSERT OR IGNORE INTO docs_articles
            (slug, title, excerpt, category, published_at, read_time, author, author_role,
             featured, status, takeaways_json, sections_json, seo_title, seo_description,
             created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?);`,
    params: [
      article.slug,
      article.title,
      article.excerpt,
      article.category,
      article.publishedAt,
      article.readTime,
      article.author,
      article.authorRole,
      article.featured ? 1 : 0,
      JSON.stringify(article.takeaways),
      JSON.stringify(article.sections),
      null,
      null,
      now,
      now,
    ],
  }));

  await batchD1(statements, { readOnly: false, cacheMode: "no-store" });
  revalidateDocsCache();
  return { inserted: statements.length };
}

export interface AdminDocInput {
  slug: string;
  title: string;
  excerpt: string;
  category: DocCategory;
  publishedAt: string;
  readTime: string;
  author: string;
  authorRole: string;
  featured: boolean;
  status: DocArticleStatus;
  seoTitle?: string;
  seoDescription?: string;
  takeaways: string[];
  sections: DocSection[];
}

export function validateAdminDocPayload(
  raw: unknown
): { data?: AdminDocInput; error?: string } {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid JSON payload." };
  }
  const r = raw as Record<string, unknown>;

  const slug = typeof r.slug === "string" ? r.slug.trim().toLowerCase() : "";
  const title = typeof r.title === "string" ? r.title.trim() : "";
  const excerpt = typeof r.excerpt === "string" ? r.excerpt.trim() : "";
  const categoryRaw = typeof r.category === "string" ? r.category.trim() : "";
  const publishedAt =
    typeof r.publishedAt === "string" ? r.publishedAt.trim() : "January 2027";
  const readTime = typeof r.readTime === "string" ? r.readTime.trim() : "5 min read";
  const author = typeof r.author === "string" ? r.author.trim() : "Sidq Editorial";
  const authorRole =
    typeof r.authorRole === "string" ? r.authorRole.trim() : "Systems Architecture";
  const featured = Boolean(r.featured);
  const status: DocArticleStatus = r.status === "draft" ? "draft" : "published";
  const seoTitle =
    typeof r.seoTitle === "string" && r.seoTitle.trim()
      ? r.seoTitle.trim().slice(0, 140)
      : undefined;
  const seoDescription =
    typeof r.seoDescription === "string" && r.seoDescription.trim()
      ? r.seoDescription.trim().slice(0, 260)
      : undefined;

  if (!SLUG_RE.test(slug) || slug.length < 3 || slug.length > 100) {
    return {
      error:
        "Slug must be 3–100 lowercase letters, numbers, or hyphens (e.g. edge-caching-architecture).",
    };
  }
  if (title.length < 4 || title.length > 220) {
    return { error: "Title must be between 4 and 220 characters." };
  }
  if (excerpt.length < 10 || excerpt.length > 600) {
    return { error: "Excerpt must be between 10 and 600 characters." };
  }
  if (!VALID_CATEGORIES.has(categoryRaw as DocCategory)) {
    return { error: "Please select a valid category." };
  }

  const takeaways = Array.isArray(r.takeaways)
    ? r.takeaways
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 400))
        .slice(0, 8)
    : [];

  const rawSections = Array.isArray(r.sections) ? r.sections : [];
  const sections: DocSection[] = [];
  for (const sec of rawSections) {
    if (!sec || typeof sec !== "object") continue;
    const s = sec as Record<string, unknown>;
    const heading = typeof s.heading === "string" ? s.heading.trim().slice(0, 180) : "";
    const paragraphs = Array.isArray(s.paragraphs)
      ? s.paragraphs
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .map((p) => p.trim())
      : [];
    const codeTitle =
      typeof s.codeTitle === "string" && s.codeTitle.trim()
        ? s.codeTitle.trim().slice(0, 100)
        : undefined;
    const codeLines = Array.isArray(s.codeLines)
      ? s.codeLines.filter((line): line is string => typeof line === "string")
      : undefined;

    if (!heading || paragraphs.length === 0) continue;
    sections.push({
      heading,
      paragraphs,
      ...(codeTitle ? { codeTitle } : {}),
      ...(codeLines && codeLines.length > 0 ? { codeLines } : {}),
    });
  }

  if (sections.length === 0) {
    return { error: "Please include at least one section with a heading and paragraph." };
  }

  return {
    data: {
      slug,
      title,
      excerpt,
      category: categoryRaw as DocCategory,
      publishedAt: publishedAt || "January 2027",
      readTime: readTime || "5 min read",
      author: author || "Sidq Editorial",
      authorRole: authorRole || "Systems Architecture",
      featured,
      status,
      ...(seoTitle ? { seoTitle } : {}),
      ...(seoDescription ? { seoDescription } : {}),
      takeaways,
      sections,
    },
  };
}

export async function upsertAdminDocArticle(input: AdminDocInput): Promise<DocArticle> {
  const now = new Date().toISOString();

  await executeD1(
    `INSERT INTO docs_articles
      (slug, title, excerpt, category, published_at, read_time, author, author_role,
       featured, status, takeaways_json, sections_json, seo_title, seo_description,
       created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       excerpt = excluded.excerpt,
       category = excluded.category,
       published_at = excluded.published_at,
       read_time = excluded.read_time,
       author = excluded.author,
       author_role = excluded.author_role,
       featured = excluded.featured,
       status = excluded.status,
       takeaways_json = excluded.takeaways_json,
       sections_json = excluded.sections_json,
       seo_title = excluded.seo_title,
       seo_description = excluded.seo_description,
       updated_at = excluded.updated_at;`,
    [
      input.slug,
      input.title,
      input.excerpt,
      input.category,
      input.publishedAt,
      input.readTime,
      input.author,
      input.authorRole,
      input.featured ? 1 : 0,
      input.status,
      JSON.stringify(input.takeaways),
      JSON.stringify(input.sections),
      input.seoTitle ?? null,
      input.seoDescription ?? null,
      now,
      now,
    ]
  );

  revalidateDocsCache(input.slug);
  return {
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt,
    category: input.category,
    publishedAt: input.publishedAt,
    readTime: input.readTime,
    author: input.author,
    authorRole: input.authorRole,
    featured: input.featured,
    status: input.status,
    ...(input.seoTitle ? { seoTitle: input.seoTitle } : {}),
    ...(input.seoDescription ? { seoDescription: input.seoDescription } : {}),
    updatedAt: now,
    takeaways: input.takeaways,
    sections: input.sections,
  };
}

export async function deleteAdminDocArticle(slug: string): Promise<void> {
  await executeD1("DELETE FROM docs_articles WHERE slug = ?;", [slug]);
  revalidateDocsCache(slug);
}

export function revalidateDocsCache(slug?: string): void {
  revalidateTag(DOCS_CACHE_TAG, { expire: 0 });
  revalidatePath("/docs");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/docs/${slug}`);
  }
}
