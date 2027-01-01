export type DomainAvailabilityStatus =
  | "available"
  | "registered"
  | "likely_available"
  | "unknown";

export interface DomainWhoisRecord {
  domain: string;
  tld: string;
  baseName: string;
  status: DomainAvailabilityStatus;
  source: "rdap+dns" | "rdap" | "dns" | "dynadot" | "none";
  registrar: string | null;
  registrarUrl: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  expiresAt: string | null;
  registryStatuses: string[];
  nameservers: string[];
  ipv4Addresses: string[];
  dnssecSigned: boolean | null;
  whoisServer: string | null;
  registryUrl: string | null;
  rawRdap: Record<string, unknown> | null;
  note: string | null;
  checkedAt: string;
  price?: string | null;
  currency?: string | null;
  premium?: boolean;
}

export interface TldSuggestionItem {
  domain: string;
  tld: string;
  status: DomainAvailabilityStatus;
  price?: string | null;
  currency?: string | null;
  premium?: boolean;
}

const HOSTNAME_RE =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const SINGLE_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const RESERVED_TLDS = new Set([
  "local",
  "localhost",
  "internal",
  "lan",
  "home",
  "arpa",
  "test",
  "invalid",
]);

export const SUGGESTION_TLDS = ["com", "ai", "io", "dev", "net", "org"] as const;

export function normalizeDomainInput(
  rawInput: string
): { domain: string; baseName: string; tld: string } | { error: string } {
  let cleaned = rawInput.trim().toLowerCase();
  if (!cleaned) {
    return { error: "Please enter a domain name (e.g. sidqtech.com or yourbrand)." };
  }

  cleaned = cleaned.replace(/^https?:\/\//i, "");
  cleaned = cleaned.split(/[/?#]/)[0] ?? "";
  cleaned = cleaned.replace(/:\d+$/, "");
  cleaned = cleaned.replace(/^www\./, "");
  cleaned = cleaned.replace(/\.+$/, "");

  // If user typed just a brand label without a dot (e.g. "sidqtech"), default to ".com"
  if (SINGLE_LABEL_RE.test(cleaned)) {
    cleaned = `${cleaned}.com`;
  }

  let asciiHost = cleaned;
  try {
    asciiHost = new URL(`https://${cleaned}`).hostname.toLowerCase();
  } catch {
    return { error: "Please enter a valid domain name (e.g. example.com)." };
  }

  if (
    asciiHost.length > 253 ||
    IPV4_RE.test(asciiHost) ||
    !HOSTNAME_RE.test(asciiHost)
  ) {
    return { error: "Please enter a valid public domain name (e.g. sidqtech.com)." };
  }

  const parts = asciiHost.split(".");
  const tld = parts[parts.length - 1] ?? "";
  const baseName = parts[0] ?? "";
  if (tld.length < 2 || RESERVED_TLDS.has(tld)) {
    return { error: "Please enter a public domain extension (e.g. .com, .ai, .io, .dev)." };
  }

  return { domain: asciiHost, baseName, tld };
}

function getPreferredRdapUrls(domain: string, tld: string): string[] {
  const encoded = encodeURIComponent(domain);
  const urls: string[] = [];

  if (tld === "com") {
    urls.push(`https://rdap.verisign.com/com/v1/domain/${encoded}`);
  } else if (tld === "net") {
    urls.push(`https://rdap.verisign.com/net/v1/domain/${encoded}`);
  } else if (tld === "org") {
    urls.push(`https://rdap.publicinterestregistry.org/rdap/domain/${encoded}`);
  } else if (tld === "dev" || tld === "app" || tld === "page") {
    urls.push(`https://pubapi.registry.google/rdap/domain/${encoded}`);
  }

  urls.push(`https://rdap.org/domain/${encoded}`);
  return urls;
}

interface RdapFetchResult {
  kind: "found" | "not_found" | "unsupported";
  url: string;
  data?: Record<string, unknown>;
}

async function fetchRdap(domain: string, tld: string, timeoutMs = 5500): Promise<RdapFetchResult> {
  const candidates = getPreferredRdapUrls(domain, tld);

  for (const endpoint of candidates) {
    try {
      const res = await fetch(endpoint, {
        headers: {
          Accept: "application/rdap+json, application/json",
          "User-Agent": "SidqTech-DomainIntel/1.0",
        },
        redirect: "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (res.status === 404) {
        return { kind: "not_found", url: endpoint };
      }

      if (res.ok) {
        const json = (await res.json()) as Record<string, unknown>;
        return { kind: "found", url: endpoint, data: json };
      }
    } catch {
      // Try next RDAP candidate seamlessly
    }
  }

  return { kind: "unsupported", url: candidates[candidates.length - 1] };
}

interface DnsProbeResult {
  status: number | null;
  nameservers: string[];
  ipv4Addresses: string[];
}

async function fetchDoHRecord(
  domain: string,
  type: "NS" | "A",
  timeoutMs = 3500
): Promise<{ status: number | null; values: string[] }> {
  try {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`,
      {
        headers: { Accept: "application/dns-json" },
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      }
    );
    if (!res.ok) return { status: null, values: [] };
    const json = (await res.json()) as {
      Status?: number;
      Answer?: Array<{ type?: number; data?: string }>;
    };

    const expectedType = type === "NS" ? 2 : 1;
    const values = (json.Answer ?? [])
      .filter((a) => a.type === expectedType && typeof a.data === "string")
      .map((a) => (a.data ?? "").replace(/\.$/, ""))
      .filter(Boolean);

    return {
      status: typeof json.Status === "number" ? json.Status : null,
      values,
    };
  } catch {
    return { status: null, values: [] };
  }
}

async function queryDns(domain: string): Promise<DnsProbeResult> {
  const [nsRes, aRes] = await Promise.all([
    fetchDoHRecord(domain, "NS"),
    fetchDoHRecord(domain, "A"),
  ]);

  return {
    status: nsRes.status ?? aRes.status,
    nameservers: Array.from(new Set(nsRes.values)),
    ipv4Addresses: Array.from(new Set(aRes.values)),
  };
}

function extractVcardProperty(vcardArray: unknown, propName: string): string | null {
  if (!Array.isArray(vcardArray) || vcardArray.length < 2) return null;
  const entries = vcardArray[1];
  if (!Array.isArray(entries)) return null;
  for (const item of entries) {
    if (Array.isArray(item) && item[0] === propName && typeof item[3] === "string") {
      const cleaned = item[3].trim();
      if (cleaned) return cleaned;
    }
  }
  return null;
}

function parseRdapDetails(data: Record<string, unknown>) {
  let registrar: string | null = null;
  let registrarUrl: string | null = null;

  const entities = Array.isArray(data.entities) ? data.entities : [];
  for (const entity of entities) {
    if (!entity || typeof entity !== "object") continue;
    const ent = entity as Record<string, unknown>;
    const roles = Array.isArray(ent.roles) ? ent.roles : [];
    if (roles.includes("registrar")) {
      registrar = extractVcardProperty(ent.vcardArray, "fn");
      if (!registrar && typeof ent.handle === "string") {
        registrar = ent.handle;
      }
      const links = Array.isArray(ent.links) ? ent.links : [];
      for (const link of links) {
        if (link && typeof link === "object") {
          const href = (link as { href?: unknown }).href;
          if (typeof href === "string" && href.startsWith("http")) {
            registrarUrl = href;
            break;
          }
        }
      }
      if (registrar) break;
    }
  }

  let createdAt: string | null = null;
  let updatedAt: string | null = null;
  let expiresAt: string | null = null;
  const events = Array.isArray(data.events) ? data.events : [];
  for (const ev of events) {
    if (!ev || typeof ev !== "object") continue;
    const action = (ev as { eventAction?: unknown }).eventAction;
    const date = (ev as { eventDate?: unknown }).eventDate;
    if (typeof action !== "string" || typeof date !== "string") continue;
    if (action === "registration") createdAt = date;
    else if (action === "expiration") expiresAt = date;
    else if (action === "last changed" || action === "last update of RDAP database") {
      if (!updatedAt || action === "last changed") updatedAt = date;
    }
  }

  const statuses = Array.isArray(data.status)
    ? data.status.filter((s): s is string => typeof s === "string")
    : [];

  const nameservers = Array.isArray(data.nameservers)
    ? data.nameservers
        .map((ns) =>
          ns && typeof ns === "object" && typeof (ns as { ldhName?: unknown }).ldhName === "string"
            ? ((ns as { ldhName: string }).ldhName).toLowerCase()
            : null
        )
        .filter((v): v is string => Boolean(v))
    : [];

  const secureDNS = data.secureDNS as { delegationSigned?: unknown } | undefined;
  const dnssecSigned =
    secureDNS && typeof secureDNS.delegationSigned === "boolean"
      ? secureDNS.delegationSigned
      : null;

  const whoisServer = typeof data.port43 === "string" ? data.port43 : null;

  return {
    registrar,
    registrarUrl,
    createdAt,
    updatedAt,
    expiresAt,
    registryStatuses: statuses,
    nameservers,
    dnssecSigned,
    whoisServer,
  };
}

/**
 * Queries authoritative ICANN RDAP + Cloudflare DNS-over-HTTPS in parallel
 * for real-time domain availability and full WHOIS/RDAP records.
 */
export async function lookupDomainRecord(
  domain: string,
  baseName: string,
  tld: string
): Promise<DomainWhoisRecord> {
  const checkedAt = new Date().toISOString();
  const [rdap, dns] = await Promise.all([fetchRdap(domain, tld), queryDns(domain)]);

  if (rdap.kind === "found" && rdap.data) {
    const parsed = parseRdapDetails(rdap.data);
    const mergedNs = Array.from(new Set([...parsed.nameservers, ...dns.nameservers]));
    return {
      domain,
      tld,
      baseName,
      status: "registered",
      source: dns.status !== null ? "rdap+dns" : "rdap",
      ...parsed,
      nameservers: mergedNs,
      ipv4Addresses: dns.ipv4Addresses,
      registryUrl: rdap.url,
      rawRdap: rdap.data,
      note: null,
      checkedAt,
    };
  }

  if (rdap.kind === "not_found") {
    const dnsActive = dns.nameservers.length > 0 || dns.ipv4Addresses.length > 0;
    return {
      domain,
      tld,
      baseName,
      status: dnsActive ? "registered" : "available",
      source: "rdap+dns",
      registrar: null,
      registrarUrl: null,
      createdAt: null,
      updatedAt: null,
      expiresAt: null,
      registryStatuses: [],
      nameservers: dns.nameservers,
      ipv4Addresses: dns.ipv4Addresses,
      dnssecSigned: null,
      whoisServer: null,
      registryUrl: rdap.url,
      rawRdap: null,
      note: dnsActive
        ? "DNS records detected even though public RDAP returned no record."
        : "No registration record found in authoritative RDAP registry or public DNS.",
      checkedAt,
    };
  }

  // Fallback when registry does not publish an open RDAP server (e.g. certain ccTLDs like .bd)
  if (dns.status === 0 && (dns.nameservers.length > 0 || dns.ipv4Addresses.length > 0)) {
    return {
      domain,
      tld,
      baseName,
      status: "registered",
      source: "dns",
      registrar: null,
      registrarUrl: null,
      createdAt: null,
      updatedAt: null,
      expiresAt: null,
      registryStatuses: ["active dns"],
      nameservers: dns.nameservers,
      ipv4Addresses: dns.ipv4Addresses,
      dnssecSigned: null,
      whoisServer: null,
      registryUrl: null,
      rawRdap: null,
      note: `Active nameservers detected via Anycast DNS. The .${tld} registry does not expose an open public JSON RDAP/WHOIS endpoint.`,
      checkedAt,
    };
  }

  if (dns.status === 3) {
    return {
      domain,
      tld,
      baseName,
      status: "likely_available",
      source: "dns",
      registrar: null,
      registrarUrl: null,
      createdAt: null,
      updatedAt: null,
      expiresAt: null,
      registryStatuses: [],
      nameservers: [],
      ipv4Addresses: [],
      dnssecSigned: null,
      whoisServer: null,
      registryUrl: null,
      rawRdap: null,
      note: `NXDOMAIN in public DNS, and the .${tld} registry does not publish public JSON RDAP data. Confirm directly at registration.`,
      checkedAt,
    };
  }

  return {
    domain,
    tld,
    baseName,
    status: "unknown",
    source: "none",
    registrar: null,
    registrarUrl: null,
    createdAt: null,
    updatedAt: null,
    expiresAt: null,
    registryStatuses: [],
    nameservers: [],
    ipv4Addresses: [],
    dnssecSigned: null,
    whoisServer: null,
    registryUrl: null,
    rawRdap: null,
    note: "Registry lookup timed out or is temporarily unavailable.",
    checkedAt,
  };
}

/**
 * Checks quick availability across flagship TLDs (.com, .ai, .io, .dev, .net, .org) in parallel.
 */
export async function lookupTldMatrix(
  baseName: string,
  primaryTld: string
): Promise<TldSuggestionItem[]> {
  if (!SINGLE_LABEL_RE.test(baseName)) return [];

  const targetTlds = Array.from(
    new Set(SUGGESTION_TLDS.filter((ext) => ext !== primaryTld))
  ).slice(0, 5);

  const checks = await Promise.allSettled(
    targetTlds.map(async (ext): Promise<TldSuggestionItem> => {
      const candidate = `${baseName}.${ext}`;
      const [rdap, nsRes] = await Promise.all([
        fetchRdap(candidate, ext, 4000),
        fetchDoHRecord(candidate, "NS", 3000),
      ]);

      let status: DomainAvailabilityStatus = "unknown";
      if (rdap.kind === "found") {
        status = "registered";
      } else if (rdap.kind === "not_found") {
        status = nsRes.values.length > 0 ? "registered" : "available";
      } else if (nsRes.values.length > 0) {
        status = "registered";
      } else if (nsRes.status === 3) {
        status = "likely_available";
      }

      return { domain: candidate, tld: ext, status };
    })
  );

  return checks
    .filter((r): r is PromiseFulfilledResult<TldSuggestionItem> => r.status === "fulfilled")
    .map((r) => r.value);
}
