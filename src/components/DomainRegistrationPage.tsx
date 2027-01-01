"use client";

import { useEffect, useRef, useState } from "react";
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

const BDT_PER_USD = 122;

const SEARCH_EXAMPLES: Record<RegionCode, readonly string[]> = {
  us: ["example.com", "example.org", "example.ai", "example.io"],
  bd: ["example.bd", "example.com", "example.com.bd", "example.edu.bd"],
};

function useCyclingDomainHint(examples: readonly string[], enabled: boolean): string {
  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(examples[0]?.length ?? 0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!enabled || examples.length === 0) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const currentWord = examples[wordIndex % examples.length] ?? "";
    let delayMs = deleting ? 38 : 65;

    if (!deleting && charCount === currentWord.length) {
      delayMs = 1350;
    } else if (deleting && charCount === 0) {
      delayMs = 260;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && charCount < currentWord.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === currentWord.length) {
        setDeleting(true);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % examples.length);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [enabled, examples, wordIndex, charCount, deleting]);

  const activeWord = examples[wordIndex % examples.length] ?? "";
  return activeWord.slice(0, charCount);
}

function formatRegionalPrice(
  price: string | null | undefined,
  currency: string | null | undefined,
  region: RegionCode,
  compact = false
): string | null {
  if (!price) return null;
  const num = Number.parseFloat(price);
  if (!Number.isFinite(num)) {
    return `${price} ${currency ?? "USD"}${compact ? "" : "/yr"}`;
  }

  if (region === "bd") {
    const bdt = Math.round(num * BDT_PER_USD).toLocaleString("en-US");
    if (compact) return `৳${bdt}/বছর`;
    return `৳${bdt}/বছর ($${num.toFixed(2)} ${currency ?? "USD"})`;
  }

  if (compact) return `$${num.toFixed(2)}/yr`;
  return `$${num.toFixed(2)} ${currency ?? "USD"}/yr`;
}

const DOMAIN_CONTENT = {
  us: {
    heroEyebrow: "Domain Registration & Sovereign Custody",
    heroTitleBefore: "Register your domain with",
    heroTitleHighlight: "sovereign edge custody.",
    heroDesc:
      "Verify real-time domain availability across flagship extensions and provision your domain alongside web server hosting, Anycast DNS, and private cloud compute.",
    tabRegister: "Register Domain",
    tabTransfer: "Transfer Domain",
    whoisLink: "Open Full Live WHOIS Inspector",
    searchLabel: "Search a domain",
    searchPlaceholder: "Find your brand domain (e.g. nextventure.ai or mycompany.com)",
    searchChecking: "Checking Availability...",
    searchBtn: "Search Domain",
    searchEmptyError: "Enter a domain name or brand keyword to check registration availability.",
    searchRateLimitError: (secs: number) =>
      `Search rate limit reached (max 20 domain checks per minute). Wait ${secs}s and try again.`,
    searchNetworkError: "Network error while checking live domain registries.",
    searchFallbackError: "Unable to check availability for that domain right now.",
    searchHelpSuffix: "Live registry check across",
    premiumTag: "Premium",
    availMsg: "Ready for direct registrar provisioning with sovereign WHOIS lock and Anycast DNS.",
    likelyAvailMsg:
      "Unresolved in public DNS (NXDOMAIN) and likely available — submit an order and we will verify directly with the registry at registration.",
    takenMsgPrefix: "Currently registered",
    takenMsgSuffix: "View full WHOIS or transfer into Sidq custody.",
    inspectWhoisBtn: "Inspect WHOIS",
    transferCtaBtn: "Transfer to Sidq",
    orderDomainBtn: "Order Domain",
    requestAcqBtn: "Request Acquisition",
    suggestionsTitle: (base: string) => `Related Extensions for ${base}`,
    suggestionOrder: "Order",
    suggestionAcquire: "Acquire",
    orderHeadingRegister: "Request Registration",
    orderHeadingAcquire: "Request Acquisition",
    orderSubtext:
      "Queued cleanly in Cloudflare D1 for Dynadot registrar provisioning and dash.sidqtech.com custody sync.",
    cancelBtn: "Cancel",
    labelName: "Full Name or Company",
    placeholderName: "Sidq Ventures LLC",
    labelEmail: "Custody Email",
    placeholderEmail: "ops@company.com",
    labelTerm: "Term (Years)",
    yearUnit: (n: number) => `${n} Year${n > 1 ? "s" : ""}`,
    privacyOrderLabel: "Enable registrar WHOIS privacy & lock",
    submittingOrder: "Submitting...",
    confirmOrderBtn: "Confirm Domain Order",
    transferHeading: "Transfer an existing domain into Sidq Custody",
    transferHelp:
      "Unlock your domain at the current registrar and paste your EPP / Authorization Code below. Standard transfers add 1 year to expiration.",
    transferDomainLabel: "Domain to Transfer",
    transferAuthLabel: "EPP / Authorization Code",
    transferAuthPlaceholder: "Registrar transfer authorization code",
    showBtn: "Show",
    hideBtn: "Hide",
    transferPrivacyLabel: "Keep WHOIS privacy protection enabled after transfer",
    submittingTransfer: "Submitting Transfer...",
    submitTransferBtn: "Submit Transfer Request",
    orderSuccess: (id: string, domain: string, type: string, email: string) =>
      `Order ${id} queued for ${domain} (${type}). Custody & billing confirmation will be sent to ${email}, ready to sync with dash.sidqtech.com.`,
    orderFailFallback: "Unable to submit domain request right now.",
    orderNetworkFail: "Network error submitting domain request.",
    stackEyebrow: "Domain, Hosting & Cloud Stack",
    stackTitle: "Built to connect clean domains directly to production compute.",
    stackBottomNote: "Need deep registry records first, or ready for Next.js web engineering?",
    bottomWhoisBtn: "Live WHOIS Lookup",
    bottomWebBtn: "Web Engineering",
    faqEyebrow: "Domain Registration FAQ",
    faqTitle: "Questions on registration, custody, and WHOIS.",
    modalTitle: "Register Domain & Provision Stack",
    modalSubtitle: "Direct domain registration and infrastructure scoping within one business day.",
    modalCta: "Submit Registration Request",
    modalWebsiteLabel: "Target Domain Name",
    modalContextLabel: "Primary Infrastructure Need",
    modalContextOptions: [
      "Own a Domain & Acquisition",
      "Web Server Hosting",
      "Private Cloud Computing",
      "WHOIS Transfer & DNS Custody",
    ],
    modalGoalLabel: "Registration & Setup Notes",
    modalGoalPlaceholder:
      "Target domain(s) to register, registrar transfer request, or server/private cloud specifications",
    tiers: [
      {
        icon: Globe,
        tag: "Domain Registration",
        title: "Own a domain",
        summary:
          "Search availability and claim your primary brand domain with full corporate WHOIS custody, registrar lock protection, and DNSSEC.",
        cta: "Start Domain Registration",
      },
      {
        icon: Server,
        tag: "Managed Hosting",
        title: "Web server hosting",
        summary:
          "Production edge and origin hosting tuned specifically for sub-second Next.js applications, automated TLS, and high-concurrency scale.",
        cta: "Provision Server Hosting",
      },
      {
        icon: Lock,
        tag: "Private Infrastructure",
        title: "Private cloud computing",
        summary:
          "Dedicated isolated compute environments with encrypted origin routing, private VPC networking, and Post-AI infrastructure hardening.",
        cta: "Configure Private Cloud",
      },
    ],
    faqs: [
      {
        question: "How does domain registration with Sidq Tech work?",
        answer:
          "Search your desired domain name right above to verify live registry availability across .com, .ai, .io, .dev, .net, and .org. Once verified, confirm your order to provision registration, DNSSEC, and authoritative Anycast DNS under your ownership.",
      },
      {
        question: "Do I retain 100% ownership and registrar control over my domain?",
        answer:
          "Yes. All registered and transferred domains remain under your sovereign corporate ownership with registrar lock, DNSSEC, and full transfer mobility.",
      },
      {
        question: "Where can I inspect full registrar and expiry details for an existing domain?",
        answer:
          "Use our Global Live WHOIS Inspector at /domains/whois to inspect registrar details, creation and expiration dates, EPP lock codes, DNS records, and raw RDAP JSON.",
      },
    ],
  },
  bd: {
    heroEyebrow: "Domain Registration & Hosting · বাংলাদেশ",
    heroTitleBefore: "আপনার ব্র্যান্ডের Domain কিনুন",
    heroTitleHighlight: "নিজস্ব Control ও Full Ownership-এ।",
    heroDesc:
      "যেকোনো .bd, .com.bd, .com, .ai বা .io Domain-এর Live Availability আর বাংলাদেশি টাকায় (BDT) দাম চেক করুন—সাথে Fast Web Hosting, Anycast DNS ও Private Cloud সব এক জায়গায়।",
    tabRegister: "নতুন Domain নিন",
    tabTransfer: "Domain Transfer করুন",
    whoisLink: "Global WHOIS Check করুন",
    searchLabel: "Search a domain",
    searchPlaceholder: "যেমন: amarbrand.com, amarbrand.bd বা company.com.bd লিখুন...",
    searchChecking: "Availability চেক হচ্ছে...",
    searchBtn: "Search Domain",
    searchEmptyError: "চেক করার জন্য একটি Domain নাম বা ব্র্যান্ড কীওয়ার্ড লিখুন।",
    searchRateLimitError: (secs: number) =>
      `সার্চ লিমিট পূর্ণ হয়েছে (প্রতি মিনিটে সর্বোচ্চ ২০ বার Domain সার্চ)। অনুগ্রহ করে ${secs} সেকেন্ড পর আবার চেষ্টা করুন।`,
    searchNetworkError: "Live registry সার্ভারের সাথে কানেক্ট করা যায়নি, আবার চেষ্টা করুন।",
    searchFallbackError: "এই মুহূর্তে Domain-টির তথ্য চেক করা যাচ্ছে না।",
    searchHelpSuffix: "Live চেক হচ্ছে —",
    premiumTag: "Premium",
    availMsg: "এই Domain-টি খালি আছে—WHOIS Privacy Lock আর Anycast DNS-সহ এখনই অর্ডার করতে পারেন।",
    likelyAvailMsg:
      "পাবলিক DNS-এ এই Domain-টি খালি দেখাচ্ছে—অর্ডার পাঠালে আমাদের টিম অফিসিয়াল রেজিস্ট্রিতে (BTCL/.bd) সরাসরি যাচাই করে রেজিস্টার করে দেবে।",
    takenMsgPrefix: "এই Domain-টি আগে থেকেই নেওয়া",
    takenMsgSuffix: "চাইলে বিস্তারিত WHOIS Check করতে পারেন অথবা Sidq-এ Transfer করতে পারেন।",
    inspectWhoisBtn: "WHOIS দেখুন",
    transferCtaBtn: "Transfer করুন",
    orderDomainBtn: "অর্ডার করুন",
    requestAcqBtn: "Acquisition রিকোয়েস্ট",
    suggestionsTitle: (base: string) => `${base}-এর অন্যান্য Extension`,
    suggestionOrder: "অর্ডার",
    suggestionAcquire: "রিকোয়েস্ট",
    orderHeadingRegister: "Domain রেজিস্ট্রেশন অর্ডার",
    orderHeadingAcquire: "Domain Acquisition রিকোয়েস্ট",
    orderSubtext:
      "টাকায় (BDT) দেখানো দাম Live Registry রেট অনুযায়ী; অর্ডার কনফার্মের পর পেমেন্ট ও Domain Custody সেটআপ হবে।",
    cancelBtn: "বাতিল",
    labelName: "আপনার নাম বা কোম্পানির নাম",
    placeholderName: "Sidq Ventures Ltd",
    labelEmail: "যোগাযোগের Email",
    placeholderEmail: "owner@company.com.bd",
    labelTerm: "সময়সীমা (Year)",
    yearUnit: (n: number) => `${n} বছর`,
    privacyOrderLabel: "WHOIS Privacy ও Transfer Lock অন রাখুন",
    submittingOrder: "সাবমিট হচ্ছে...",
    confirmOrderBtn: "Order কনফার্ম করুন",
    transferHeading: "আপনার পুরনো Domain সহজেই Sidq-এ Transfer করুন",
    transferHelp:
      "আগের প্রোভাইডার থেকে Domain-টি Unlock করে নিচে EPP / Auth Code দিন। Transfer করলে সাধারণত Domain-এর মেয়াদ আরও ১ বছর বাড়ে।",
    transferDomainLabel: "যে Domain-টি Transfer করবেন",
    transferAuthLabel: "EPP / Auth Code",
    transferAuthPlaceholder: "আগের রেজিস্ট্রারের Transfer Auth Code দিন",
    showBtn: "দেখুন",
    hideBtn: "লুকান",
    transferPrivacyLabel: "Transfer শেষেও WHOIS Privacy Protection চালু রাখুন",
    submittingTransfer: "সাবমিট হচ্ছে...",
    submitTransferBtn: "Transfer রিকোয়েস্ট পাঠান",
    orderSuccess: (id: string, domain: string, type: string, email: string) =>
      `অর্ডার ${id} (${domain} · ${type}) রিসিভ হয়েছে। পেমেন্ট ও সেটআপ আপডেট ${email}-এ পাঠানো হবে।`,
    orderFailFallback: "এই মুহূর্তে রিকোয়েস্টটি সাবমিট করা যায়নি।",
    orderNetworkFail: "অর্ডার পাঠানোর সময় নেটওয়ার্ক সমস্যা হয়েছে।",
    stackEyebrow: "Domain, Hosting & Cloud Stack",
    stackTitle: "আপনার Domain-এর সাথে প্রোডাকশন Hosting ও Server যুক্ত করুন।",
    stackBottomNote: "আগে পুরনো কোনো ডোমেইনের WHOIS রেকর্ড দেখতে চান, নাকি সরাসরি Next.js Web Engineering দরকার?",
    bottomWhoisBtn: "Live WHOIS Check",
    bottomWebBtn: "Web Engineering",
    faqEyebrow: "Domain & Hosting FAQ",
    faqTitle: "বাংলাদেশ থেকে Domain কেনা, Ownership ও Transfer নিয়ে সাধারণ প্রশ্ন।",
    modalTitle: "Domain ও Server Hosting সেটআপ",
    modalSubtitle: "১ কর্মদিবসের মধ্যেই Domain রেজিস্ট্রেশন ও সার্ভার কনফিগারেশন সাপোর্ট।",
    modalCta: "রিকোয়েস্ট পাঠান",
    modalWebsiteLabel: "পছন্দের Domain নাম",
    modalContextLabel: "আপনার মূল প্রয়োজন কোনটি",
    modalContextOptions: [
      "নতুন Domain রেজিস্ট্রেশন",
      "হাই-স্পিড Web Server Hosting",
      "ডেডিকেটেড Private Cloud",
      "Domain Transfer ও DNS সেটআপ",
    ],
    modalGoalLabel: "Domain ও প্রজেক্ট সম্পর্কে বিস্তারিত",
    modalGoalPlaceholder: "কোন Domain নিতে চান বা কী ধরনের Hosting/Server লাগবে লিখুন",
    tiers: [
      {
        icon: Globe,
        tag: "Domain Registration",
        title: "নিজস্ব নামে Domain নিন",
        summary:
          "সরাসরি Live Availability দেখে আপনার ব্র্যান্ড বা কোম্পানির নামে Domain কিনুন—ফুল Transfer কন্ট্রোল, WHOIS Privacy ও DNSSEC নিরাপত্তাসহ।",
        cta: "Domain রেজিস্টার করুন",
      },
      {
        icon: Server,
        tag: "Web Server Hosting",
        title: "হাই-স্পিড Server Hosting",
        summary:
          "সাব-সেকেন্ড Next.js ওয়েবসাইট ও বিজনেস অ্যাপের জন্য Fast Edge Hosting, অটো SSL আর হাই-ট্র্যাফিক সাপোর্ট—কোনো স্লো-ডাউন ছাড়াই।",
        cta: "Hosting সার্ভিস দেখুন",
      },
      {
        icon: Lock,
        tag: "Private Cloud",
        title: "ডেডিকেটেড Private Cloud",
        summary:
          "বড় অ্যাপ্লিকেশন ও এন্টারপ্রাইজ ডেটার জন্য সম্পূর্ণ আলাদা Isolated Cloud Server, এনক্রিপ্টেড রাউটিং এবং Post-AI সিকিউরিটি।",
        cta: "Private Cloud সেটআপ নিন",
      },
    ],
    faqs: [
      {
        question: "বাংলাদেশ থেকে Sidq Tech-এ Domain কেনার প্রক্রিয়াটা কী?",
        answer:
          "উপরের Search বক্সে নাম লিখে সাথে সাথে .bd, .com.bd, .com, .ai, .io, .dev সহ জনপ্রিয় সব Domain-এর Live Availability ও টাকায় (BDT) দাম দেখে নিন। অর্ডার সাবমিট করলেই আমাদের টিম Domain-টি আপনার কাস্টডিতে রেজিস্টার ও DNS সেটআপ করে দেবে।",
      },
      {
        question: "Domain-এর ১০০% Ownership আর Control কি আমার কাছেই থাকবে?",
        answer:
          "অবশ্যই। আপনার নামে কেনা বা Transfer করা প্রতিটি Domain-এর পুরো Ownership, Registrar Lock ও EPP Auth Code আপনার নিজের কন্ট্রোলে থাকবে।",
      },
      {
        question: "যেকোনো Domain-এর WHOIS বা Hosting তথ্য কোথায় চেক করব?",
        answer:
          "আমাদের Global WHOIS টুলে (/domains/whois) গিয়ে যেকোনো ডোমেইনের Registrar, রেজিস্ট্রেশন ও Expiry ডেট, এবং লাইভ DNS রেকর্ড এক ক্লিকেই দেখতে পারবেন।",
      },
    ],
  },
} as const;

export function DomainRegistrationPage({ region }: DomainRegistrationPageProps) {
  const copy = DOMAIN_CONTENT[region];
  const [panelMode, setPanelMode] = useState<"register" | "transfer">("register");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [primary, setPrimary] = useState<DomainWhoisRecord | null>(null);
  const [suggestions, setSuggestions] = useState<TldSuggestionItem[]>([]);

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
  const animatedDomainHint = useCyclingDomainHint(
    SEARCH_EXAMPLES[region],
    panelMode === "register" && query.length === 0
  );

  const checkAvailability = async (target: string, includeMatrix = true) => {
    const trimmed = target.trim();
    if (!trimmed) {
      setErrorMsg(copy.searchEmptyError);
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
        scope: "register",
        region,
      });
      const res = await fetch(`/api/domains/lookup?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        retryAfterSeconds?: number;
        primary?: DomainWhoisRecord;
        suggestions?: TldSuggestionItem[];
      };

      if (res.status === 429) {
        setErrorMsg(copy.searchRateLimitError(data.retryAfterSeconds ?? 60));
        return;
      }

      if (!res.ok || !data.ok || !data.primary) {
        setErrorMsg(data.error ?? copy.searchFallbackError);
        return;
      }

      setPrimary(data.primary);
      setQuery(data.primary.domain);
      setSelectedOrder(null);
      if (includeMatrix) {
        setSuggestions(data.suggestions ?? []);
      }
    } catch {
      setErrorMsg(copy.searchNetworkError);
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
          source: region === "bd" ? "web-bd" : "web",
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
          text: data.error ?? copy.orderFailFallback,
        });
        return;
      }

      setOrderFeedback({
        ok: true,
        text: copy.orderSuccess(
          data.order.id,
          data.order.domain,
          data.order.orderType,
          customerEmail
        ),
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
        text: copy.orderNetworkFail,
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
  const primaryPriceLabel = formatRegionalPrice(primary?.price, primary?.currency, region, false);

  return (
    <div
      lang={region === "bd" ? "bn" : "en"}
      className="min-h-dvh bg-[#09090b] text-[#f4f3ef]"
    >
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
                {copy.heroEyebrow}
              </p>
              <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.75rem]">
                {copy.heroTitleBefore}{" "}
                <span className="text-[#f3d587]">{copy.heroTitleHighlight}</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-[1.7] text-[#dcdad2] sm:text-lg">
                {copy.heroDesc}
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
                    <span>{copy.tabRegister}</span>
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
                    <span>{copy.tabTransfer}</span>
                  </button>
                </div>

                <Link
                  href={whoisHref}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#f3d587] transition hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.whoisLink}</span>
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
                      aria-label={copy.searchLabel}
                      className="flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                      <div className="flex-1">
                        <label
                          htmlFor="register-domain-input"
                          className="block font-display text-base font-semibold tracking-tight text-[#f3d587] sm:text-lg"
                        >
                          {copy.searchLabel}
                        </label>
                        <div className="relative mt-2.5">
                          <Search
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8a69e]"
                            aria-hidden="true"
                          />
                          {!query && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 right-4 left-10 flex items-center overflow-hidden font-mono text-sm whitespace-nowrap select-none"
                            >
                              <span className="font-medium text-[#9e9b93]">
                                {animatedDomainHint}
                              </span>
                              <span className="ml-0.5 inline-block h-4 w-[1.5px] animate-pulse bg-[#f3d587]/80" />
                            </div>
                          )}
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
                            placeholder=""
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
                            <span>{copy.searchChecking}</span>
                          </>
                        ) : (
                          <>
                            <span>{copy.searchBtn}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </form>
                  </search>

                  <p id="register-domain-help" className="mt-3 text-[11px] text-[#a8a69e]">
                    {copy.searchHelpSuffix}{" "}
                    {region === "bd" && (
                      <>
                        <span className="font-mono text-[#f3d587]">.bd</span>,{" "}
                        <span className="font-mono text-[#f3d587]">.com.bd</span>,{" "}
                      </>
                    )}
                    <span className="font-mono text-[#dcdad2]">.com</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.ai</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.io</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.dev</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.net</span>,{" "}
                    <span className="font-mono text-[#dcdad2]">.org</span>
                    {region !== "bd" && (
                      <>
                        , <span className="font-mono text-[#dcdad2]">.bd</span>
                      </>
                    )}
                    .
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
                            {primaryPriceLabel && (
                              <span className="rounded border border-amber-300/35 bg-amber-300/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#f3d587]">
                                {primaryPriceLabel}
                                {primary.premium ? ` · ${copy.premiumTag}` : ""}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs text-[#b5b2a8]">
                            {primary.status === "available"
                              ? copy.availMsg
                              : primary.status === "likely_available"
                                ? copy.likelyAvailMsg
                                : primary.status === "registered"
                                  ? `${copy.takenMsgPrefix} (${primary.registrar ?? "Active Registry"}). ${copy.takenMsgSuffix}`
                                  : primary.note}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                          <Link
                            href={`${whoisHref}/${encodeURIComponent(primary.domain)}`}
                            className="rounded-md border border-white/14 px-4 py-2.5 text-xs font-medium text-[#dcdad2] transition hover:border-white/30 hover:text-white"
                          >
                            {copy.inspectWhoisBtn}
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
                              {copy.transferCtaBtn}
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
                                ? copy.orderDomainBtn
                                : copy.requestAcqBtn}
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
                                {selectedOrder.orderType === "register"
                                  ? copy.orderHeadingRegister
                                  : copy.orderHeadingAcquire}
                                :{" "}
                                <span className="font-mono text-[#f3d587]">{selectedOrder.domain}</span>
                              </h3>
                              <p className="mt-0.5 text-[11px] text-[#a8a69e]">{copy.orderSubtext}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(null)}
                              className="text-xs text-[#a8a69e] hover:text-white"
                            >
                              {copy.cancelBtn}
                            </button>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div>
                              <label htmlFor="order-customer-name" className="block text-xs font-medium text-[#dcdad2]">
                                {copy.labelName} <span aria-hidden="true">*</span>
                              </label>
                              <input
                                id="order-customer-name"
                                name="customerName"
                                type="text"
                                required
                                autoComplete="name"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder={copy.placeholderName}
                                className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label htmlFor="order-customer-email" className="block text-xs font-medium text-[#dcdad2]">
                                {copy.labelEmail} <span aria-hidden="true">*</span>
                              </label>
                              <input
                                id="order-customer-email"
                                name="customerEmail"
                                type="email"
                                required
                                autoComplete="email"
                                value={customerEmail}
                                onChange={(e) => setCustomerEmail(e.target.value)}
                                placeholder={copy.placeholderEmail}
                                className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label htmlFor="order-duration-years" className="block text-xs font-medium text-[#dcdad2]">
                                {copy.labelTerm}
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
                                    {copy.yearUnit(y)}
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
                              <span>{copy.privacyOrderLabel}</span>
                            </label>

                            <button
                              type="submit"
                              disabled={orderSubmitting}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#f3d587] px-5 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:opacity-60"
                            >
                              {orderSubmitting ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  <span>{copy.submittingOrder}</span>
                                </>
                              ) : (
                                <>
                                  <span>{copy.confirmOrderBtn}</span>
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
                            {copy.suggestionsTitle(primary.baseName)}
                          </p>
                          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {suggestions.map((item) => {
                              const itemPrice = formatRegionalPrice(
                                item.price,
                                item.currency,
                                region,
                                true
                              );
                              return (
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
                                      {itemPrice && (
                                        <span className="font-mono text-[10px] text-[#f3d587]">
                                          {itemPrice}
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
                                      ? copy.suggestionOrder
                                      : copy.suggestionAcquire}
                                  </button>
                                </div>
                              );
                            })}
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
                      {copy.transferHeading}
                    </h2>
                    <p id="transfer-domain-help" className="mt-1 text-xs text-[#a8a69e]">
                      {copy.transferHelp}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="transfer-domain-input" className="block text-xs font-medium text-[#dcdad2]">
                        {copy.transferDomainLabel} <span aria-hidden="true">*</span>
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
                          {copy.transferAuthLabel} <span aria-hidden="true">*</span>
                        </label>
                        <button
                          type="button"
                          aria-pressed={showAuthCode}
                          onClick={() => setShowAuthCode((prev) => !prev)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#f3d587] hover:text-white"
                        >
                          {showAuthCode ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          <span>{showAuthCode ? copy.hideBtn : copy.showBtn}</span>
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
                        placeholder={copy.transferAuthPlaceholder}
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="transfer-customer-name" className="block text-xs font-medium text-[#dcdad2]">
                        {copy.labelName} <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="transfer-customer-name"
                        name="customerName"
                        type="text"
                        required
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={copy.placeholderName}
                        className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="transfer-customer-email" className="block text-xs font-medium text-[#dcdad2]">
                        {copy.labelEmail} <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="transfer-customer-email"
                        name="customerEmail"
                        type="email"
                        required
                        autoComplete="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder={copy.placeholderEmail}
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
                      <span>{copy.transferPrivacyLabel}</span>
                    </label>

                    <button
                      type="submit"
                      disabled={orderSubmitting}
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:opacity-60"
                    >
                      {orderSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>{copy.submittingTransfer}</span>
                        </>
                      ) : (
                        <>
                          <span>{copy.submitTransferBtn}</span>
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
                {copy.stackEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                {copy.stackTitle}
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {copy.tiers.map((pillar) => {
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
              <p className="text-sm text-[#dcdad2]">{copy.stackBottomNote}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={whoisHref}
                  className="inline-flex items-center gap-2 rounded-md border border-white/16 px-4 py-2 text-xs font-semibold text-[#f3d587] transition hover:border-amber-300/45 hover:text-white"
                >
                  <span>{copy.bottomWhoisBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={webHref}
                  className="inline-flex items-center gap-2 rounded-md border border-white/16 px-4 py-2 text-xs font-semibold text-white transition hover:border-amber-300/45 hover:text-[#f3d587]"
                >
                  <span>{copy.bottomWebBtn}</span>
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
                {copy.faqEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                {copy.faqTitle}
              </h2>
            </div>

            <div className="faq-accordion space-y-3">
              {copy.faqs.map((faq) => (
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
        key={`${region}|${scopedDomain}|${scopedGoal}`}
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title={copy.modalTitle}
        subtitle={copy.modalSubtitle}
        formProps={{
          ctaLabel: copy.modalCta,
          websiteLabel: copy.modalWebsiteLabel,
          websitePlaceholder: "https://yourdomain.com",
          contextLabel: copy.modalContextLabel,
          contextOptions: [...copy.modalContextOptions],
          goalLabel: copy.modalGoalLabel,
          goalPlaceholder: copy.modalGoalPlaceholder,
          initialWebsite: scopedDomain,
          initialGoal: scopedGoal,
        }}
      />
    </div>
  );
}
