import { connection, NextResponse } from "next/server";
import {
  lookupDomainRecord,
  lookupTldMatrix,
  normalizeDomainInput,
} from "@/lib/domain-whois";

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") ?? "";
  const includeMatrix = searchParams.get("matrix") !== "0";

  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ ok: false, error: normalized.error }, { status: 400 });
  }

  const { domain, baseName, tld } = normalized;

  const [primary, matrix] = await Promise.all([
    lookupDomainRecord(domain, baseName, tld),
    includeMatrix ? lookupTldMatrix(baseName, tld) : Promise.resolve([]),
  ]);

  return NextResponse.json({
    ok: true,
    primary,
    suggestions: matrix,
  });
}
