export type DocCategory =
  | "Paid Acquisition"
  | "Signal & Data"
  | "Web Engineering"
  | "Architectural SEO"
  | "Security · AAS";

export interface DocSection {
  heading: string;
  paragraphs: readonly string[];
  codeTitle?: string;
  codeLines?: readonly string[];
}

export type DocArticleStatus = "published" | "draft";

export interface DocArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: DocCategory;
  publishedAt: string;
  readTime: string;
  author: string;
  authorRole: string;
  featured?: boolean;
  status?: DocArticleStatus;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
  takeaways: readonly string[];
  sections: readonly DocSection[];
}

/**
 * Backend-ready article repository.
 * Replace the helpers below with CMS / Supabase / Postgres fetches when ready—
 * the /docs index and /docs/[slug] reader routes remain unchanged.
 */
export const DOC_ARTICLES: readonly DocArticle[] = [
  {
    slug: "mer-vs-platform-roas",
    title: "Why platform-reported ROAS breaks as monthly Meta spend crosses $50K",
    excerpt:
      "In-platform attribution routinely double-counts returning buyers and view-through windows. Here is the Monday P&L reconciliation model we run across active Meta accounts.",
    category: "Paid Acquisition",
    publishedAt: "March 2026",
    readTime: "6 min read",
    author: "Sidq Editorial",
    authorRole: "Paid Acquisition Architecture",
    featured: true,
    takeaways: [
      "Separate new-customer CPA (nCAC) from blended store ROAS before increasing daily budgets.",
      "Track Marketing Efficiency Ratio (Total Net Revenue / Total Ad Spend) against contribution-margin breakeven.",
      "Require 5 consecutive days above target MER before promoting testing budgets into scaling CBOs.",
    ],
    sections: [
      {
        heading: "Where in-platform ROAS misleads operators",
        paragraphs: [
          "At $10K/month, platform ROAS tracks store cash closely enough to make quick decisions. Above $50K/month, broad prospecting campaigns inevitably intersect with email flows, organic search, and returning customer cycles.",
          "When Ads Manager takes credit for 1-day view conversions alongside multi-channel returning orders, reported ROAS can climb to 5.5x while net cash in the operating account shrinks week over week.",
        ],
      },
      {
        heading: "The contribution-margin guardrail formula",
        paragraphs: [
          "Every Monday reconciliation starts from gross store revenue minus discounts, refunds, COGS, fulfillment, and payment processing fees before evaluating paid media cost.",
          "Once true contribution margin is established, we lock an exact allowable nCAC ceiling and blended MER floor so budget pacing responds to real unit economics rather than flattering screenshots.",
        ],
        codeTitle: "margin-guardrail.ts",
        codeLines: [
          "const netMarginPct = (grossRev - cogs - shipping - fees) / grossRev;",
          "const breakevenMer = 1 / netMarginPct;",
          "const scaleAllowed = blendedMer >= breakevenMer * 1.25 && freq < 2.8;",
        ],
      },
      {
        heading: "Operating cadence instead of reactive cuts",
        paragraphs: [
          "Rather than slashing budgets every time 24-hour CPM shifts, we grade creative angles on 3-second hook retention, 15-second hold rate, and post-click checkout conversion rate—rotating fresh modular variations before winners peak.",
        ],
      },
    ],
  },
  {
    slug: "server-side-capi-emq",
    title: "Shipping deduplicated Server-Side CAPI for 9.0+ Event Match Quality",
    excerpt:
      "Browser-only pixels silently lose 30 to 40% of real purchase events on mobile. How deterministic event_id deduplication and hashed first-party keys retrain Meta bidding.",
    category: "Signal & Data",
    publishedAt: "March 2026",
    readTime: "5 min read",
    author: "Sidq Engineering",
    authorRole: "Attribution & Signal Systems",
    takeaways: [
      "Browser Pixel and Server CAPI must share an identical deterministic event_id per transaction.",
      "Passing normalized SHA-256 email, phone, and fbp/fbc cookies lifts EMQ from ~5.8 into the 9.1–9.6 band.",
      "For B2B funnels, syncing qualified CRM pipeline stages beats optimizing for raw form fills.",
    ],
    sections: [
      {
        heading: "Why lost signals create invisible CPM inflation",
        paragraphs: [
          "Meta's auction model bids aggressively toward cohorts that resemble recent conversion events. When mobile privacy shields and checkout redirects strip 35% of real purchases, the algorithm over-indexes on easy-to-track returning clicks.",
          "Recovering those missing conversions via server-side Conversions API directly improves auction efficiency without touching creative or spend.",
        ],
      },
      {
        heading: "Strict event_id parity",
        paragraphs: [
          "Sending CAPI without matching browser deduplication causes double-counted purchases. Both client and server emitters should derive the same deterministic identifier at order confirmation or booking submission.",
        ],
        codeTitle: "capi-dedupe-payload.json",
        codeLines: [
          "event_name: \"Purchase\"",
          "event_id: \"ord_94821_purchase_v1\"  // Identical across Browser + Server",
          "action_source: \"website\"",
          "user_data: { em: [sha256Email], ph: [sha256Phone], fbp, fbc }",
        ],
      },
    ],
  },
  {
    slug: "core-web-vitals-ci-gates",
    title: "Enforcing sub-second mobile LCP and zero-CLS inside release CI gates",
    excerpt:
      "Paid social clicks are disproportionately mobile and impatient. Why treating performance budgets as automated CI checks preserves landing page conversion.",
    category: "Web Engineering",
    publishedAt: "February 2026",
    readTime: "5 min read",
    author: "Sidq Engineering",
    authorRole: "Web & Conversion Systems",
    takeaways: [
      "Every second of mobile LCP delay above 1.2s erodes cold paid-social checkout initiation.",
      "Eliminating third-party tag soup and pinning media aspect ratios guarantees 0.00 layout shift.",
      "Enforce bundle, font, and image thresholds on pull requests rather than auditing once a year.",
    ],
    sections: [
      {
        heading: "Message match fails when shells stall",
        paragraphs: [
          "Paying $2.40 per click only to drop a mobile shopper onto a 3.9-second client-rendered storefront wastes acquisition budget before your headline even paints.",
          "We engineer dedicated Next.js landing architectures rendered cleanly at the edge so mobile buyers move straight from ad hook into offer proof under 1.1 seconds.",
        ],
      },
      {
        heading: "Keeping motion buttery without blocking input",
        paragraphs: [
          "Purposeful scroll choreography should never degrade Interaction to Next Paint (INP). All scroll animations remain strictly GPU-composited (`transform`, `opacity`) and honor `prefers-reduced-motion` out of the box.",
        ],
        codeTitle: "release-gate.yml",
        codeLines: [
          "lcpBudgetMs: 1100   // Mobile 4G throttle ceiling",
          "clsBudget:   0.00   // Explicit aspect containers",
          "inpBudgetMs: 120    // Zero main-thread layout thrash",
        ],
      },
    ],
  },
  {
    slug: "architectural-seo-geo-routing",
    title: "Clean Geo-IP routing without splitting canonical search authority",
    excerpt:
      "How to route visitors across international markets at the edge without trapping search crawlers in 307 redirect loops or diluting domain authority across duplicate URLs.",
    category: "Architectural SEO",
    publishedAt: "February 2026",
    readTime: "7 min read",
    author: "Sidq Engineering",
    authorRole: "Core Software SEO",
    takeaways: [
      "Keep only canonical URLs inside sitemap.xml—never mix non-canonical alias paths.",
      "Serve deterministic HTTP 200 HTML cleanly to crawlers and declare explicit Vary headers for edge caches.",
      "Avoid publishing separate regional URLs until each market carries genuinely distinct local content.",
    ],
    sections: [
      {
        heading: "The hidden trap of duplicate regional routes",
        paragraphs: [
          "Many teams launch `/us` and `/bd` prefixes early with identical copy. When both endpoints point `rel=\"canonical\"` to themselves, search engines detect near-duplicate pages and can drop one or split PageRank equity.",
          "Until a regional route carries distinct currency, local proof, or market-specific offers, consolidating canonical authority onto one master path protects rankings immediately.",
        ],
      },
      {
        heading: "Crawler pass-through & header discipline",
        paragraphs: [
          "Edge middleware should inspect `x-vercel-ip-country` cleanly, attach `Vary: x-vercel-ip-country, Cookie`, and keep sitemaps strictly aligned with canonical indexable routes.",
        ],
      },
    ],
  },
  {
    slug: "ai-proof-application-security-aas",
    title: "Adversarial sandbox testing before AI exploits find your business logic",
    excerpt:
      "Automated static scanners miss multi-step API logic chains, race conditions, and prompt abuse. Inside our blueprint for continuous AI-Proof Application Security (AAS).",
    category: "Security · AAS",
    publishedAt: "March 2026",
    readTime: "6 min read",
    author: "Sidq Security Desk",
    authorRole: "Application Hardening (AAS)",
    takeaways: [
      "Autonomous AI agents chain multiple low-severity API leaks into full privilege escalation in minutes.",
      "Continuous 24-hour adversarial sandboxing uncovers auth, rate-limit, and checkout race gaps safely.",
      "Remediation belongs inside application code and runtime rules—never inside a static PDF.",
    ],
    sections: [
      {
        heading: "Why legacy audits miss post-AI attack chains",
        paragraphs: [
          "Software ships faster than ever, often blending third-party SDKs, LLM tool calls, and rapid API sprints. Meanwhile, offensive AI tooling probes endpoints relentlessly for subtle authorization gaps and parameter tampering.",
          "Standard vulnerability scanners check known CVE signatures; they rarely attempt multi-step business-logic abuse across billing, tenant isolation, or agent prompts.",
        ],
      },
      {
        heading: "Safe sandbox-first Rules of Engagement",
        paragraphs: [
          "Effective offensive validation runs inside an isolated digital twin or strictly scoped telemetry-guarded probes—uncovering fragile bottlenecks without mutating production customer data, followed by code-level encryption and real-time runtime defense injection.",
        ],
      },
    ],
  },
];

export const DOC_CATEGORIES: readonly ("All" | DocCategory)[] = [
  "All",
  "Paid Acquisition",
  "Signal & Data",
  "Web Engineering",
  "Architectural SEO",
  "Security · AAS",
];

export function getAllDocsArticles(): readonly DocArticle[] {
  return DOC_ARTICLES;
}

export function getDocArticleBySlug(slug: string): DocArticle | undefined {
  return DOC_ARTICLES.find((article) => article.slug === slug);
}
