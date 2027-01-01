export type RegionCode = "us" | "bd";

export const DEFAULT_REGION: RegionCode = "us";
export const SUPPORTED_REGIONS: readonly RegionCode[] = ["us", "bd"] as const;
export const REGION_COOKIE_NAME = "vx_region";

export function isRegionCode(value: string | null | undefined): value is RegionCode {
  return value === "us" || value === "bd";
}

export function countryHeaderToRegion(country: string | null | undefined): RegionCode | null {
  if (!country) return null;
  const code = country.trim().toUpperCase();
  if (code === "BD") return "bd";
  if (code === "US") return "us";
  // Any other international country currently falls back to the US master experience
  return "us";
}

const CRAWLER_USER_AGENT_RE =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|meta-externalagent|lighthouse|pagespeed|pingdom|preview|embedly|whatsapp|telegram|discord|twitterbot|linkedinbot/i;

export function isCrawlerUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return CRAWLER_USER_AGENT_RE.test(userAgent);
}

/**
 * Returns the canonical regionalized path for a given base route.
 * WHOIS stays globally canonical (/domains/whois), /domains splits by region (/bd/domains vs /us/domains),
 * and other specialty service pages currently resolve under /us/*.
 */
export function localizedPath(
  region: RegionCode,
  basePath:
    | "/"
    | "/meta-ads"
    | "/web-engineering"
    | "/post-ai-application-security"
    | "/seo-in-core-software-system"
    | "/domains"
    | "/domains/whois"
): string {
  if (basePath === "/") return `/${region}`;
  if (basePath === "/domains/whois") return "/domains/whois";
  if (
    (basePath === "/meta-ads" ||
      basePath === "/web-engineering" ||
      basePath === "/post-ai-application-security" ||
      basePath === "/seo-in-core-software-system") &&
    region === "bd"
  ) {
    return `/us${basePath}`;
  }
  return `/${region}${basePath}`;
}

/**
 * Swaps the region prefix on the current pathname while preserving the service route.
 */
export function switchRegionPathname(pathname: string, targetRegion: RegionCode): string {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const whoisDynamicMatch = clean.match(
    /^(?:\/(?:us|bd))?(?:\/domains?\/whois|\/whois)\/([^/]+)$/
  );
  if (whoisDynamicMatch?.[1]) {
    return `/domains/whois/${whoisDynamicMatch[1]}`;
  }
  if (clean === "/whois") {
    return "/domains/whois";
  }
  if (clean === "/" || clean === "/us" || clean === "/bd") {
    return `/${targetRegion}`;
  }
  if (clean === "/meta-ads" || clean === "/us/meta-ads" || clean === "/bd/meta-ads") {
    return "/us/meta-ads";
  }
  if (
    clean === "/web-engineering" ||
    clean === "/us/web-engineering" ||
    clean === "/bd/web-engineering" ||
    clean === "/web-design" ||
    clean === "/us/web-design" ||
    clean === "/bd/web-design"
  ) {
    return "/us/web-engineering";
  }
  if (
    clean === "/post-ai-application-security" ||
    clean === "/us/post-ai-application-security" ||
    clean === "/bd/post-ai-application-security" ||
    clean === "/aas" ||
    clean === "/us/aas" ||
    clean === "/bd/aas"
  ) {
    return "/us/post-ai-application-security";
  }
  if (
    clean === "/seo-in-core-software-system" ||
    clean === "/us/seo-in-core-software-system" ||
    clean === "/bd/seo-in-core-software-system" ||
    clean === "/seo" ||
    clean === "/us/seo" ||
    clean === "/bd/seo"
  ) {
    return "/us/seo-in-core-software-system";
  }
  if (
    clean === "/domains/whois" ||
    clean === "/us/domains/whois" ||
    clean === "/bd/domains/whois" ||
    clean === "/domain/whois" ||
    clean === "/us/domain/whois" ||
    clean === "/bd/domain/whois"
  ) {
    return "/domains/whois";
  }
  if (
    clean === "/domains" ||
    clean === "/us/domains" ||
    clean === "/bd/domains" ||
    clean === "/domain" ||
    clean === "/us/domain" ||
    clean === "/bd/domain"
  ) {
    return `/${targetRegion}/domains`;
  }
  return `/${targetRegion}`;
}

export function persistRegionCookie(targetRegion: RegionCode): void {
  if (typeof document === "undefined") return;
  document.cookie = `${REGION_COOKIE_NAME}=${targetRegion}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}
