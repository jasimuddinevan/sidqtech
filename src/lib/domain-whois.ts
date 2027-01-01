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
  source: "rdap+dns" | "rdap" | "whois+dns" | "dns" | "dynadot" | "none";
  registrar: string | null;
  registrarUrl: string | null;
  registrarIanaId: string | null;
  abuseEmail: string | null;
  abusePhone: string | null;
  registrantName: string | null;
  registrantOrg: string | null;
  registrantCountry: string | null;
  privacyRedacted: boolean;
  registryHandle: string | null;
  transferLock: boolean | null;
  createdAt: string | null;
  updatedAt: string | null;
  expiresAt: string | null;
  registryStatuses: string[];
  nameservers: string[];
  ipv4Addresses: string[];
  ipv6Addresses: string[];
  mxRecords: string[];
  txtRecords: string[];
  caaRecords: string[];
  dnssecSigned: boolean | null;
  whoisServer: string | null;
  registryUrl: string | null;
  rawRdap: Record<string, unknown> | null;
  rawWhoisText?: string | null;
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
  "invalid",
  "test",
  "example",
  "lan",
  "home",
  "arpa",
]);

const BLOCKED_ASSET_EXTENSIONS = new Set([
  "php",
  "asp",
  "aspx",
  "jsp",
  "cgi",
  "env",
  "txt",
  "xml",
  "json",
  "yaml",
  "yml",
  "map",
  "css",
  "js",
  "mjs",
  "ts",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "svg",
  "ico",
  "webp",
  "woff",
  "woff2",
  "pdf",
  "zip",
  "tar",
  "gz",
  "sql",
  "bak",
  "log",
  "conf",
  "ini",
]);

export function parseWhoisPathSegment(rawSegment: string):
  | { domain: string; baseName: string; tld: string }
  | null {
  let decoded = rawSegment;
  try {
    decoded = decodeURIComponent(rawSegment);
  } catch {
    return null;
  }

  const trimmed = decoded.trim().toLowerCase();
  if (!trimmed || !trimmed.includes(".")) {
    return null;
  }

  const normalized = normalizeDomainInput(trimmed);
  if ("error" in normalized) {
    return null;
  }

  if (BLOCKED_ASSET_EXTENSIONS.has(normalized.tld)) {
    return null;
  }

  return normalized;
}

export const SUGGESTION_TLDS = ["com", "bd", "com.bd", "ai", "io", "dev", "net", "org"] as const;
const BD_PRIORITY_SUGGESTION_TLDS = ["com", "bd", "com.bd", "ai", "io", "org", "dev", "net"] as const;
const MULTI_LEVEL_TLDS = new Set([
  "com.bd",
  "net.bd",
  "org.bd",
  "edu.bd",
  "gov.bd",
  "ac.bd",
  "info.bd",
  "co.bd",
  "mil.bd",
  "co.uk",
  "org.uk",
  "com.au",
  "co.in",
]);

let ianaRdapCache: { fetchedAt: number; map: Map<string, string[]> } | null = null;
const IANA_BOOTSTRAP_TTL_MS = 1000 * 60 * 60 * 24;

export function normalizeDomainInput(
  rawInput: string
): { domain: string; baseName: string; tld: string } | { error: string } {
  const trimmed = rawInput.trim().toLowerCase();
  if (!trimmed) {
    return { error: "Please enter a domain name (e.g. sidqtech.com)." };
  }

  let candidate = trimmed.replace(/^https?:\/\//i, "");
  candidate = candidate.split("/")[0]?.split("?")[0]?.split("#")[0] ?? "";
  candidate = candidate.replace(/^www\./i, "").replace(/\.$/, "");

  if (!candidate) {
    return { error: "Please enter a valid domain name." };
  }

  if (!candidate.includes(".") && SINGLE_LABEL_RE.test(candidate)) {
    candidate = `${candidate}.com`;
  }

  let asciiHost = candidate;
  try {
    asciiHost = new URL(`https://${candidate}`).hostname.toLowerCase();
  } catch {
    return { error: "Enter a valid domain format such as example.com or mybrand.ai." };
  }

  if (asciiHost.length > 253 || IPV4_RE.test(asciiHost) || !HOSTNAME_RE.test(asciiHost)) {
    return { error: "Enter a valid public domain name (not an IP address or invalid host)." };
  }

  const labels = asciiHost.split(".");
  let tld = labels[labels.length - 1] ?? "";
  let baseName = labels.slice(0, -1).join(".");

  if (labels.length >= 3) {
    const twoLevelTld = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
    if (MULTI_LEVEL_TLDS.has(twoLevelTld)) {
      tld = twoLevelTld;
      baseName = labels.slice(0, -2).join(".");
    }
  }

  const rootTld = tld.split(".").pop() ?? tld;
  if (rootTld.length < 2 || RESERVED_TLDS.has(rootTld)) {
    return { error: "Please enter a public domain extension (e.g. .com, .bd, .com.bd, .ai, .io)." };
  }

  return { domain: asciiHost, baseName, tld };
}

async function getIanaRdapBaseUrls(tld: string): Promise<string[]> {
  const now = Date.now();
  if (ianaRdapCache && now - ianaRdapCache.fetchedAt < IANA_BOOTSTRAP_TTL_MS) {
    return ianaRdapCache.map.get(tld) ?? [];
  }

  try {
    const res = await fetch("https://data.iana.org/rdap/dns.json", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      services?: Array<[string[], string[]]>;
    };
    const nextMap = new Map<string, string[]>();
    for (const entry of data.services ?? []) {
      const [tlds, urls] = entry;
      if (!Array.isArray(tlds) || !Array.isArray(urls)) continue;
      for (const ext of tlds) {
        if (typeof ext === "string" && urls.length > 0) {
          nextMap.set(ext.toLowerCase(), urls);
        }
      }
    }
    ianaRdapCache = { fetchedAt: now, map: nextMap };
    return nextMap.get(tld) ?? [];
  } catch {
    return [];
  }
}

async function getPreferredRdapUrls(domain: string, tld: string): Promise<string[]> {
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
  } else {
    const ianaBases = await getIanaRdapBaseUrls(tld);
    for (const base of ianaBases.slice(0, 2)) {
      const normalizedBase = base.endsWith("/") ? base : `${base}/`;
      urls.push(`${normalizedBase}domain/${encoded}`);
    }
  }

  urls.push(`https://rdap.org/domain/${encoded}`);
  return Array.from(new Set(urls));
}

interface RdapFetchResult {
  kind: "found" | "not_found" | "unsupported";
  url: string;
  data?: Record<string, unknown>;
}

async function fetchRdap(domain: string, tld: string, timeoutMs = 5500): Promise<RdapFetchResult> {
  const rootTld = tld.split(".").pop() ?? tld;
  // Registries without open public JSON RDAP endpoints (such as .bd / .com.bd) skip straight to fast DNS check
  if (rootTld === "bd") {
    return { kind: "unsupported", url: `https://rdap.org/domain/${encodeURIComponent(domain)}` };
  }

  const candidates = await getPreferredRdapUrls(domain, rootTld);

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

type DohRecordType = "NS" | "A" | "AAAA" | "MX" | "TXT" | "CAA";

const DOH_TYPE_CODE: Record<DohRecordType, number> = {
  A: 1,
  NS: 2,
  MX: 15,
  TXT: 16,
  AAAA: 28,
  CAA: 257,
};

interface DnsProbeResult {
  status: number | null;
  nameservers: string[];
  ipv4Addresses: string[];
  ipv6Addresses: string[];
  mxRecords: string[];
  txtRecords: string[];
  caaRecords: string[];
}

async function fetchDoHRecord(
  domain: string,
  type: DohRecordType,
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

    const expectedType = DOH_TYPE_CODE[type];
    const values = (json.Answer ?? [])
      .filter((a) => a.type === expectedType && typeof a.data === "string")
      .map((a) => {
        const raw = (a.data ?? "").trim();
        if (type === "TXT") {
          return raw.replace(/^"(.*)"$/, "$1").replace(/"\s+"/g, "");
        }
        return raw.replace(/\.$/, "");
      })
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
  const [nsRes, aRes, aaaaRes, mxRes, txtRes, caaRes] = await Promise.all([
    fetchDoHRecord(domain, "NS"),
    fetchDoHRecord(domain, "A"),
    fetchDoHRecord(domain, "AAAA"),
    fetchDoHRecord(domain, "MX"),
    fetchDoHRecord(domain, "TXT"),
    fetchDoHRecord(domain, "CAA"),
  ]);

  return {
    status: nsRes.status ?? aRes.status,
    nameservers: Array.from(new Set(nsRes.values)),
    ipv4Addresses: Array.from(new Set(aRes.values)),
    ipv6Addresses: Array.from(new Set(aaaaRes.values)),
    mxRecords: Array.from(new Set(mxRes.values)),
    txtRecords: Array.from(new Set(txtRes.values)),
    caaRecords: Array.from(new Set(caaRes.values)),
  };
}

function extractVcardProperty(vcardArray: unknown, propName: string): string | null {
  if (!Array.isArray(vcardArray) || vcardArray.length < 2) return null;
  const entries = vcardArray[1];
  if (!Array.isArray(entries)) return null;
  for (const item of entries) {
    if (!Array.isArray(item) || item[0] !== propName) continue;
    const val = item[3];
    if (typeof val === "string") {
      const cleaned = val.replace(/^tel:/i, "").trim();
      if (cleaned) return cleaned;
    } else if (Array.isArray(val)) {
      const joined = val
        .map((part) => (typeof part === "string" ? part.trim() : ""))
        .filter(Boolean)
        .join(", ");
      if (joined) return joined;
    }
  }
  return null;
}

function extractVcardCountry(vcardArray: unknown): string | null {
  if (!Array.isArray(vcardArray) || vcardArray.length < 2) return null;
  const entries = vcardArray[1];
  if (!Array.isArray(entries)) return null;
  for (const item of entries) {
    if (!Array.isArray(item) || item[0] !== "adr") continue;
    const params = item[1] as { cc?: unknown } | undefined;
    if (params && typeof params.cc === "string" && params.cc.trim()) {
      return params.cc.trim().toUpperCase();
    }
    if (Array.isArray(item[3])) {
      const countryPart = item[3][6];
      if (typeof countryPart === "string" && countryPart.trim()) {
        return countryPart.trim();
      }
    }
  }
  return null;
}

function hasRedactionRemark(obj: Record<string, unknown>): boolean {
  const remarks = Array.isArray(obj.remarks) ? obj.remarks : [];
  for (const r of remarks) {
    if (!r || typeof r !== "object") continue;
    const title = String((r as { title?: unknown }).title ?? "");
    const desc = Array.isArray((r as { description?: unknown }).description)
      ? ((r as { description: unknown[] }).description).join(" ")
      : "";
    if (/redact|privacy|withheld/i.test(`${title} ${desc}`)) {
      return true;
    }
  }
  return false;
}

function parseRdapDetails(data: Record<string, unknown>) {
  let registrar: string | null = null;
  let registrarUrl: string | null = null;
  let registrarIanaId: string | null = null;
  let abuseEmail: string | null = null;
  let abusePhone: string | null = null;
  let registrantName: string | null = null;
  let registrantOrg: string | null = null;
  let registrantCountry: string | null = null;
  let privacyRedacted = hasRedactionRemark(data);

  const entities = Array.isArray(data.entities) ? data.entities : [];
  for (const entity of entities) {
    if (!entity || typeof entity !== "object") continue;
    const ent = entity as Record<string, unknown>;
    const roles = Array.isArray(ent.roles) ? ent.roles : [];
    if (hasRedactionRemark(ent)) privacyRedacted = true;

    if (roles.includes("registrar")) {
      registrar = extractVcardProperty(ent.vcardArray, "fn");
      if (!registrar && typeof ent.handle === "string") {
        registrar = ent.handle;
      }

      const publicIds = Array.isArray(ent.publicIds) ? ent.publicIds : [];
      for (const pid of publicIds) {
        if (pid && typeof pid === "object") {
          const pType = String((pid as { type?: unknown }).type ?? "");
          const idVal = (pid as { identifier?: unknown }).identifier;
          if (/iana/i.test(pType) && (typeof idVal === "string" || typeof idVal === "number")) {
            registrarIanaId = String(idVal);
            break;
          }
        }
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

      const nested = Array.isArray(ent.entities) ? ent.entities : [];
      for (const sub of nested) {
        if (!sub || typeof sub !== "object") continue;
        const subEnt = sub as Record<string, unknown>;
        const subRoles = Array.isArray(subEnt.roles) ? subEnt.roles : [];
        if (subRoles.includes("abuse")) {
          abuseEmail = abuseEmail ?? extractVcardProperty(subEnt.vcardArray, "email");
          abusePhone = abusePhone ?? extractVcardProperty(subEnt.vcardArray, "tel");
        }
      }
    }

    if (roles.includes("abuse")) {
      abuseEmail = abuseEmail ?? extractVcardProperty(ent.vcardArray, "email");
      abusePhone = abusePhone ?? extractVcardProperty(ent.vcardArray, "tel");
    }

    if (roles.includes("registrant") || roles.includes("administrative")) {
      registrantName = registrantName ?? extractVcardProperty(ent.vcardArray, "fn");
      registrantOrg = registrantOrg ?? extractVcardProperty(ent.vcardArray, "org");
      registrantCountry = registrantCountry ?? extractVcardCountry(ent.vcardArray);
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

  const transferLock =
    statuses.length > 0
      ? statuses.some((s) => /transfer\s*prohibited/i.test(s.replace(/\s+/g, "")))
      : null;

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
  const registryHandle = typeof data.handle === "string" ? data.handle : null;

  return {
    registrar,
    registrarUrl,
    registrarIanaId,
    abuseEmail,
    abusePhone,
    registrantName,
    registrantOrg,
    registrantCountry,
    privacyRedacted,
    registryHandle,
    transferLock,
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
      ipv6Addresses: dns.ipv6Addresses,
      mxRecords: dns.mxRecords,
      txtRecords: dns.txtRecords,
      caaRecords: dns.caaRecords,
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
      registrarIanaId: null,
      abuseEmail: null,
      abusePhone: null,
      registrantName: null,
      registrantOrg: null,
      registrantCountry: null,
      privacyRedacted: false,
      registryHandle: null,
      transferLock: null,
      createdAt: null,
      updatedAt: null,
      expiresAt: null,
      registryStatuses: [],
      nameservers: dns.nameservers,
      ipv4Addresses: dns.ipv4Addresses,
      ipv6Addresses: dns.ipv6Addresses,
      mxRecords: dns.mxRecords,
      txtRecords: dns.txtRecords,
      caaRecords: dns.caaRecords,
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
      registrarIanaId: null,
      abuseEmail: null,
      abusePhone: null,
      registrantName: null,
      registrantOrg: null,
      registrantCountry: null,
      privacyRedacted: false,
      registryHandle: null,
      transferLock: null,
      createdAt: null,
      updatedAt: null,
      expiresAt: null,
      registryStatuses: ["active dns"],
      nameservers: dns.nameservers,
      ipv4Addresses: dns.ipv4Addresses,
      ipv6Addresses: dns.ipv6Addresses,
      mxRecords: dns.mxRecords,
      txtRecords: dns.txtRecords,
      caaRecords: dns.caaRecords,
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
      registrarIanaId: null,
      abuseEmail: null,
      abusePhone: null,
      registrantName: null,
      registrantOrg: null,
      registrantCountry: null,
      privacyRedacted: false,
      registryHandle: null,
      transferLock: null,
      createdAt: null,
      updatedAt: null,
      expiresAt: null,
      registryStatuses: [],
      nameservers: [],
      ipv4Addresses: [],
      ipv6Addresses: [],
      mxRecords: [],
      txtRecords: [],
      caaRecords: [],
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
    registrarIanaId: null,
    abuseEmail: null,
    abusePhone: null,
    registrantName: null,
    registrantOrg: null,
    registrantCountry: null,
    privacyRedacted: false,
    registryHandle: null,
    transferLock: null,
    createdAt: null,
    updatedAt: null,
    expiresAt: null,
    registryStatuses: [],
    nameservers: [],
    ipv4Addresses: [],
    ipv6Addresses: [],
    mxRecords: [],
    txtRecords: [],
    caaRecords: [],
    dnssecSigned: null,
    whoisServer: null,
    registryUrl: null,
    rawRdap: null,
    note: "Registry lookup timed out or is temporarily unavailable.",
    checkedAt,
  };
}

/**
 * Checks quick availability across flagship TLDs (.com, .bd, .com.bd, .ai, .io, .dev, .org, .net) in parallel.
 */
export async function lookupTldMatrix(
  baseName: string,
  primaryTld: string,
  region?: "us" | "bd"
): Promise<TldSuggestionItem[]> {
  if (!SINGLE_LABEL_RE.test(baseName)) return [];

  const sourceList = region === "bd" ? BD_PRIORITY_SUGGESTION_TLDS : SUGGESTION_TLDS;
  const targetTlds = Array.from(
    new Set(sourceList.filter((ext) => ext !== primaryTld))
  ).slice(0, 6);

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
      } else if (nsRes.values.length > 0 || nsRes.status === 0) {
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
