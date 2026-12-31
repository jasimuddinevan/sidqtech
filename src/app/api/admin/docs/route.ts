import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isD1Configured, queryD1 } from "@/lib/d1";
import {
  listAdminDocsArticles,
  listAdminReviewRequests,
  upsertAdminDocArticle,
  validateAdminDocPayload,
} from "@/lib/docs-repo";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const [docsState, leads] = await Promise.all([
    listAdminDocsArticles(),
    listAdminReviewRequests(40),
  ]);

  return NextResponse.json({
    ok: true,
    ...docsState,
    leads,
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured in environment variables." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request." }, { status: 400 });
  }

  const { data, error } = validateAdminDocPayload(body);
  if (error || !data) {
    return NextResponse.json({ error: error ?? "Invalid post data." }, { status: 400 });
  }

  try {
    const existing = await queryD1<{ slug: string }>(
      "SELECT slug FROM docs_articles WHERE slug = ? LIMIT 1;",
      [data.slug],
      { readOnly: true, cacheMode: "no-store" }
    );
    if (existing.results.length > 0) {
      return NextResponse.json(
        { error: `A post with slug "${data.slug}" already exists. Edit it or choose another slug.` },
        { status: 409 }
      );
    }

    const article = await upsertAdminDocArticle(data);
    return NextResponse.json({ ok: true, article }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/docs] Create failed:", err);
    return NextResponse.json({ error: "Failed to create post in Cloudflare D1." }, { status: 502 });
  }
}
