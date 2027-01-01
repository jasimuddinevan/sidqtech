"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Search,
  Server,
  ShieldCheck,
} from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import type { DomainWhoisRecord, TldSuggestionItem } from "@/lib/domain-whois";
import { AuditModal } from "@/components/AuditModal";
import { DomainStatusBadge } from "@/components/DomainsLookupPage";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

interface DomainRegistrationPageProps {
  region: RegionCode;
}

const REGISTRATION_TIERS = [
  {
    icon: Globe,
    tag: "Domain Registration",
    title: "Own a domain",
    summary:
      "Search availability and claim your primary brand domain with full corporate WHOIS custody, registrar lock protection, and DNSSEC.",
    cta: "Start Domain Registration",
    scope: "Own a Domain & Acquisition",
  },
  {
    icon: Server,
    tag: "Managed Hosting",
    title: "Web server hosting",
    summary:
      "Production edge and origin hosting tuned specifically for sub-second Next.js applications, automated TLS, and high-concurrency scale.",
    cta: "Provision Server Hosting",
    scope: "Web Server Hosting",
  },
  {
    icon: Lock,
    tag: "Private Infrastructure",
    title: "Private cloud computing",
    summary:
      "Dedicated isolated compute environments with encrypted origin routing, private VPC networking, and Post-AI infrastructure hardening.",
    cta: "Configure Private Cloud",
    scope: "Private Cloud Computing",
  },
] as const;

const REGISTRATION_FAQS = [
  {
    question: "How does domain registration with Sidq Tech work?",
    answer:
      "Search your desired domain name right above to verify live registry availability across .com, .ai, .io, .dev, .net, and .org. Once verified, start scoping to provision registration, DNSSEC, and authoritative Anycast DNS directly under your ownership.",
  },
  {
    question: "Do I retain 100% ownership and registrar control over my domain?",
    answer:
      "Yes. All registered and transferred domains remain under your sovereign corporate ownership with registrar lock, DNSSEC, and full transfer mobility.",
  },
  {
    question: "Where can I inspect full registrar and expiry details for an existing domain?",
    answer:
      "Use our dedicated Live WHOIS Inspector under Domains to view registrar details, creation and expiration dates, EPP lock codes, nameservers, and raw RDAP JSON.",
  },
] as const;

export function DomainRegistrationPage({ region }: DomainRegistrationPageProps) {
  const [panelMode, setPanelMode] = useState<"register" | "transfer">("register");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [primary, setPrimary] = useState<DomainWhoisRecord | null>(null);
  const [suggestions, setSuggestions] = useState<TldSuggestionItem[]>([]);

  // Inline registration / transfer checkout form synced to D1 + Dynadot
  const [selectedOrder, setSelectedOrder] = useState<{
    domain: string;
    orderType: "register" | "transfer" | "acquisition";
    quotedPrice: string | null;
    currency: string | null;
  } | null>(null);
  const [transferDomain, setTransferDomain] = useState("");
  const [transferAuthCode, setTransferAuthCode] = useState("");
  const [showAuthCode, setShowAuthCode] = useState(false);
  const [orderDurationYears, setOrderDurationYears] = useState("1");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [privacyEnabled, setPrivacyEnabled] = useState(true);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [auditOpen, setAuditOpen] = useState(false);
  const [scopedDomain, setScopedDomain] = useState("");
  const [scopedGoal, setScopedGoal] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const checkAvailability = async (target: string, includeMatrix = true) => {
    const trimmed = target.trim();
    if (!trimmed) {
      setErrorMsg("Enter a domain name or brand keyword to check registration availability.");
      inputRef.current?.focus();
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setOrderFeedback(null);
    try {
      const params = new URLSearchParams({
        domain: trimmed,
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
        setErrorMsg(data.error ?? "Unable to check availability for that domain right now.");
        return;
      }

      setPrimary(data.primary);
      setQuery(data.primary.domain);
      setSelectedOrder(null);
      if (includeMatrix) {
        setSuggestions(data.suggestions ?? []);
      }
    } catch {
      setErrorMsg("Network error while checking live domain registries.");
    } finally {
      setLoading(false);
    }
  };

  const openDirectOrder = (
    domainName: string,
    orderType: "register" | "transfer" | "acquisition",
    quotedPrice: string | null = null,
    currency: string | null = "USD"
  ) => {
    setOrderFeedback(null);
    if (orderType === "transfer") {
      setPanelMode("transfer");
      setTransferDomain(domainName);
      setSelectedOrder(null);
      return;
    }
    setPanelMode("register");
    setSelectedOrder({
      domain: domainName,
      orderType,
      quotedPrice,
      currency,
    });
  };

  const submitDomainOrder = async (
    e: React.FormEvent,
    orderType: "register" | "transfer" | "acquisition",
    targetDomain: string,
    quotedPrice: string | null,
    currency: string | null
  ) => {
    e.preventDefault();
    setOrderSubmitting(true);
    setOrderFeedback(null);
    try {
      const res = await fetch("/api/domains/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType,
          domain: targetDomain,
          durationYears: orderType === "transfer" ? 1 : Number(orderDurationYears) || 1,
          currency: currency || "USD",
          quotedPrice,
          customerName,
          customerEmail,
          authCode: orderType === "transfer" ? transferAuthCode : undefined,
          privacyEnabled,
          source: "web",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        order?: { id: string; domain: string; orderType: string };
      };

      if (!res.ok || !data.ok || !data.order) {
        setOrderFeedback({
          ok: false,
          text: data.error ?? "Unable to submit domain request right now.",
        });
        return;
      }

      setOrderFeedback({
        ok: true,
        text: `Order ${data.order.id} queued for ${data.order.domain} (${data.order.orderType}). Custody & billing confirmation will be sent to ${customerEmail}, and linked with dash.sidqtech.com on launch.`,
      });
      setTransferAuthCode("");
      if (orderType === "transfer") {
        setTransferDomain("");
      } else {
        setSelectedOrder(null);
      }
    } catch {
      setOrderFeedback({
        ok: false,
        text: "Network error submitting domain request.",
      });
    } finally {
      setOrderSubmitting(false);
    }
  };

  const openRegistrationModal = (domainName = "", goalNote = "") => {
    setScopedDomain(domainName ? `https://${domainName.replace(/^https?:\/\//i, "")}` : "");
    setScopedGoal(goalNote);
    setAuditOpen(true);
  };

  const whoisHref = localizedPath(region, "/domains/whois");
  const webHref = localizedPath(region, "/web-engineering");

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f3ef]">
      <SiteHeader
        region={region}
        activePage="domains"
        onBookAudit={() => openRegistrationModal(primary?.domain ?? "")}
      />

      <main>
        {/* ================= 1. DOMAIN REGISTRATION HERO & LIVE AVAILABILITY ================= */}
        <section
          id="hero"
          className="chapter-indigo relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-24"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[13px]">
                Domain Registration &amp; Sovereign Custody
              </p>
              <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.85rem]">
                Register your domain with{" "}
                <span className="text-[#f3d587]">sovereign edge custody.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-[1.7] text-[#dcdad2] sm:text-lg">
                Verify real-time domain availability across flagship extensions and provision your
                domain alongside web server hosting, Anycast DNS, and private cloud compute.
              </p>
            </div>

            {/* Instant Registration Availability Search & Domain Transfer */}
            <div className="mt-9 rounded-2xl border border-white/12 bg-[#111216] p-5 shadow-2xl sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="inline-flex rounded-lg border border-white/12 bg-[#09090b] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPanelMode("register");
                      setOrderFeedback(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-mono text-xs transition ${
                      panelMode === "register"
                        ? "bg-white font-semibold text-[#050508]"
                        : "text-[#b5b2a8] hover:text-white"
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Register Domain</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPanelMode("transfer");
                      setOrderFeedback(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-mono text-xs transition ${
                      panelMode === "transfer"
                        ? "bg-white font-semibold text-[#050508]"
                        : "text-[#b5b2a8] hover:text-white"
                    }`}
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Transfer Domain</span>
                  </button>
                </div>

                <Link
                  href={whoisHref}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#f3d587] transition hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Full Live WHOIS Inspector</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              {panelMode === "register" ? (
                <>
                  <search>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void checkAvailability(query, true);
                      }}
                      aria-label="Search domain name for registration"
                      className="flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                      <div className="flex-1">
                        <label
                          htmlFor="register-domain-input"
                          className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f3d587]"
                        >
                          Search Domain to Register
                        </label>
                        <div className="relative mt-2">
                          <Search
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8a69e]"
                            aria-hidden="true"
                          />
                          <input
                            ref={inputRef}
                            id="register-domain-input"
                            name="domain"
                            type="search"
                            required
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            enterKeyHint="search"
                            value={query}
                            aria-invalid={errorMsg ? "true" : "false"}
                            aria-describedby={errorMsg ? "register-domain-error" : "register-domain-help"}
                            onChange={(e) => {
                              setQuery(e.target.value);
                              if (errorMsg) setErrorMsg(null);
                            }}
                            placeholder="Find your brand domain (e.g. nextventure.ai or mycompany.com)"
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
                            <span>Checking Availability...</span>
                          </>
                        ) : (
                          <>
                            <span>Search Domain</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </form>
                  </search>

                  <p id="register-domain-help" className="mt-3 text-[11px] text-[#a8a69e]">
                    Live registry check across <span className="font-mono text-[#dcdad2]">.com</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.ai</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.io</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.dev</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.net</span>, and{" "}
                    <span className="font-mono text-[#dcdad2]">.org</span>.
                  </p>

                  <div aria-live="polite" className="mt-3">
                    {errorMsg && (
                      <p
                        id="register-domain-error"
                        className="rounded-lg border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
                      >
                        {errorMsg}
                      </p>
                    )}
                  </div>

                  {/* Search Availability Output */}
                  {primary && (
                    <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
                      <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#09090b]/85 p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h2 className="font-mono text-2xl font-semibold text-white">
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
                          <p className="mt-2 text-xs text-[#b5b2a8]">
                            {primary.status === "available"
                              ? "Ready for direct registrar provisioning with sovereign WHOIS lock and Anycast DNS."
                              : primary.status === "registered"
                                ? `Currently registered (${primary.registrar ?? "Registry record active"}). View full WHOIS or transfer into Sidq custody.`
                                : primary.note}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                          <Link
                            href={`${whoisHref}?domain=${encodeURIComponent(primary.domain)}`}
                            className="rounded-md border border-white/14 px-4 py-2.5 text-xs font-medium text-[#dcdad2] transition hover:border-white/30 hover:text-white"
                          >
                            Inspect WHOIS
                          </Link>
                          {primary.status === "registered" && (
                            <button
                              type="button"
                              onClick={() =>
                                openDirectOrder(
                                  primary.domain,
                                  "transfer",
                                  primary.price ?? null,
                                  primary.currency ?? "USD"
                                )
                              }
                              className="rounded-md border border-amber-300/35 px-4 py-2.5 text-xs font-semibold text-[#f3d587] transition hover:border-amber-300/70 hover:text-white"
                            >
                              Transfer to Sidq
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              openDirectOrder(
                                primary.domain,
                                primary.status === "available" || primary.status === "likely_available"
                                  ? "register"
                                  : "acquisition",
                                primary.price ?? null,
                                primary.currency ?? "USD"
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-md bg-white px-5 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200"
                          >
                            <span>
                              {primary.status === "available" || primary.status === "likely_available"
                                ? "Order Domain"
                                : "Request Acquisition"}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {selectedOrder && (
                        <form
                          aria-labelledby="inline-domain-order-heading"
                          onSubmit={(e) =>
                            void submitDomainOrder(
                              e,
                              selectedOrder.orderType,
                              selectedOrder.domain,
                              selectedOrder.quotedPrice,
                              selectedOrder.currency
                            )
                          }
                          className="rounded-xl border border-amber-300/30 bg-[#0d0e12] p-5 sm:p-6"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                            <div>
                              <h3
                                id="inline-domain-order-heading"
                                className="font-display text-base font-semibold text-white"
                              >
                                Request {selectedOrder.orderType === "register" ? "Registration" : "Acquisition"}:{" "}
                                <span className="font-mono text-[#f3d587]">{selectedOrder.domain}</span>
                              </h3>
                              <p className="mt-0.5 text-[11px] text-[#a8a69e]">
                                Queued in Cloudflare D1 for Dynadot registrar provisioning and linked cleanly to dash.sidqtech.com.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(null)}
                              className="text-xs text-[#a8a69e] hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div>
                              <label htmlFor="order-customer-name" className="block text-xs font-medium text-[#dcdad2]">
                                Full Name or Company <span aria-hidden="true">*</span>
                              </label>
                              <input
                                id="order-customer-name"
                                name="customerName"
                                type="text"
                                required
                                autoComplete="name"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Sidq Ventures LLC"
                                className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label htmlFor="order-customer-email" className="block text-xs font-medium text-[#dcdad2]">
                                Custody Email <span aria-hidden="true">*</span>
                              </label>
                              <input
                                id="order-customer-email"
                                name="customerEmail"
                                type="email"
                                required
                                autoComplete="email"
                                value={customerEmail}
                                onChange={(e) => setCustomerEmail(e.target.value)}
                                placeholder="ops@company.com"
                                className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label htmlFor="order-duration-years" className="block text-xs font-medium text-[#dcdad2]">
                                Term (Years)
                              </label>
                              <select
                                id="order-duration-years"
                                name="durationYears"
                                value={orderDurationYears}
                                onChange={(e) => setOrderDurationYears(e.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-white/14 bg-[#09090b] px-3 py-2.5 font-mono text-xs text-white focus:border-[#f3d587]/60 focus:outline-none"
                              >
                                {[1, 2, 3, 5].map((y) => (
                                  <option key={y} value={String(y)}>
                                    {y} Year{y > 1 ? "s" : ""}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                            <label className="inline-flex items-center gap-2 text-xs text-[#dcdad2]">
                              <input
                                type="checkbox"
                                checked={privacyEnabled}
                                onChange={(e) => setPrivacyEnabled(e.target.checked)}
                                className="h-4 w-4 accent-[#f3d587]"
                              />
                              <span>Enable registrar WHOIS privacy &amp; lock</span>
                            </label>

                            <button
                              type="submit"
                              disabled={orderSubmitting}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#f3d587] px-5 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:opacity-60"
                            >
                              {orderSubmitting ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  <span>Submitting...</span>
                                </>
                              ) : (
                                <>
                                  <span>Confirm Domain Order</span>
                                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      )}

                      {suggestions.length > 0 && (
                        <div>
                          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#a8a69e]">
                            Related Extensions for {primary.baseName}
                          </p>
                          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {suggestions.map((item) => (
                              <div
                                key={item.domain}
                                className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#09090b]/85 px-4 py-3 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-mono font-medium text-white">
                                    {item.domain}
                                  </p>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                    <DomainStatusBadge status={item.status} />
                                    {item.price && (
                                      <span className="font-mono text-[10px] text-[#f3d587]">
                                        ${item.price}/yr
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDirectOrder(
                                      item.domain,
                                      item.status === "available" || item.status === "likely_available"
                                        ? "register"
                                        : "acquisition",
                                      item.price ?? null,
                                      item.currency ?? "USD"
                                    )
                                  }
                                  className="shrink-0 rounded border border-white/14 px-3 py-1.5 text-[11px] font-medium text-[#f3d587] transition hover:border-amber-300/45 hover:text-white"
                                >
                                  {item.status === "available" || item.status === "likely_available"
                                    ? "Order"
                                    : "Acquire"}
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <form
                  aria-labelledby="transfer-domain-heading"
                  onSubmit={(e) =>
                    void submitDomainOrder(e, "transfer", transferDomain, null, "USD")
                  }
                  className="space-y-4"
                >
                  <div>
                    <h2 id="transfer-domain-heading" className="font-display text-lg font-semibold text-white">
                      Transfer an existing domain into Sidq Custody
                    </h2>
                    <p id="transfer-domain-help" className="mt-1 text-xs text-[#a8a69e]">
                      Unlock your domain at the current registrar and paste your EPP / Authorization Code below. Standard transfers add 1 year to expiration.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="transfer-domain-input" className="block text-xs font-medium text-[#dcdad2]">
                        Domain to Transfer <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="transfer-domain-input"
                        name="domain"
                        type="text"
                        required
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-describedby="transfer-domain-help"
                        value={transferDomain}
                        onChange={(e) => setTransferDomain(e.target.value)}
                        placeholder="existingbrand.com"
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="transfer-auth-code" className="block text-xs font-medium text-[#dcdad2]">
                          EPP / Authorization Code <span aria-hidden="true">*</span>
                        </label>
                        <button
                          type="button"
                          aria-pressed={showAuthCode}
                          onClick={() => setShowAuthCode((prev) => !prev)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#f3d587] hover:text-white"
                        >
                          {showAuthCode ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          <span>{showAuthCode ? "Hide" : "Show"}</span>
                        </button>
                      </div>
                      <input
                        id="transfer-auth-code"
                        name="authCode"
                        type={showAuthCode ? "text" : "password"}
                        required
                        autoComplete="off"
                        value={transferAuthCode}
                        onChange={(e) => setTransferAuthCode(e.target.value)}
                        placeholder="Registrar transfer authorization code"
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="transfer-customer-name" className="block text-xs font-medium text-[#dcdad2]">
                        Full Name or Company <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="transfer-customer-name"
                        name="customerName"
                        type="text"
                        required
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Sidq Ventures LLC"
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="transfer-customer-email" className="block text-xs font-medium text-[#dcdad2]">
                        Custody Email <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="transfer-customer-email"
                        name="customerEmail"
                        type="email"
                        required
                        autoComplete="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="ops@company.com"
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-[#dcdad2]">
                      <input
                        type="checkbox"
                        checked={privacyEnabled}
                        onChange={(e) => setPrivacyEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[#f3d587]"
                      />
                      <span>Keep WHOIS privacy protection enabled after transfer</span>
                    </label>

                    <button
                      type="submit"
                      disabled={orderSubmitting}
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:opacity-60"
                    >
                      {orderSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>Submitting Transfer...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Transfer Request</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              <div aria-live="polite" className="mt-4">
                {orderFeedback && (
                  <div
                    role="status"
                    className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-xs ${
                      orderFeedback.ok
                        ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                        : "border-red-400/35 bg-red-500/10 text-red-200"
                    }`}
                  >
                    {orderFeedback.ok && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}
                    <span>{orderFeedback.text}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. DOMAIN, SERVER HOSTING & PRIVATE CLOUD ================= */}
        <section
          id="infrastructure"
          className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="slate" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#f3d587]">
                Domain, Hosting &amp; Cloud Stack
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Built to connect clean domains directly to production compute.
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {REGISTRATION_TIERS.map((pillar) => {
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
                        onClick={() => openRegistrationModal(primary?.domain ?? "", pillar.title)}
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
                Need deep registry records first, or ready for Next.js web engineering?
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={whoisHref}
                  className="inline-flex items-center gap-2 rounded-md border border-white/16 px-4 py-2 text-xs font-semibold text-[#f3d587] transition hover:border-amber-300/45 hover:text-white"
                >
                  <span>Live WHOIS Lookup</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={webHref}
                  className="inline-flex items-center gap-2 rounded-md border border-white/16 px-4 py-2 text-xs font-semibold text-white transition hover:border-amber-300/45 hover:text-[#f3d587]"
                >
                  <span>Web Engineering</span>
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
                Domain Registration FAQ
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Questions on registration, custody, and WHOIS.
              </h2>
            </div>

            <div className="faq-accordion space-y-3">
              {REGISTRATION_FAQS.map((faq) => (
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
      <MobileStickyCta onBookAudit={() => openRegistrationModal(primary?.domain ?? "")} />

      <AuditModal
        key={`${scopedDomain}|${scopedGoal}`}
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Register Domain & Provision Stack"
        subtitle="Direct domain registration and infrastructure scoping within one business day."
        formProps={{
          ctaLabel: "Submit Registration Request",
          websiteLabel: "Target Domain Name",
          websitePlaceholder: "https://yourdomain.com",
          contextLabel: "Primary Infrastructure Need",
          contextOptions: [
            "Own a Domain & Acquisition",
            "Web Server Hosting",
            "Private Cloud Computing",
            "WHOIS Transfer & DNS Custody",
          ],
          goalLabel: "Registration & Setup Notes",
          goalPlaceholder:
            "Target domain(s) to register, registrar transfer request, or server/private cloud specifications",
          initialWebsite: scopedDomain,
          initialGoal: scopedGoal,
        }}
      />
    </div>
  );
}
