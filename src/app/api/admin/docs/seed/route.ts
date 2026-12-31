import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isD1Configured } from "@/lib/d1";
import { seedDocsArticlesToD1 } from "@/lib/docs-repo";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured in environment variables." },
      { status: 503 }
    );
  }

  try {
    const result = await seedDocsArticlesToD1();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[api/admin/docs/seed] Seed failed:", err);
    return NextResponse.json({ error: "Failed to seed built-in articles into D1." }, { status: 502 });
  }
}
