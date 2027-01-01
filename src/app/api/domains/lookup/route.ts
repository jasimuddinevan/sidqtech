import { connection, NextResponse } from "next/server";
import { normalizeDomainInput } from "@/lib/domain-whois";
import {
  buildRateLimitHeaders,
  consumeDomainRateLimit,
  extractClientIp,
  type RateLimitScope,
} from "@/lib/rate-limit";
import { fetchFullWhoisDossier } from "@/lib/whois-service";

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") ?? "";
  const includeMatrix = searchParams.get("matrix") !== "0";
  const rawRegion = searchParams.get("region")?.toLowerCase();
  const region = rawRegion === "bd" ? "bd" : rawRegion === "us" ? "us" : undefined;

  const rawScope = searchParams.get("scope")?.toLowerCase();
  const scope: RateLimitScope = rawScope === "whois" ? "whois" : "register";

  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ ok: false, error: normalized.error }, { status: 400 });
  }

  const clientIp = extractClientIp(request);
  const rateLimit = consumeDomainRateLimit(scope, clientIp);
  const rlHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    const label = scope === "whois" ? "WHOIS lookup" : "domain availability check";
    return NextResponse.json(
      {
        ok: false,
        error: `Rate limit exceeded: max ${rateLimit.limit} ${label} requests per minute. Try again in ${rateLimit.retryAfterSeconds}s.`,
        retryAfterSeconds: rateLimit.retryAfterSeconds,
        rateLimit,
      },
      { status: 429, headers: rlHeaders }
    );
  }

  const { domain, baseName, tld } = normalized;
  const dossier = await fetchFullWhoisDossier(domain, baseName, tld, includeMatrix, region);

  return NextResponse.json(
    {
      ok: true,
      ...dossier,
    },
    { headers: rlHeaders }
  );
}
