import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { parseWhoisPathSegment } from "@/lib/domain-whois";
import {
  buildRateLimitHeaders,
  consumeDomainRateLimit,
  extractClientIp,
} from "@/lib/rate-limit";
import {
  countryHeaderToRegion,
  isCrawlerUserAgent,
  isRegionCode,
  localizedPath,
  REGION_COOKIE_NAME,
  type RegionCode,
} from "@/lib/geo";

const GEO_ROUTED_PATHS = new Set<string>([
  "/",
  "/meta-ads",
  "/web-engineering",
  "/post-ai-application-security",
  "/seo-in-core-software-system",
  "/domains",
]);

const LEGACY_AAS_PATHS = new Set<string>(["/aas", "/us/aas", "/bd/aas"]);
const LEGACY_SEO_PATHS = new Set<string>(["/seo", "/us/seo", "/bd/seo"]);
const LEGACY_WEB_PATHS = new Set<string>(["/web-design", "/us/web-design", "/bd/web-design"]);
const LEGACY_DOMAIN_PATHS = new Set<string>(["/domain", "/us/domain", "/bd/domain"]);
const GLOBAL_WHOIS_ALIAS_PATHS = new Set<string>([
  "/whois",
  "/us/whois",
  "/bd/whois",
  "/us/domains/whois",
  "/bd/domains/whois",
  "/domain/whois",
  "/us/domain/whois",
  "/bd/domain/whois",
]);

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const cleanPath = pathname.replace(/\/+$/, "") || "/";

  // Permanent 308 redirect from legacy /aas, /seo, and /web-design shortcuts to canonical URLs
  if (LEGACY_AAS_PATHS.has(cleanPath)) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/post-ai-application-security";
    return NextResponse.redirect(targetUrl, 308);
  }
  if (LEGACY_SEO_PATHS.has(cleanPath)) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/seo-in-core-software-system";
    return NextResponse.redirect(targetUrl, 308);
  }
  if (LEGACY_WEB_PATHS.has(cleanPath)) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/web-engineering";
    return NextResponse.redirect(targetUrl, 308);
  }
  if (GLOBAL_WHOIS_ALIAS_PATHS.has(cleanPath)) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/domains/whois";
    return NextResponse.redirect(targetUrl, 308);
  }
  if (LEGACY_DOMAIN_PATHS.has(cleanPath)) {
    const targetUrl = request.nextUrl.clone();
    const isBd =
      cleanPath.startsWith("/bd/") ||
      request.cookies.get(REGION_COOKIE_NAME)?.value === "bd" ||
      countryHeaderToRegion(request.headers.get("x-vercel-ip-country")) === "bd";
    targetUrl.pathname = isBd ? "/bd/domains" : "/us/domains";
    return NextResponse.redirect(targetUrl, 308);
  }

  // Always send /bd/* specialty pages straight to /us/* until dedicated BD pages launch
  if (pathname === "/bd/meta-ads" || pathname === "/bd/meta-ads/") {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/meta-ads";
    return NextResponse.redirect(targetUrl, 307);
  }
  if (pathname === "/bd/web-engineering" || pathname === "/bd/web-engineering/") {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/web-engineering";
    return NextResponse.redirect(targetUrl, 307);
  }
  if (
    pathname === "/bd/post-ai-application-security" ||
    pathname === "/bd/post-ai-application-security/"
  ) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/post-ai-application-security";
    return NextResponse.redirect(targetUrl, 307);
  }
  if (
    pathname === "/bd/seo-in-core-software-system" ||
    pathname === "/bd/seo-in-core-software-system/"
  ) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = "/us/seo-in-core-software-system";
    return NextResponse.redirect(targetUrl, 307);
  }

  // Global canonical WHOIS dynamic route: /domains/whois/[domain]
  // Validates syntax/scanner extensions (-> 404) and 308-consolidates regional/short aliases.
  const dynamicWhoisMatch = cleanPath.match(
    /^(?:\/(?:us|bd))?(?:\/domains?\/whois|\/whois)\/([^/]+)$/
  );
  if (dynamicWhoisMatch) {
    const parsedDomain = parseWhoisPathSegment(dynamicWhoisMatch[1]);
    if (!parsedDomain) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const canonicalTarget = `/domains/whois/${parsedDomain.domain}`;
    if (cleanPath !== canonicalTarget) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = canonicalTarget;
      return NextResponse.redirect(targetUrl, 308);
    }

    const isPrefetch =
      request.headers.get("next-router-prefetch") === "1" ||
      request.headers.get("purpose") === "prefetch";
    if (!isPrefetch && !isCrawlerUserAgent(request.headers.get("user-agent"))) {
      const clientIp = extractClientIp(request);
      const rl = consumeDomainRateLimit("whois", clientIp);
      const rlHeaders = buildRateLimitHeaders(rl);
      if (!rl.allowed) {
        return new NextResponse(
          `Rate limit exceeded: maximum ${rl.limit} WHOIS searches per minute. Retry in ${rl.retryAfterSeconds}s.`,
          {
            status: 429,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              ...rlHeaders,
            },
          }
        );
      }
      const nextRes = NextResponse.next();
      for (const [k, v] of Object.entries(rlHeaders)) {
        nextRes.headers.set(k, v);
      }
      return nextRes;
    }

    return NextResponse.next();
  }

  // Ignore already-prefixed regional routes quickly
  if (
    pathname === "/us" ||
    pathname === "/bd" ||
    pathname.startsWith("/us/") ||
    pathname.startsWith("/bd/")
  ) {
    return NextResponse.next();
  }

  // Only inspect base routes that should geo-route to /us or /bd
  if (!GEO_ROUTED_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  // Let search & ad-review crawlers index the canonical page without forced redirects
  const userAgent = request.headers.get("user-agent");
  if (isCrawlerUserAgent(userAgent)) {
    return NextResponse.next();
  }

  // 1) Explicit ?country=bd|us preview override (great for testing locally or in QA)
  const queryCountry = searchParams.get("country")?.toLowerCase();
  const queryRegion = isRegionCode(queryCountry) ? queryCountry : null;

  // 2) Manual cookie override chosen via the Region Switcher
  const cookieRegionRaw = request.cookies.get(REGION_COOKIE_NAME)?.value;
  const cookieRegion = isRegionCode(cookieRegionRaw) ? cookieRegionRaw : null;

  // 3) Vercel Edge Geo-IP header (automatically injected in Vercel production/preview)
  const vercelCountry = request.headers.get("x-vercel-ip-country");
  const geoRegion = countryHeaderToRegion(vercelCountry);

  const resolvedRegion: RegionCode | null = queryRegion ?? cookieRegion ?? geoRegion;

  // In local dev without Vercel geo headers, cookie, or ?country param, render base route directly
  if (!resolvedRegion) {
    return NextResponse.next();
  }

  const targetPath = localizedPath(
    resolvedRegion,
    pathname as
      | "/"
      | "/meta-ads"
      | "/web-engineering"
      | "/post-ai-application-security"
      | "/seo-in-core-software-system"
      | "/domains"
  );
  const targetUrl = request.nextUrl.clone();
  targetUrl.pathname = targetPath;
  if (queryRegion) {
    targetUrl.searchParams.delete("country");
  }

  const response = NextResponse.redirect(targetUrl, 307);
  response.headers.set("x-detected-region", resolvedRegion);
  response.headers.set("Vary", "x-vercel-ip-country, Cookie");
  if (queryRegion) {
    response.cookies.set(REGION_COOKIE_NAME, queryRegion, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: [
    "/",
    "/meta-ads",
    "/bd/meta-ads",
    "/web-engineering",
    "/bd/web-engineering",
    "/web-design",
    "/us/web-design",
    "/bd/web-design",
    "/post-ai-application-security",
    "/bd/post-ai-application-security",
    "/seo-in-core-software-system",
    "/bd/seo-in-core-software-system",
    "/domains",
    "/domains/whois/:domain",
    "/bd/domains/whois",
    "/bd/domains/whois/:domain",
    "/us/domains/whois",
    "/us/domains/whois/:domain",
    "/whois",
    "/whois/:domain",
    "/bd/whois",
    "/bd/whois/:domain",
    "/us/whois",
    "/us/whois/:domain",
    "/domain",
    "/us/domain",
    "/bd/domain",
    "/domain/whois",
    "/domain/whois/:domain",
    "/us/domain/whois",
    "/us/domain/whois/:domain",
    "/bd/domain/whois",
    "/bd/domain/whois/:domain",
    "/aas",
    "/us/aas",
    "/bd/aas",
    "/seo",
    "/us/seo",
    "/bd/seo",
  ],
};
