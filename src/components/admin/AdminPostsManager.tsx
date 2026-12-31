"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Database,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  DOC_CATEGORIES,
  type DocArticle,
  type DocArticleStatus,
  type DocCategory,
} from "@/lib/docs-articles";

interface SectionDraft {
  id: string;
  heading: string;
  paragraphsText: string;
  codeTitle: string;
  codeText: string;
}

interface PostFormDraft {
  originalSlug: string | null;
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
  seoTitle: string;
  seoDescription: string;
  takeaways: string[];
  sections: SectionDraft[];
}

interface AdminPostsManagerProps {
  d1Connected: boolean;
  seededCount: number;
  tableMissing?: boolean;
  articles: DocArticle[];
  onRefresh: () => Promise<void>;
}

const POST_CATEGORIES: readonly DocCategory[] = DOC_CATEGORIES.filter(
  (c): c is DocCategory => c !== "All"
);

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

function createEmptyDraft(): PostFormDraft {
  return {
    originalSlug: null,
    slug: "",
    title: "",
    excerpt: "",
    category: "Web Engineering",
    publishedAt: "January 2027",
    readTime: "5 min read",
    author: "Sidq Engineering",
    authorRole: "Systems Architecture",
    featured: false,
    status: "published",
    seoTitle: "",
    seoDescription: "",
    takeaways: [""],
    sections: [
      {
        id: `sec-${Date.now()}`,
        heading: "",
        paragraphsText: "",
        codeTitle: "",
        codeText: "",
      },
    ],
  };
}

function articleToDraft(article: DocArticle): PostFormDraft {
  return {
    originalSlug: article.slug,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    publishedAt: article.publishedAt,
    readTime: article.readTime,
    author: article.author,
    authorRole: article.authorRole,
    featured: Boolean(article.featured),
    status: article.status === "draft" ? "draft" : "published",
    seoTitle: article.seoTitle ?? "",
    seoDescription: article.seoDescription ?? "",
    takeaways: article.takeaways.length > 0 ? [...article.takeaways] : [""],
    sections:
      article.sections.length > 0
        ? article.sections.map((s, idx) => ({
            id: `sec-${idx}-${article.slug}`,
            heading: s.heading,
            paragraphsText: s.paragraphs.join("\n\n"),
            codeTitle: s.codeTitle ?? "",
            codeText: s.codeLines ? s.codeLines.join("\n") : "",
          }))
        : [
            {
              id: `sec-empty-${Date.now()}`,
              heading: "",
              paragraphsText: "",
              codeTitle: "",
              codeText: "",
            },
          ],
  };
}

export function AdminPostsManager({
  d1Connected,
  seededCount,
  tableMissing,
  articles,
  onRefresh,
}: AdminPostsManagerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DocArticleStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"All" | DocCategory>("All");

  const [draft, setDraft] = useState<PostFormDraft | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const q = searchQuery.trim().toLowerCase();
  const visibleArticles = articles.filter((item) => {
    const itemStatus: DocArticleStatus = item.status === "draft" ? "draft" : "published";
    const statusOk = statusFilter === "all" || itemStatus === statusFilter;
    const catOk = categoryFilter === "All" || item.category === categoryFilter;
    const qOk =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q);
    return statusOk && catOk && qOk;
  });

  const handleSeedBuiltIn = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/docs/seed", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; inserted?: number; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "error", text: data.error ?? "Failed to seed articles." });
      } else {
        setFeedback({
          type: "ok",
          text: `Seeded built-in Docs articles into Cloudflare D1.`,
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while seeding Cloudflare D1." });
    } finally {
      setSeeding(false);
    }
  };

  const handleQuickToggleStatus = async (article: DocArticle) => {
    if (!d1Connected) return;
    const nextStatus: DocArticleStatus =
      article.status === "draft" ? "published" : "draft";
    setBusySlug(article.slug);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/docs/${encodeURIComponent(article.slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...article, status: nextStatus }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "error", text: data.error ?? "Status update failed." });
      } else {
        setFeedback({
          type: "ok",
          text: `"${article.title}" marked as ${nextStatus}.`,
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error updating status." });
    } finally {
      setBusySlug(null);
    }
  };

  const handleDelete = async (slug: string) => {
    setBusySlug(slug);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/docs/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "error", text: data.error ?? "Delete failed." });
      } else {
        setConfirmDeleteSlug(null);
        setFeedback({ type: "ok", text: `Deleted article "/docs/${slug}" from D1.` });
        if (draft?.originalSlug === slug) {
          setDraft(null);
        }
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while deleting post." });
    } finally {
      setBusySlug(null);
    }
  };

  const handleSaveForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;

    const cleanTakeaways = draft.takeaways.map((t) => t.trim()).filter(Boolean);
    const cleanSections = draft.sections
      .map((s) => {
        const paragraphs = s.paragraphsText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
        const codeLines = s.codeText
          .split(/\r?\n/)
          .filter((line) => line.length > 0 || s.codeText.trim().length > 0);
        return {
          heading: s.heading.trim(),
          paragraphs,
          ...(s.codeTitle.trim() ? { codeTitle: s.codeTitle.trim() } : {}),
          ...(s.codeText.trim() && codeLines.length > 0 ? { codeLines } : {}),
        };
      })
      .filter((s) => s.heading.length > 0 && s.paragraphs.length > 0);

    if (cleanSections.length === 0) {
      setFeedback({
        type: "error",
        text: "Add at least one section with both a heading and paragraph content.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload = {
      slug: draft.slug.trim().toLowerCase(),
      title: draft.title.trim(),
      excerpt: draft.excerpt.trim(),
      category: draft.category,
      publishedAt: draft.publishedAt.trim(),
      readTime: draft.readTime.trim(),
      author: draft.author.trim(),
      authorRole: draft.authorRole.trim(),
      featured: draft.featured,
      status: draft.status,
      seoTitle: draft.seoTitle.trim() || undefined,
      seoDescription: draft.seoDescription.trim() || undefined,
      takeaways: cleanTakeaways,
      sections: cleanSections,
    };

    try {
      const isEdit = Boolean(draft.originalSlug);
      const url = isEdit
        ? `/api/admin/docs/${encodeURIComponent(draft.originalSlug!)}`
        : "/api/admin/docs";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        article?: DocArticle;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "error", text: data.error ?? "Failed to save article." });
        return;
      }

      setFeedback({
        type: "ok",
        text: isEdit
          ? `Updated "${payload.title}" in Cloudflare D1 and revalidated /docs.`
          : `Published "${payload.title}" into Cloudflare D1.`,
      });
      setDraft(null);
      await onRefresh();
    } catch {
      setFeedback({ type: "error", text: "Network error saving post." });
    } finally {
      setSaving(false);
    }
  };

  // ==================== EDITOR VIEW ====================
  if (draft) {
    const isEditing = Boolean(draft.originalSlug);
    return (
      <section aria-labelledby="post-editor-heading" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
              {isEditing ? `Editing · /docs/${draft.originalSlug}` : "Create New Docs Post"}
            </p>
            <h2 id="post-editor-heading" className="mt-1 font-display text-2xl font-semibold text-white">
              {isEditing ? draft.title || "Edit Post" : "New Engineering Article"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {isEditing && (
              <a
                href={`/docs/${draft.originalSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/14 px-3.5 py-2 text-xs font-medium text-[#dcdad2] transition hover:border-white/30 hover:text-white"
              >
                <span>View Live</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                setFeedback(null);
              }}
              className="rounded-md border border-white/14 px-4 py-2 text-xs font-medium text-[#c8c5bc] transition hover:border-white/30 hover:text-white"
            >
              Back to Posts
            </button>
          </div>
        </div>

        <div aria-live="polite" className="min-h-[1rem]">
          {feedback && (
            <div
              role="status"
              className={`rounded-lg border px-4 py-3 text-xs ${
                feedback.type === "error"
                  ? "border-red-400/35 bg-red-500/10 text-red-200"
                  : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>

        <form onSubmit={handleSaveForm} aria-labelledby="post-editor-heading" className="space-y-8">
          {/* Core Identity */}
          <div className="rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
            <h3 className="font-display text-base font-semibold text-white">Article Identity</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="post-title" className="block text-xs font-medium text-[#dcdad2]">
                  Headline / Title <span aria-hidden="true">*</span>
                </label>
                <input
                  id="post-title"
                  name="title"
                  type="text"
                  required
                  minLength={4}
                  maxLength={220}
                  value={draft.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setDraft((prev) => {
                      if (!prev) return prev;
                      const autoSlug =
                        !prev.originalSlug && !slugLocked ? slugifyTitle(nextTitle) : prev.slug;
                      return { ...prev, title: nextTitle, slug: autoSlug };
                    });
                  }}
                  placeholder="Why sub-second Edge SSR outperforms client bundles"
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="post-slug" className="block text-xs font-medium text-[#dcdad2]">
                  URL Slug <span aria-hidden="true">*</span>
                </label>
                <span id="post-slug-hint" className="mt-0.5 block text-[11px] text-[#a8a69e]">
                  Served at /docs/{draft.slug || "your-slug"}
                </span>
                <input
                  id="post-slug"
                  name="slug"
                  type="text"
                  required
                  readOnly={isEditing}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-describedby="post-slug-hint"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    setDraft((prev) =>
                      prev ? { ...prev, slug: slugifyTitle(e.target.value) } : prev
                    );
                  }}
                  placeholder="edge-ssr-vs-client-bundles"
                  className={`mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#f3d587]/60 focus:outline-none ${
                    isEditing ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                />
              </div>

              <div>
                <label htmlFor="post-category" className="block text-xs font-medium text-[#dcdad2]">
                  Discipline Category <span aria-hidden="true">*</span>
                </label>
                <span className="mt-0.5 block text-[11px] text-[#a8a69e]">
                  Controls `/docs` filter tab placement
                </span>
                <select
                  id="post-category"
                  name="category"
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev ? { ...prev, category: e.target.value as DocCategory } : prev
                    )
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-[#0b0c10] px-3.5 py-2.5 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                >
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="post-excerpt" className="block text-xs font-medium text-[#dcdad2]">
                  Excerpt / Summary <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="post-excerpt"
                  name="excerpt"
                  required
                  minLength={10}
                  maxLength={600}
                  rows={3}
                  value={draft.excerpt}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))
                  }
                  placeholder="Concise architectural thesis displayed on /docs cards and article header."
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="post-published-at" className="block text-xs font-medium text-[#dcdad2]">
                  Display Date
                </label>
                <input
                  id="post-published-at"
                  name="publishedAt"
                  type="text"
                  value={draft.publishedAt}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, publishedAt: e.target.value } : prev))
                  }
                  placeholder="January 2027"
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="post-read-time" className="block text-xs font-medium text-[#dcdad2]">
                  Read Time
                </label>
                <input
                  id="post-read-time"
                  name="readTime"
                  type="text"
                  value={draft.readTime}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, readTime: e.target.value } : prev))
                  }
                  placeholder="6 min read"
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="post-author" className="block text-xs font-medium text-[#dcdad2]">
                  Author Name
                </label>
                <input
                  id="post-author"
                  name="author"
                  type="text"
                  value={draft.author}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, author: e.target.value } : prev))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="post-author-role" className="block text-xs font-medium text-[#dcdad2]">
                  Author Role / Desk
                </label>
                <input
                  id="post-author-role"
                  name="authorRole"
                  type="text"
                  value={draft.authorRole}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, authorRole: e.target.value } : prev))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>

              {/* Visibility Status + Featured */}
              <fieldset className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
                <legend className="px-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#f3d587]">
                  Visibility Status
                </legend>
                <div className="mt-2 flex flex-wrap items-center gap-6">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-white">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={draft.status === "published"}
                      onChange={() =>
                        setDraft((prev) => (prev ? { ...prev, status: "published" } : prev))
                      }
                      className="h-4 w-4 accent-[#f3d587]"
                    />
                    <span>Published (Live on /docs)</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#c8c5bc]">
                    <input
                      type="radio"
                      name="status"
                      value="draft"
                      checked={draft.status === "draft"}
                      onChange={() =>
                        setDraft((prev) => (prev ? { ...prev, status: "draft" } : prev))
                      }
                      className="h-4 w-4 accent-[#f3d587]"
                    />
                    <span>Draft (Hidden from /docs)</span>
                  </label>
                </div>
              </fieldset>

              <div className="flex items-center rounded-lg border border-white/10 bg-white/[0.02] p-4">
                <input
                  id="post-featured"
                  name="featured"
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, featured: e.target.checked } : prev))
                  }
                  className="h-4 w-4 accent-[#f3d587]"
                />
                <label
                  htmlFor="post-featured"
                  className="ml-2.5 cursor-pointer text-xs font-medium text-white"
                >
                  Feature as lead hero article on /docs
                </label>
              </div>
            </div>
          </div>

          {/* Executive Summary / Key Takeaways */}
          <div className="rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-white">Key Takeaways</h3>
                <p className="mt-0.5 text-xs text-[#a8a69e]">
                  Shown inside the Executive Summary callout box.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) =>
                    prev ? { ...prev, takeaways: [...prev.takeaways, ""] } : prev
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-white/14 px-3 py-1.5 text-xs font-medium text-[#f3d587] transition hover:border-amber-300/40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Point</span>
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {draft.takeaways.map((point, idx) => (
                <div key={`takeaway-${idx}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Takeaway point ${idx + 1}`}
                    value={point}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => {
                        if (!prev) return prev;
                        const next = [...prev.takeaways];
                        next[idx] = val;
                        return { ...prev, takeaways: next };
                      });
                    }}
                    placeholder={`Key takeaway bullet ${idx + 1}...`}
                    className="w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 text-sm text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                  />
                  {draft.takeaways.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove takeaway ${idx + 1}`}
                      onClick={() =>
                        setDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                takeaways: prev.takeaways.filter((_, i) => i !== idx),
                              }
                            : prev
                        )
                      }
                      className="rounded-md border border-white/10 p-2 text-[#a8a69e] transition hover:border-red-400/40 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Structured Article Sections */}
          <div className="rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-white">Article Sections</h3>
                <p className="mt-0.5 text-xs text-[#a8a69e]">
                  Separate multiple paragraphs inside a section with a blank line.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) =>
                    prev
                      ? {
                          ...prev,
                          sections: [
                            ...prev.sections,
                            {
                              id: `sec-${Date.now()}`,
                              heading: "",
                              paragraphsText: "",
                              codeTitle: "",
                              codeText: "",
                            },
                          ],
                        }
                      : prev
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-white/14 px-3 py-1.5 text-xs font-medium text-[#f3d587] transition hover:border-amber-300/40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Section</span>
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {draft.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="rounded-xl border border-white/10 bg-[#09090b]/85 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                      Section {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Move section ${idx + 1} up`}
                        onClick={() =>
                          setDraft((prev) => {
                            if (!prev || idx === 0) return prev;
                            const next = [...prev.sections];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return { ...prev, sections: next };
                          })
                        }
                        className="rounded border border-white/10 p-1.5 text-[#a8a69e] hover:text-white disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === draft.sections.length - 1}
                        aria-label={`Move section ${idx + 1} down`}
                        onClick={() =>
                          setDraft((prev) => {
                            if (!prev || idx === prev.sections.length - 1) return prev;
                            const next = [...prev.sections];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            return { ...prev, sections: next };
                          })
                        }
                        className="rounded border border-white/10 p-1.5 text-[#a8a69e] hover:text-white disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {draft.sections.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Delete section ${idx + 1}`}
                          onClick={() =>
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    sections: prev.sections.filter((item) => item.id !== sec.id),
                                  }
                                : prev
                            )
                          }
                          className="rounded border border-white/10 p-1.5 text-[#a8a69e] hover:border-red-400/40 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`sec-heading-${sec.id}`}
                      className="block text-xs font-medium text-[#dcdad2]"
                    >
                      Section Heading <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`sec-heading-${sec.id}`}
                      type="text"
                      required
                      value={sec.heading}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                sections: prev.sections.map((s) =>
                                  s.id === sec.id ? { ...s, heading: val } : s
                                ),
                              }
                            : prev
                        );
                      }}
                      placeholder="Architectural section title..."
                      className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`sec-body-${sec.id}`}
                      className="block text-xs font-medium text-[#dcdad2]"
                    >
                      Body Paragraphs <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id={`sec-body-${sec.id}`}
                      required
                      rows={4}
                      value={sec.paragraphsText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                sections: prev.sections.map((s) =>
                                  s.id === sec.id ? { ...s, paragraphsText: val } : s
                                ),
                              }
                            : prev
                        );
                      }}
                      placeholder="Write paragraph 1...\n\nLeave an empty line for paragraph 2..."
                      className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`sec-code-title-${sec.id}`}
                        className="block text-xs font-medium text-[#a8a69e]"
                      >
                        Optional Code Snippet Title
                      </label>
                      <input
                        id={`sec-code-title-${sec.id}`}
                        type="text"
                        value={sec.codeTitle}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  sections: prev.sections.map((s) =>
                                    s.id === sec.id ? { ...s, codeTitle: val } : s
                                  ),
                                }
                              : prev
                          );
                        }}
                        placeholder="e.g. edge-config.ts"
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 font-mono text-xs text-white focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`sec-code-lines-${sec.id}`}
                        className="block text-xs font-medium text-[#a8a69e]"
                      >
                        Optional Code Lines
                      </label>
                      <textarea
                        id={`sec-code-lines-${sec.id}`}
                        rows={3}
                        value={sec.codeText}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  sections: prev.sections.map((s) =>
                                    s.id === sec.id ? { ...s, codeText: val } : s
                                  ),
                                }
                              : prev
                          );
                        }}
                        placeholder={"const lcpBudgetMs = 900;\nexport const edge = true;"}
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 font-mono text-xs text-white focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Optional SEO Overrides */}
          <div className="rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
            <h3 className="font-display text-base font-semibold text-white">SEO Overrides (Optional)</h3>
            <p className="mt-0.5 text-xs text-[#a8a69e]">
              Leave blank to use Article Title and Excerpt automatically.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="post-seo-title" className="block text-xs font-medium text-[#dcdad2]">
                  Meta Title Override
                </label>
                <input
                  id="post-seo-title"
                  type="text"
                  maxLength={140}
                  value={draft.seoTitle}
                  onChange={(e) =>
                    setDraft((prev) => (prev ? { ...prev, seoTitle: e.target.value } : prev))
                  }
                  placeholder="Custom <title> tag..."
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="post-seo-desc" className="block text-xs font-medium text-[#dcdad2]">
                  Meta Description Override
                </label>
                <input
                  id="post-seo-desc"
                  type="text"
                  maxLength={260}
                  value={draft.seoDescription}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev ? { ...prev, seoDescription: e.target.value } : prev
                    )
                  }
                  placeholder="Custom search snippet summary..."
                  className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-[#f3d587]/60 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-md border border-white/14 px-5 py-2.5 text-sm font-medium text-[#c8c5bc] hover:border-white/30 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !d1Connected}
              className="rounded-md bg-white px-6 py-2.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving to D1..."
                : isEditing
                  ? "Save & Revalidate Post"
                  : "Save Post to D1"}
            </button>
          </div>
        </form>
      </section>
    );
  }

  // ==================== LIST VIEW ====================
  return (
    <section aria-labelledby="posts-control-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="posts-control-heading" className="font-display text-2xl font-semibold text-white">
            Docs &amp; Article Control
          </h2>
          <p className="mt-1 text-xs text-[#a8a69e]">
            Create, edit, publish, draft, or remove posts backed directly by Cloudflare D1 (`docs_articles`).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {d1Connected && seededCount === 0 && !tableMissing && (
            <button
              type="button"
              onClick={handleSeedBuiltIn}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/45 bg-amber-300/12 px-4 py-2.5 text-xs font-semibold text-[#f3d587] transition hover:bg-amber-300/20 disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{seeding ? "Seeding..." : "Import 5 Built-in Posts to D1"}</span>
            </button>
          )}
          <button
            type="button"
            disabled={!d1Connected || Boolean(tableMissing)}
            onClick={() => {
              setSlugLocked(false);
              setFeedback(null);
              setDraft(createEmptyDraft());
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Post</span>
          </button>
        </div>
      </div>

      {(!d1Connected || tableMissing) && (
        <div
          role="status"
          className="rounded-xl border border-amber-300/35 bg-amber-300/10 p-4 text-xs leading-relaxed text-[#f3d587]"
        >
          {tableMissing ? (
            <span>
              The <code className="font-mono">docs_articles</code> table was not found in your D1
              database. Run <code className="font-mono">npm run db:init</code> once to create tables.
            </span>
          ) : (
            <span>
              Cloudflare D1 is not configured in this environment. Set{" "}
              <code className="font-mono">CLOUDFLARE_ACCOUNT_ID</code>,{" "}
              <code className="font-mono">CLOUDFLARE_D1_DATABASE_ID</code>, and{" "}
              <code className="font-mono">CLOUDFLARE_API_TOKEN</code> to enable live editing.
            </span>
          )}
        </div>
      )}

      {d1Connected && seededCount === 0 && !tableMissing && (
        <div
          role="status"
          className="rounded-xl border border-white/12 bg-[#111216] p-4 text-xs text-[#dcdad2]"
        >
          <span className="font-semibold text-[#f3d587]">D1 `docs_articles` is empty right now:</span>{" "}
          `/docs` is currently displaying the 5 built-in articles as fallback. Click{" "}
          <strong className="text-white">Import 5 Built-in Posts to D1</strong> above to edit or manage them in D1, or create a brand-new post.
        </div>
      )}

      <div aria-live="polite" className="min-h-[0.5rem]">
        {feedback && (
          <div
            role="status"
            className={`rounded-lg border px-4 py-3 text-xs ${
              feedback.type === "error"
                ? "border-red-400/35 bg-red-500/10 text-red-200"
                : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111216] p-4 md:flex-row md:items-center md:justify-between">
        <search className="relative w-full md:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8a69e]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Filter posts"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title or slug..."
            className="w-full rounded-lg border border-white/12 bg-white/[0.04] py-2 pr-3 pl-9 text-xs text-white placeholder:text-[#8c8a82] focus:border-[#f3d587]/60 focus:outline-none"
          />
        </search>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | DocArticleStatus)}
            className="rounded-lg border border-white/12 bg-[#0b0c10] px-3 py-2 text-xs text-[#dcdad2] focus:border-[#f3d587]/60 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "All" | DocCategory)}
            className="rounded-lg border border-white/12 bg-[#0b0c10] px-3 py-2 text-xs text-[#dcdad2] focus:border-[#f3d587]/60 focus:outline-none"
          >
            {DOC_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Article Rows */}
      <div className="space-y-3">
        {visibleArticles.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#111216] p-10 text-center text-sm text-[#a8a69e]">
            No articles match your current filter.
          </div>
        ) : (
          visibleArticles.map((article) => {
            const isDraft = article.status === "draft";
            const isBusy = busySlug === article.slug;
            const confirmingDelete = confirmDeleteSlug === article.slug;
            const editable = d1Connected && (seededCount > 0 || Boolean(article.createdAt));

            return (
              <div
                key={article.slug}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#111216] p-5 transition hover:border-white/20 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-medium text-[#f3d587]">{article.category}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        isDraft
                          ? "border-amber-300/35 bg-amber-300/10 text-amber-200"
                          : "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      }`}
                    >
                      {isDraft ? "Draft" : "Published"}
                    </span>
                    {article.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-white">
                        <Star className="h-2.5 w-2.5 text-[#f3d587]" aria-hidden="true" />
                        Featured
                      </span>
                    )}
                    <span className="font-mono text-[#8c8a82]">/docs/{article.slug}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                    {article.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#b5b2a8]">
                    {article.excerpt}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#8c8a82]">
                    {article.publishedAt} · {article.readTime} · {article.author}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={`/docs/${article.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open public article"
                    className="inline-flex items-center gap-1 rounded-md border border-white/12 px-3 py-1.5 text-xs text-[#dcdad2] transition hover:border-white/30 hover:text-white"
                  >
                    <span>View</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>

                  {editable && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickToggleStatus(article)}
                        className="rounded-md border border-white/12 px-3 py-1.5 text-xs text-[#dcdad2] transition hover:border-amber-300/40 hover:text-[#f3d587] disabled:opacity-50"
                      >
                        {isDraft ? "Publish" : "Set Draft"}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setFeedback(null);
                          setDraft(articleToDraft(article));
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/16 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:border-amber-300/45"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {confirmingDelete ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(article.slug)}
                            className="rounded-md border border-red-400/50 bg-red-500/20 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/30"
                          >
                            {isBusy ? "..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlug(null)}
                            className="rounded-md border border-white/12 px-2.5 py-1.5 text-xs text-[#a8a69e] hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${article.title}`}
                          onClick={() => setConfirmDeleteSlug(article.slug)}
                          className="rounded-md border border-white/10 p-1.5 text-[#a8a69e] transition hover:border-red-400/40 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
