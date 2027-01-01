import { connection, NextResponse } from "next/server";
import { normalizeDomainInput } from "@/lib/domain-whois";
import { fetchFullWhoisDossier } from "@/lib/whois-service";

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") ?? "";
  const includeMatrix = searchParams.get("matrix") !== "0";
  const rawRegion = searchParams.get("region")?.toLowerCase();
  const region = rawRegion === "bd" ? "bd" : rawRegion === "us" ? "us" : undefined;

  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ ok: false, error: normalized.error }, { status: 400 });
  }

  const { domain, baseName, tld } = normalized;
  const dossier = await fetchFullWhoisDossier(domain, baseName, tld, includeMatrix, region);

  return NextResponse.json({
    ok: true,
    ...dossier,
  });
}
