"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Globe,
  HelpCircle,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
} from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import {
  normalizeDomainInput,
  type DomainAvailabilityStatus,
  type DomainWhoisRecord,
  type TldSuggestionItem,
} from "@/lib/domain-whois";
import { AuditModal } from "@/components/AuditModal";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

interface DomainsLookupPageProps {
  region: RegionCode;
  initialDomain?: string;
  initialPrimary?: DomainWhoisRecord | null;
  initialSuggestions?: TldSuggestionItem[];
}

const QUICK_EXAMPLES = [
  "sidqtech.com",
  "openai.com",
  "vercel.dev",
  "launchbrand-demo-2027.com",
] as const;

const DOMAIN_INFRA_PILLARS = [
  {
    icon: Globe,
    tag: "Registry & Custody",
    title: "Own a domain",
    summary:
      "Clean sovereign domain registration, registrar transfer execution, DNSSEC enablement, and registrar lock protection under your full corporate ownership.",
    cta: "Scope Domain Acquisition",
    defaultScope: "Own a Domain & Acquisition",
  },
  {
    icon: Server,
    tag: "Managed Compute",
    title: "Web server hosting",
    summary:
      "High-availability edge and origin hosting tuned for sub-second Next.js streaming, clean TLS certificates, and predictable surge capacity.",
    cta: "Scope Server Hosting",
    defaultScope: "Web Server Hosting",
  },
  {
    icon: Lock,
    tag: "Dedicated Isolation",
    title: "Private cloud computing",
    summary:
      "Isolated enterprise compute topologies with private networking, zero-trust origin access, and encrypted telemetry pipelines.",
    cta: "Scope Private Cloud",
    defaultScope: "Private Cloud Computing",
  },
] as const;

const DOMAIN_FAQS = [
  {
    question: "How does live domain availability and WHOIS checking work?",
    answer:
      "Each lookup queries official ICANN RDAP registries (such as Verisign for .com/.net, PIR for .org, Google Registry for .dev/.app, and IANA bootstrap via rdap.org) simultaneously with Anycast DNS-over-HTTPS verification for real-time accuracy.",
  },
  {
    question: "Why use RDAP alongside DNS instead of legacy port-43 WHOIS?",
    answer:
      "RDAP is ICANN's structured JSON successor to legacy plain-text WHOIS. It returns standardized registrar records, creation and expiration timestamps, EPP lock codes, nameservers, and DNSSEC status cleanly without captcha walls.",
  },
  {
    question: "What if a country-code extension like .bd does not publish public JSON RDAP?",
    answer:
      "Some country-code registries do not operate an open RDAP JSON server. In those cases, our engine checks live authoritative NS and A records via DNS-over-HTTPS and clearly labels whether active DNS exists or NXDOMAIN was returned.",
  },
  {
    question: "Can Sidq Tech handle full domain acquisition, transfer, and DNS setup?",
    answer:
      "Yes. Whether securing a clean primary domain, executing an encrypted zero-downtime registrar transfer, or migrating authoritative DNS onto Anycast edge routing alongside your Next.js web infrastructure, we provision everything under your custody.",
  },
] as const;

function formatIsoDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDomainAge(createdAt: string | null): string | null {
  if (!createdAt) return null;
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return null;
  const days = Math.max(0, Math.floor((Date.now() - created) / (1000 * 60 * 60 * 24)));
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  if (years > 0) return `${years}y ${months}m old`;
  if (months > 0) return `${months}m old`;
  return `${days}d old`;
}

function formatDaysUntilExpiry(expiresAt: string | null): string | null {
  if (!expiresAt) return null;
  const exp = new Date(expiresAt).getTime();
  if (Number.isNaN(exp)) return null;
  const diffDays = Math.ceil((exp - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `Expired ${Math.abs(diffDays)}d ago`;
  return `${diffDays}d remaining`;
}

export function DomainStatusBadge({ status }: { status: DomainAvailabilityStatus }) {
  if (status === "available") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Available
      </span>
    );
  }
  if (status === "registered") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-300/12 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#f3d587]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Registered
      </span>
    );
  }
  if (status === "likely_available") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#dcdad2]">
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Likely Available (DNS Unresolved)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#a8a69e]">
      Registry Unverified
    </span>
  );
}

export function DomainsLookupPage({
  region,
  initialDomain,
  initialPrimary = null,
  initialSuggestions = [],
}: DomainsLookupPageProps) {
  const router = useRouter();
  const [query, setQuery] = useState(
    initialDomain ?? initialPrimary?.domain ?? "sidqtech.com"
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [primary, setPrimary] = useState<DomainWhoisRecord | null>(initialPrimary);
  const [suggestions, setSuggestions] = useState<TldSuggestionItem[]>(initialSuggestions);
  const [showRawJson, setShowRawJson] = useState(false);

  const [auditOpen, setAuditOpen] = useState(false);
  const [scopedDomain, setScopedDomain] = useState("");
  const [scopedGoal, setScopedGoal] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const whoisBaseHref = localizedPath(region, "/domains/whois");

  useEffect(() => {
    let active = true;
    const urlDomain =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("domain")?.trim()
        : null;

    if (urlDomain) {
      const normalized = normalizeDomainInput(urlDomain);
      if (!("error" in normalized)) {
        router.replace(`${whoisBaseHref}/${encodeURIComponent(normalized.domain)}`);
        return;
      }
    }

    if (initialPrimary) {
      return;
    }

    const params = new URLSearchParams({ domain: "sidqtech.com", matrix: "1" });
    fetch(`/api/domains/lookup?${params.toString()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { ok?: boolean; primary?: DomainWhoisRecord; suggestions?: TldSuggestionItem[] }) => {
        if (!active || !data.ok || !data.primary) return;
        setQuery(data.primary.domain);
        setPrimary(data.primary);
        setSuggestions(data.suggestions ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialPrimary, router, whoisBaseHref]);

  const runLookup = async (
    targetDomain: string,
    includeMatrix = true,
    forceLiveRefresh = false
  ) => {
    const trimmed = targetDomain.trim();
    if (!trimmed) {
      setErrorMsg("Enter a domain name or brand keyword (e.g. sidqtech.com).");
      inputRef.current?.focus();
      return;
    }

    const normalized = normalizeDomainInput(trimmed);
    if ("error" in normalized) {
      setErrorMsg(normalized.error);
      inputRef.current?.focus();
      return;
    }

    const targetPath = `${whoisBaseHref}/${encodeURIComponent(normalized.domain)}`;
    if (!forceLiveRefresh && typeof window !== "undefined" && window.location.pathname !== targetPath) {
      setLoading(true);
      setErrorMsg(null);
      router.push(targetPath);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setShowRawJson(false);

    try {
      const params = new URLSearchParams({
        domain: normalized.domain,
        matrix: includeMatrix ? "1" : "0",
      });
      const res = await fetch(`/api/domains/lookup?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        primary?: DomainWhoisRecord;
        suggestions?: TldSuggestionItem[];
      };

      if (!res.ok || !data.ok || !data.primary) {
        setErrorMsg(data.error ?? "Unable to inspect that domain right now.");
        return;
      }

      setPrimary(data.primary);
      setQuery(data.primary.domain);
      if (includeMatrix) {
        setSuggestions(data.suggestions ?? []);
      }
    } catch {
      setErrorMsg("Network error while contacting authoritative RDAP/DNS registries.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runLookup(query, true);
  };

  const openScopeModal = (domainStr = "", goalStr = "") => {
    setScopedDomain(domainStr ? `https://${domainStr.replace(/^https?:\/\//i, "")}` : "");
    setScopedGoal(goalStr);
    setAuditOpen(true);
  };

  const webHref = localizedPath(region, "/web-engineering");
  const registerHref = "/domains";

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f3ef]">
      <SiteHeader
        region={region}
        activePage="domains"
        onBookAudit={() => openScopeModal(primary?.domain ?? "")}
      />

      <main>
        {/* ================= 1. HERO + LIVE WHOIS & AVAILABILITY CHECKER ================= */}
        <section
          id="hero"
          className="chapter-obsidian relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-24"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[13px]">
                Domains · Live RDAP / WHOIS Intelligence
              </p>
              <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.75rem]">
                Check live domain availability and{" "}
                <span className="text-[#f3d587]">authoritative WHOIS.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-[1.7] text-[#dcdad2] sm:text-lg">
                Query official ICANN RDAP registries and Anycast DNS in real time to verify exact
                availability, registrar ownership, expiry timelines, nameservers, and multi-TLD
                alternatives.
              </p>
            </div>

            {/* Live Search Bar */}
            <div className="mt-9 rounded-2xl border border-white/12 bg-[#111216] p-5 shadow-2xl sm:p-7">
              <search>
                <form
                  onSubmit={handleSearchSubmit}
                  aria-label="Live domain availability and WHOIS lookup"
                  className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <label
                      htmlFor="domain-lookup-input"
                      className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f3d587]"
                    >
                      Domain Name or Brand Keyword
                    </label>
                    <div className="relative mt-2">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8a69e]"
                        aria-hidden="true"
                      />
                      <input
                        ref={inputRef}
                        id="domain-lookup-input"
                        name="domain"
                        type="search"
                        required
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="search"
                        value={query}
                        aria-invalid={errorMsg ? "true" : "false"}
                        aria-describedby={errorMsg ? "domain-lookup-error" : "domain-lookup-help"}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder="Enter e.g. sidqtech.com or yourbrand"
                        className="w-full rounded-lg border border-white/15 bg-white/[0.04] py-3.5 pr-4 pl-10 font-mono text-sm text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/65 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Checking Registry...</span>
                      </>
                    ) : (
                      <>
                        <span>Check WHOIS &amp; Availability</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              </search>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p id="domain-lookup-help" className="text-[11px] text-[#a8a69e]">
                  Queries ICANN RDAP + Cloudflare DNS-over-HTTPS directly on demand.
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                    Try:
                  </span>
                  {QUICK_EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => {
                        setQuery(example);
                        void runLookup(example, true);
                      }}
                      className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-[#dcdad2] transition hover:border-amber-300/45 hover:text-[#f3d587]"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              <div aria-live="polite" className="mt-3">
                {errorMsg && (
                  <p
                    id="domain-lookup-error"
                    className="rounded-lg border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
                  >
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* Live Lookup Result Dossier */}
              {primary && (
                <div className="mt-6 space-y-6 border-t border-white/10 pt-6">
                      {/* Primary Availability Banner */}
                      <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#09090b]/85 p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h2 className="font-mono text-2xl font-semibold text-white sm:text-3xl">
                              {primary.domain}
                            </h2>
                            <DomainStatusBadge status={primary.status} />
                            {primary.price && (
                              <span className="rounded border border-amber-300/35 bg-amber-300/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#f3d587]">
                                ${primary.price} {primary.currency ?? "USD"}/yr
                                {primary.premium ? " · Premium" : ""}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#b5b2a8]">
                            {primary.note ??
                              (primary.status === "registered"
                                ? `Active registration verified via ${primary.source.toUpperCase()} (${primary.registrar ?? "Registry record returned"}).`
                                : "Verified against authoritative RDAP registry and Anycast DNS.")}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                          <Link
                            href={registerHref}
                            className="rounded-md border border-white/14 px-4 py-2.5 text-xs font-medium text-[#dcdad2] transition hover:border-white/30 hover:text-white"
                          >
                            Register / Transfer
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              openScopeModal(
                                primary.domain,
                                primary.status === "available"
                                  ? `Register & provision ${primary.domain} with authoritative DNS`
                                  : `Inquire about transfer / stealth acquisition or DNS setup for ${primary.domain}`
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200"
                          >
                            <span>
                              {primary.status === "available" || primary.status === "likely_available"
                                ? "Own This Domain"
                                : "Request Transfer / Custody"}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Unified Left Information Card + Right Availability Column */}
                      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
                        {/* Left Unified Card: Full WHOIS / RDAP Record + Anycast Nameservers & Live DNS */}
                        <div className="rounded-xl border border-white/10 bg-[#09090b]/85 p-5 lg:col-span-8">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                              WHOIS / RDAP Registry &amp; DNS Record
                            </p>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                disabled={loading}
                                onClick={() => void runLookup(primary.domain, true, true)}
                                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#c8c5bc] transition hover:text-[#f3d587] disabled:opacity-50"
                              >
                                <RefreshCw
                                  className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                                  aria-hidden="true"
                                />
                                <span>Refresh Live</span>
                              </button>
                              {(primary.rawRdap || primary.rawWhoisText) && (
                                <button
                                  type="button"
                                  onClick={() => setShowRawJson((prev) => !prev)}
                                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#c8c5bc] transition hover:text-[#f3d587]"
                                >
                                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {showRawJson
                                      ? "Hide Raw Registry Data"
                                      : primary.rawRdap
                                        ? "Raw RDAP JSON"
                                        : "Raw WHOIS Text"}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>

                          <dl className="mt-2 divide-y divide-white/10 text-xs">
                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Domain Name
                              </dt>
                              <dd className="font-mono font-medium text-white sm:text-right">
                                {primary.domain}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Registrar
                              </dt>
                              <dd className="font-medium text-white sm:text-right">
                                {primary.registrar ?? "Not disclosed / None"}
                                {primary.registrarIanaId && (
                                  <span className="ml-1.5 font-mono text-[10px] text-[#a8a69e]">
                                    (IANA #{primary.registrarIanaId})
                                  </span>
                                )}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Registered On
                              </dt>
                              <dd className="font-mono text-white sm:text-right">
                                {formatIsoDate(primary.createdAt)}
                                {formatDomainAge(primary.createdAt) && (
                                  <span className="ml-2 text-[11px] text-[#a8a69e]">
                                    ({formatDomainAge(primary.createdAt)})
                                  </span>
                                )}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Expires On
                              </dt>
                              <dd className="font-mono text-[#f3d587] sm:text-right">
                                {formatIsoDate(primary.expiresAt)}
                                {formatDaysUntilExpiry(primary.expiresAt) && (
                                  <span className="ml-2 text-[11px] text-[#c8c5bc]">
                                    ({formatDaysUntilExpiry(primary.expiresAt)})
                                  </span>
                                )}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Last Updated
                              </dt>
                              <dd className="font-mono text-[#dcdad2] sm:text-right">
                                {formatIsoDate(primary.updatedAt)}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Transfer Lock
                              </dt>
                              <dd className="font-mono text-[#dcdad2] sm:text-right">
                                {primary.transferLock === null
                                  ? "—"
                                  : primary.transferLock
                                    ? "Locked (Protected)"
                                    : "Unlocked"}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                DNSSEC
                              </dt>
                              <dd className="font-mono text-[#dcdad2] sm:text-right">
                                {primary.dnssecSigned === null
                                  ? "—"
                                  : primary.dnssecSigned
                                    ? "Signed"
                                    : "Unsigned"}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Registrant / Custody
                              </dt>
                              <dd className="font-mono text-[#dcdad2] sm:text-right">
                                {primary.registrantOrg || primary.registrantName
                                  ? [primary.registrantOrg, primary.registrantName, primary.registrantCountry]
                                      .filter(Boolean)
                                      .join(" · ")
                                  : primary.privacyRedacted
                                    ? "Redacted for Privacy"
                                    : primary.registrantCountry
                                      ? `Country: ${primary.registrantCountry}`
                                      : "—"}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                Registry Handle
                              </dt>
                              <dd className="truncate font-mono text-[#dcdad2] sm:text-right">
                                {primary.registryHandle ?? "—"}
                              </dd>
                            </div>

                            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                WHOIS / Protocol
                              </dt>
                              <dd className="truncate font-mono text-[#dcdad2] sm:text-right">
                                {primary.whoisServer ?? "RDAP HTTPS"}
                              </dd>
                            </div>

                            {(primary.abuseEmail || primary.abusePhone) && (
                              <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                  Registrar Abuse Contact
                                </dt>
                                <dd className="font-mono text-[#dcdad2] sm:text-right">
                                  {[primary.abuseEmail, primary.abusePhone].filter(Boolean).join(" · ")}
                                </dd>
                              </div>
                            )}

                            {primary.registryStatuses.length > 0 && (
                              <div className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                  EPP Status Codes
                                </dt>
                                <dd className="flex flex-wrap gap-1.5 sm:justify-end">
                                  {primary.registryStatuses.map((code) => (
                                    <span
                                      key={code}
                                      className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#dcdad2]"
                                    >
                                      {code}
                                    </span>
                                  ))}
                                </dd>
                              </div>
                            )}
                          </dl>

                          {/* Unified Nameservers & Live DNS List inside the same Left Card */}
                          <div className="mt-4 border-t border-white/10 pt-4">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                              Anycast Nameservers &amp; Live DNS
                            </p>

                            <dl className="mt-2 divide-y divide-white/10 text-xs">
                              <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                  Nameservers (NS)
                                </dt>
                                <dd className="sm:text-right">
                                  {primary.nameservers.length > 0 ? (
                                    <ul className="space-y-1 font-mono text-[#dcdad2]">
                                      {primary.nameservers.map((ns) => (
                                        <li key={ns}>{ns}</li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <span className="text-[#8c8a82]">No nameservers configured</span>
                                  )}
                                </dd>
                              </div>

                              {primary.ipv4Addresses.length > 0 && (
                                <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                  <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                    IPv4 (A)
                                  </dt>
                                  <dd className="flex flex-wrap gap-1.5 sm:justify-end">
                                    {primary.ipv4Addresses.map((ip) => (
                                      <span
                                        key={ip}
                                        className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-white"
                                      >
                                        {ip}
                                      </span>
                                    ))}
                                  </dd>
                                </div>
                              )}

                              {primary.ipv6Addresses?.length > 0 && (
                                <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                  <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                    IPv6 (AAAA)
                                  </dt>
                                  <dd className="space-y-1 font-mono text-[11px] text-[#dcdad2] sm:text-right">
                                    {primary.ipv6Addresses.map((ip6) => (
                                      <div key={ip6} className="break-all">
                                        {ip6}
                                      </div>
                                    ))}
                                  </dd>
                                </div>
                              )}

                              {primary.mxRecords?.length > 0 && (
                                <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                  <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                    Mail Servers (MX)
                                  </dt>
                                  <dd className="space-y-1 font-mono text-[11px] text-[#dcdad2] sm:text-right">
                                    {primary.mxRecords.map((mx) => (
                                      <div key={mx}>{mx}</div>
                                    ))}
                                  </dd>
                                </div>
                              )}

                              {primary.caaRecords?.length > 0 && (
                                <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                  <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                    CAA Records
                                  </dt>
                                  <dd className="space-y-1 font-mono text-[11px] text-[#dcdad2] sm:text-right">
                                    {primary.caaRecords.map((caa) => (
                                      <div key={caa}>{caa}</div>
                                    ))}
                                  </dd>
                                </div>
                              )}

                              {primary.txtRecords?.length > 0 && (
                                <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                  <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8c8a82]">
                                    TXT / SPF Records
                                  </dt>
                                  <dd className="max-w-lg space-y-1 font-mono text-[10px] text-[#b5b2a8] sm:text-right">
                                    {primary.txtRecords.map((txt) => (
                                      <div key={txt} className="break-all">
                                        {txt}
                                      </div>
                                    ))}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          </div>

                          {showRawJson && (primary.rawRdap || primary.rawWhoisText) && (
                            <div className="dark-panel mt-5 max-h-72 overflow-auto rounded-lg border border-white/12 bg-[#07080b] p-4">
                              <pre className="font-mono text-[11px] leading-relaxed text-[#dcdad2]">
                                <code>
                                  {primary.rawRdap
                                    ? JSON.stringify(primary.rawRdap, null, 2)
                                    : primary.rawWhoisText}
                                </code>
                              </pre>
                            </div>
                          )}
                        </div>

                        {/* Right Column: Live Domain Availability Matrix */}
                        <div className="space-y-4 lg:col-span-4">
                          <div className="rounded-xl border border-white/10 bg-[#09090b]/85 p-5">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                              Domain Availability ({primary.baseName}.*)
                            </p>
                            <p className="mt-1 text-[11px] text-[#a8a69e]">
                              Live registry check across major TLDs. Select any extension to inspect or register.
                            </p>

                            {suggestions.length > 0 ? (
                              <div className="mt-4 space-y-2">
                                {suggestions.map((item) => (
                                  <button
                                    key={item.domain}
                                    type="button"
                                    onClick={() => {
                                      setQuery(item.domain);
                                      void runLookup(item.domain, true);
                                    }}
                                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-left text-xs transition hover:border-amber-300/40"
                                  >
                                    <div className="min-w-0">
                                      <span className="block truncate font-mono font-medium text-white">
                                        {item.domain}
                                      </span>
                                      {item.price && (
                                        <span className="mt-0.5 block font-mono text-[10px] text-[#f3d587]">
                                          ${item.price}/yr
                                        </span>
                                      )}
                                    </div>
                                    <DomainStatusBadge status={item.status} />
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-3 text-xs text-[#8c8a82]">
                                No alternative TLD availability records returned.
                              </p>
                            )}

                            <div className="mt-4 border-t border-white/10 pt-4">
                              <Link
                                href={registerHref}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-white/14 px-3.5 py-2 text-xs font-semibold text-[#f3d587] transition hover:border-amber-300/45 hover:text-white"
                              >
                                <span>Register or Transfer Domain</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ================= 2. DOMAIN, SERVER HOSTING & PRIVATE CLOUD PILLARS ================= */}
        <section
          id="infrastructure"
          className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="slate" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#f3d587]">
                Domain &amp; Server Provisioning
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Infrastructure ownership without vendor lock-in.
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {DOMAIN_INFRA_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#111216] p-7"
                  >
                    <div>
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#f3d587]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                        {pillar.tag}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-sm leading-[1.7] text-[#c8c5bc]">
                        {pillar.summary}
                      </p>
                    </div>

                    <div className="mt-7 border-t border-white/10 pt-5">
                      <button
                        type="button"
                        onClick={() => openScopeModal(primary?.domain ?? "", pillar.title)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f3d587] transition hover:text-white"
                      >
                        <span>{pillar.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#111216] p-6">
              <p className="text-sm text-[#dcdad2]">
                Ready to register a new domain or pair hosting with sub-second web engineering?
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={registerHref}
                  className="inline-flex items-center gap-2 rounded-md border border-white/16 px-4 py-2 text-xs font-semibold text-[#f3d587] transition hover:border-amber-300/45 hover:text-white"
                >
                  <span>Domain Registration</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={webHref}
                  className="inline-flex items-center gap-2 rounded-md border border-white/16 px-4 py-2 text-xs font-semibold text-white transition hover:border-amber-300/45 hover:text-[#f3d587]"
                >
                  <span>Explore Web Engineering</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. FAQ ================= */}
        <section
          id="faq"
          className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="indigo" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#f3d587]">
                Domains FAQ
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Questions on live WHOIS, custody, and hosting.
              </h2>
            </div>

            <div className="faq-accordion space-y-3">
              {DOMAIN_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="rounded-xl border border-white/12 bg-[#111216] px-6 py-5"
                >
                  <summary className="text-base">{faq.question}</summary>
                  <p className="mt-3 text-sm leading-[1.7] text-[#c8c5bc]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} />
      <MobileStickyCta onBookAudit={() => openScopeModal(primary?.domain ?? "")} />

      <AuditModal
        key={`${scopedDomain}|${scopedGoal}`}
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Scope Domain & Cloud Infrastructure"
        subtitle="Direct engineering scoping delivered within one business day."
        formProps={{
          ctaLabel: "Request Infrastructure Scoping",
          websiteLabel: "Target Domain or Existing Site URL",
          websitePlaceholder: "https://yourdomain.com",
          contextLabel: "Primary Infrastructure Need",
          contextOptions: [
            "Own a Domain & Acquisition",
            "Web Server Hosting",
            "Private Cloud Computing",
            "WHOIS Transfer & DNS Custody",
          ],
          goalLabel: "Provisioning & Timeline Notes",
          goalPlaceholder:
            "Target domain acquisition, registrar transfer, dedicated server specs, or private cloud requirements",
          initialWebsite: scopedDomain,
          initialGoal: scopedGoal,
        }}
      />
    </div>
  );
}
