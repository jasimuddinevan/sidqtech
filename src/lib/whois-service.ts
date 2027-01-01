import { cacheLife, cacheTag } from "next/cache";
import {
  lookupDomainRecord,
  lookupTldMatrix,
  parseWhoisPathSegment,
  SUGGESTION_TLDS,
  type DomainWhoisRecord,
  type TldSuggestionItem,
} from "@/lib/domain-whois";
export { parseWhoisPathSegment };
import {
  getDynadotConfig,
  isDynadotConfigured,
  searchDynadotDomains,
} from "@/lib/dynadot";
import { lookupPort43Whois } from "@/lib/whois-port43";

export interface FullWhoisDossier {
  primary: DomainWhoisRecord;
  suggestions: TldSuggestionItem[];
  provider: {
    dynadotEnabled: boolean;
    dynadotSandbox: boolean;
    dynadotError: string | null;
  };
}

/**
 * Uncached real-time WHOIS + Port 43 + Cloudflare DoH + Dynadot pricing resolution.
 */
export async function fetchFullWhoisDossier(
  domain: string,
  baseName: string,
  tld: string,
  includeMatrix = true,
  region?: "us" | "bd"
): Promise<FullWhoisDossier> {
  const dynadotEnabled = isDynadotConfigured();
  const dynadotCfg = getDynadotConfig();
  const matrixPriority =
    region === "bd"
      ? (["com", "bd", "com.bd", "ai", "io", "org", "dev", "net"] as const)
      : SUGGESTION_TLDS;

  const matrixTargets = includeMatrix
    ? Array.from(new Set(matrixPriority.filter((ext) => ext !== tld)))
        .slice(0, 6)
        .map((ext) => `${baseName}.${ext}`)
    : [];

  const dynadotTargets = [domain, ...matrixTargets].filter(
    (d) => !d.endsWith(".bd")
  );

  const [primaryRaw, matrixRaw, dynadotBatch] = await Promise.all([
    lookupDomainRecord(domain, baseName, tld),
    includeMatrix ? lookupTldMatrix(baseName, tld, region) : Promise.resolve([]),
    dynadotEnabled && dynadotTargets.length > 0
      ? searchDynadotDomains(dynadotTargets, dynadotCfg.currency)
      : Promise.resolve(null),
  ]);

  let primary: DomainWhoisRecord = primaryRaw;
  let suggestions: TldSuggestionItem[] = matrixRaw;

  // Port 43 TCP WHOIS fallback when RDAP returned no authoritative JSON record
  if (primary.source === "dns" || primary.source === "none") {
    const port43 = await lookupPort43Whois(domain, tld);
    if (port43) {
      primary = {
        ...primary,
        status: port43.notFound
          ? primary.nameservers.length > 0
            ? "registered"
            : "available"
          : port43.registrar || port43.createdAt || port43.nameservers.length > 0
            ? "registered"
            : primary.status,
        source: "whois+dns",
        registrar: port43.registrar ?? primary.registrar,
        createdAt: port43.createdAt ?? primary.createdAt,
        updatedAt: port43.updatedAt ?? primary.updatedAt,
        expiresAt: port43.expiresAt ?? primary.expiresAt,
        registrantOrg: port43.registrantOrg ?? primary.registrantOrg,
        registrantCountry: port43.registrantCountry ?? primary.registrantCountry,
        registryStatuses:
          port43.statuses.length > 0 ? port43.statuses : primary.registryStatuses,
        nameservers:
          port43.nameservers.length > 0
            ? Array.from(new Set([...port43.nameservers, ...primary.nameservers]))
            : primary.nameservers,
        whoisServer: port43.whoisServer ?? primary.whoisServer,
        rawWhoisText: port43.rawText,
        note: port43.notFound
          ? "No registration match returned by Port 43 WHOIS registry."
          : `Verified via Port 43 WHOIS (${port43.whoisServer ?? "registry"}) and DNS.`,
      };
    }
  }

  if (dynadotBatch?.ok) {
    const primaryDyna = dynadotBatch.results[domain];
    if (primaryDyna) {
      primary = {
        ...primary,
        status:
          primaryDyna.available === true
            ? "available"
            : primaryDyna.available === false
              ? "registered"
              : primary.status,
        source: primary.source === "none" ? "dynadot" : primary.source,
        price: primaryDyna.price,
        currency: primaryDyna.currency,
        premium: primaryDyna.premium,
        note: primaryDyna.error
          ? `${primary.note ? `${primary.note} ` : ""}${primaryDyna.error}`
          : primary.note,
      };
    }

    suggestions = matrixRaw.map((item) => {
      const dynaItem = dynadotBatch.results[item.domain];
      if (!dynaItem) return item;
      return {
        ...item,
        status:
          dynaItem.available === true
            ? "available"
            : dynaItem.available === false
              ? "registered"
              : item.status,
        price: dynaItem.price,
        currency: dynaItem.currency,
        premium: dynaItem.premium,
      };
    });
  }

  return {
    primary,
    suggestions,
    provider: {
      dynadotEnabled,
      dynadotSandbox: dynadotCfg.sandbox,
      dynadotError: dynadotBatch && !dynadotBatch.ok ? dynadotBatch.error : null,
    },
  };
}

/**
 * Cached domain dossier for SSR WHOIS routes (/whois/[domain], /[region]/domains/whois/[domain]).
 * Protects RDAP / Port 43 endpoints from crawler bursts and ensures sub-50ms repeat renders.
 */
export async function getCachedWhoisDossier(
  domain: string,
  baseName: string,
  tld: string
): Promise<FullWhoisDossier> {
  "use cache";
  cacheLife("hours");
  cacheTag("whois-lookup", `whois:${domain}`);
  return fetchFullWhoisDossier(domain, baseName, tld, true);
}

/**
 * SEO Indexability Guardrail: only registered domains with verifiable registry data are indexable.
 * Unregistered, thin, or unresolved lookups return noindex to protect Crawl Budget.
 */
export function isWhoisDossierIndexable(record: DomainWhoisRecord): boolean {
  if (record.status !== "registered") return false;
  return Boolean(
    record.registrar ||
      record.createdAt ||
      record.expiresAt ||
      record.nameservers.length > 0
  );
}
