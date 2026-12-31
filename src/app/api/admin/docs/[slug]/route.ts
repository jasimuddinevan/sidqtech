import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isD1Configured } from "@/lib/d1";
import {
  deleteAdminDocArticle,
  upsertAdminDocArticle,
  validateAdminDocPayload,
} from "@/lib/docs-repo";

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured in environment variables." },
      { status: 503 }
    );
  }

  const { slug } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request." }, { status: 400 });
  }

  const normalizedBody =
    body && typeof body === "object" ? { ...(body as Record<string, unknown>), slug } : body;
  const { data, error } = validateAdminDocPayload(normalizedBody);
  if (error || !data) {
    return NextResponse.json({ error: error ?? "Invalid post data." }, { status: 400 });
  }

  try {
    const article = await upsertAdminDocArticle(data);
    return NextResponse.json({ ok: true, article });
  } catch (err) {
    console.error("[api/admin/docs/[slug]] Update failed:", err);
    return NextResponse.json({ error: "Failed to save post to Cloudflare D1." }, { status: 502 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured in environment variables." },
      { status: 503 }
    );
  }

  const { slug } = await context.params;

  try {
    await deleteAdminDocArticle(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/docs/[slug]] Delete failed:", err);
    return NextResponse.json({ error: "Failed to delete post from Cloudflare D1." }, { status: 502 });
  }
}
