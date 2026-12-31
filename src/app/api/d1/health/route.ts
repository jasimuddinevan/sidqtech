import { connection, NextResponse } from "next/server";
import { isD1Configured, pingD1 } from "@/lib/d1";

export async function GET() {
  await connection();

  if (!isD1Configured()) {
    return NextResponse.json(
      { ok: false, configured: false, message: "Cloudflare D1 env vars are not set." },
      { status: 503 }
    );
  }

  try {
    const status = await pingD1();
    return NextResponse.json({
      ok: true,
      configured: true,
      latencyMs: status.latencyMs,
      ...(status.colo ? { colo: status.colo } : {}),
    });
  } catch (error) {
    console.error("[api/d1/health] D1 ping failed:", error);
    return NextResponse.json(
      { ok: false, configured: true, error: "Could not reach Cloudflare D1." },
      { status: 502 }
    );
  }
}
