import type { Metadata } from "next";

export const SEO_PAGE_METADATA: Metadata = {
  title: "SEO in Core Software System",
  description:
    "AI-era internal SEO engineered directly inside your application codebase: semantic architecture, internal link topology, edge SSR rendering, structured entity graphs, and up to 80% stronger organic ranking reach.",
  alternates: {
    canonical: "/us/seo-in-core-software-system",
    languages: {
      "en-US": "/us/seo-in-core-software-system",
      "en-BD": "/us/seo-in-core-software-system",
      "x-default": "/us/seo-in-core-software-system",
    },
  },
  openGraph: {
    title: "SEO in Core Software System | Sidq Tech",
    description:
      "Stop relying on surface SEO plugins. Upgrade your core software codebase for AI-era internal SEO, zero-waste crawling, and compounding search dominance.",
  },
};

export interface TraditionalFailureCard {
  tag: string;
  title: string;
  summary: string;
  points: readonly string[];
}

export const WHY_TRADITIONAL_SEO_FAILS: readonly TraditionalFailureCard[] = [
  {
    tag: "Surface Plugins",
    title: "Meta plugins cannot repair broken internal software structure.",
    summary:
      "Adding title tags, blog posts, and checklists on top of template HTML ignores shallow DOM hierarchy, orphan routes, and diluted internal link weight.",
    points: [
      "Plugins patch surface tags while core templates ship bloated markup",
      "Important commercial pages stay buried 4–6 clicks deep from root authority",
    ],
  },
  {
    tag: "AI & Crawl Penalties",
    title: "Modern search and AI engines inspect real code speed and HTML.",
    summary:
      "Googlebot and AI retrieval engines evaluate first-byte HTML, client JS execution overhead, and Core Web Vitals before trusting your pages with top rankings.",
    points: [
      "Client-rendered shells force crawlers to wait for heavy hydration scripts",
      "Parameter noise and split Geo-IP redirects drain crawl budget daily",
    ],
  },
  {
    tag: "Disconnected Workflows",
    title: "Detached marketing tickets regress every time engineers ship.",
    summary:
      "When SEO sits outside application source code, a single UI refactor silently removes headings, breaks canonical tags, or drops structured schema.",
    points: [
      "Monthly manual spreadsheets detect ranking drops weeks too late",
      "No automated guardrails link frontend deploys directly to search health",
    ],
  },
] as const;

export interface SystemComparisonStage {
  label: string;
  traditionalLabel: string;
  traditionalDetail: string;
  coreLabel: string;
  coreDetail: string;
}

export const SYSTEM_COMPARISON_STAGES: readonly SystemComparisonStage[] = [
  {
    label: "Foundation",
    traditionalLabel: "Marketing Plugin Layer",
    traditionalDetail: "External meta wrappers glued onto unoptimized templates",
    coreLabel: "Refactored Semantic Code",
    coreDetail: "Server components engineered with deterministic HTML hierarchy",
  },
  {
    label: "Internal Flow",
    traditionalLabel: "Manual Blog Links",
    traditionalDetail: "Ad-hoc anchor links passing minimal authority to money pages",
    coreLabel: "Algorithmic Internal Topology",
    coreDetail: "Programmatic hub-and-spoke code routing concentrating link equity",
  },
  {
    label: "Rendering",
    traditionalLabel: "Delayed JS Hydration",
    traditionalDetail: "Search and AI bots stall waiting on client-side execution",
    coreLabel: "Sub-180ms Edge SSR HTML",
    coreDetail: "Complete content, canonicals, and schema delivered on byte one",
  },
  {
    label: "Search Impact",
    traditionalLabel: "Flat Plateau",
    traditionalDetail: "Slow crawl pickup, orphan routes, and fragile deploy regressions",
    coreLabel: "Compounding Dominance",
    coreDetail: "+80% stronger high-intent ranking velocity and AI citation share",
  },
] as const;

export interface CodeUpgradePillar {
  eyebrow: string;
  title: string;
  summary: string;
  metricsLabel: string;
  metricsValue: string;
  deliverables: readonly string[];
}

export const CODE_UPGRADE_PILLARS: readonly CodeUpgradePillar[] = [
  {
    eyebrow: "Code Layer",
    title: "Refactor component markup into clean semantic trees.",
    summary:
      "We restructure React, Next.js, and storefront templates so every page exposes a strict heading hierarchy, zero div-soup wrappers, and clean content-to-code ratio.",
    metricsLabel: "DOM Bloat Reduction",
    metricsValue: "-58%",
    deliverables: [
      "Deterministic H1–H3 outline enforced at component props level",
      "Critical commercial copy rendered natively without client hydration locks",
    ],
  },
  {
    eyebrow: "Internal SEO Core",
    title: "Rewire internal linking as software architecture.",
    summary:
      "Instead of guessing links inside blog posts, we encode automated contextual clusters, breadcrumbs, and cross-category hub matrices directly inside routing logic.",
    metricsLabel: "Crawl Depth Ceiling",
    metricsValue: "≤ 2 Clicks",
    deliverables: [
      "Hub-and-spoke authority concentration toward high-margin pages",
      "Zero orphaned landing pages or dead internal link hops across deploys",
    ],
  },
  {
    eyebrow: "Route Hygiene",
    title: "Eliminate canonical leaks, filter noise, and duplicate paths.",
    summary:
      "Dynamic query parameters, trailing-slash variants, and staging mirrors silently split ranking signals. We lock route resolution right inside middleware and server config.",
    metricsLabel: "Duplicate Index Bleed",
    metricsValue: "0",
    deliverables: [
      "Strict self-referencing canonical URLs and HTTP 308 permanent normalizers",
      "Dynamic sitemap generation synchronized strictly with indexable routes",
    ],
  },
  {
    eyebrow: "AI Retrieval Ready",
    title: "Compile verified JSON-LD entity graphs inline with UI data.",
    summary:
      "Search engines and AI models verify facts through structured schema connected to visible content. We bind live TypeScript data models directly to Organization, Product, and FAQ schema.",
    metricsLabel: "Schema Accuracy",
    metricsValue: "100%",
    deliverables: [
      "Zero drift between visible page metrics and machine-readable JSON-LD",
      "Entity relationships structured for Google Rich Results and LLM grounding",
    ],
  },
] as const;

export interface CrawlStepBar {
  step: string;
  timingMs: number;
  widthPct: number;
  note: string;
  status: "slow" | "fast";
}

export const WATERFALL_DATA = {
  legacy: {
    label: "Legacy Client-Side App",
    ttfb: "620ms+",
    crawlerReady: "2,150ms",
    indexStatus: "Delayed JS Queue · Partial Links",
    steps: [
      {
        step: "Initial HTML Shell",
        timingMs: 620,
        widthPct: 28,
        note: "Empty <div id='root'> returned to crawler",
        status: "slow",
      },
      {
        step: "JS Bundle Download & Parse",
        timingMs: 940,
        widthPct: 68,
        note: "Blocks metadata, H1, and internal nav rendering",
        status: "slow",
      },
      {
        step: "API Data + Link Hydration",
        timingMs: 590,
        widthPct: 100,
        note: "AI bots timeout or skip late-injected links",
        status: "slow",
      },
    ] as readonly CrawlStepBar[],
  },
  core: {
    label: "Upgraded Core Software SEO",
    ttfb: "135ms",
    crawlerReady: "165ms",
    indexStatus: "HTTP 200 · Full HTML + Schema Byte-1",
    steps: [
      {
        step: "Edge SSR HTML + Canonical",
        timingMs: 135,
        widthPct: 16,
        note: "Full copy, headings, and canonical resolved on byte one",
        status: "fast",
      },
      {
        step: "Internal Link Topology Ready",
        timingMs: 15,
        widthPct: 24,
        note: "Every commercial hub route exposed without JS execution",
        status: "fast",
      },
      {
        step: "Compiled JSON-LD Entity Graph",
        timingMs: 15,
        widthPct: 30,
        note: "Instant parsing by Googlebot and AI retrieval crawlers",
        status: "fast",
      },
    ] as readonly CrawlStepBar[],
  },
} as const;

export interface TopologyNode {
  id: string;
  label: string;
  role: string;
  summary: string;
  codeSnippet: readonly string[];
  outcomeMetric: string;
}

export const INTERNAL_TOPOLOGY_NODES: readonly TopologyNode[] = [
  {
    id: "hub-routing",
    label: "Core Commercial Hubs",
    role: "Authority Concentration",
    summary:
      "Main revenue routes anchor directly inside top-level navigation and internal breadcrumb contracts, preventing equity dilution across peripheral pages.",
    codeSnippet: [
      "canonical: '/us/seo-in-core-software-system'",
      "internalDepth: 1 // Direct link equity from root",
      "hubWeight: 'primary-commercial'",
    ],
    outcomeMetric: "+3.2x Internal PageRank Focus",
  },
  {
    id: "matrix-links",
    label: "Contextual Cross-Linking",
    role: "Automated Cluster Mesh",
    summary:
      "Related documentation, capability modules, and regional services exchange strict typed anchor text inside shared React templates—never broken hand-typed links.",
    codeSnippet: [
      "<InternalClusterLinks",
      "  sourceTopic='core-software-seo'",
      "  bidirectionalVerify={true}",
      "/>",
    ],
    outcomeMetric: "0 Orphan Pages Allowed",
  },
  {
    id: "entity-schema",
    label: "Entity JSON-LD Compiler",
    role: "Machine & AI Context",
    summary:
      "Unified Organization, Service, and FAQ schemas link entities via explicit @id references so search engines and LLMs cite exact specifications.",
    codeSnippet: [
      "'@type': 'Service',",
      "'provider': { '@id': '#sidq-organization' },",
      "'areaServed': ['US', 'Global']",
    ],
    outcomeMetric: "100% Structured Validation",
  },
  {
    id: "ai-grounding",
    label: "AI Search Visibility",
    role: "Answer-Engine Retrieval",
    summary:
      "Concise declarative DOM sections, semantic tables, and clean factual answers make it effortless for ChatGPT Search, Perplexity, and Google AI Overviews to extract and cite your brand.",
    codeSnippet: [
      "renderMode: 'edge-static-html'",
      "botAccess: 'pass-through 200 (no geo block)'",
      "citationClarity: 'verified'",
    ],
    outcomeMetric: "Ready for Google & AI Search",
  },
] as const;

export interface ProtectionPillar {
  id: string;
  tag: string;
  metric: string;
  title: string;
  description: string;
  bullets: readonly string[];
}

export const CODE_PROTECTION_PILLARS: readonly ProtectionPillar[] = [
  {
    id: "cwv-speed",
    tag: "Speed Contract",
    metric: "LCP < 1.1s",
    title: "Sub-second rendering wired into bundle limits.",
    description:
      "Heavy scripts and layout shift silently erode organic positions. Every component ships under strict payload, font-display, and 0.00 CLS rules.",
    bullets: [
      "GPU-composited animations only (zero main-thread layout thrash)",
      "Responsive modern images and edge static caching per route",
    ],
  },
  {
    id: "geo-crawl",
    tag: "Routing Integrity",
    metric: "200 Bot Pass",
    title: "Clean regional Geo-IP routing that never blocks crawlers.",
    description:
      "Visitors reach localized experiences cleanly while Googlebot and AI retrievers read deterministic canonical routes without redirect loops or cloaking flags.",
    bullets: [
      "Crawler user-agents bypass dynamic edge redirects cleanly",
      "Explicit hreflang & canonical matrices prevent cross-market duplication",
    ],
  },
  {
    id: "ci-guardrails",
    tag: "Rank Lock",
    metric: "Zero Drift",
    title: "Automated pre-deploy SEO gates inside every release.",
    description:
      "Rankings drop when unguarded updates break titles or internal links. Every build verifies metadata, JSON-LD integrity, and HTTP status before going live.",
    bullets: [
      "Automated checks catch missing canonicals or accidental noindex headers",
      "Compounds free high-intent acquisition alongside Meta Ads & Web Engineering",
    ],
  },
] as const;

export const RANKING_PROOF_SERIES = [
  { month: "Month 1", legacySeo: 34, coreSystem: 42 },
  { month: "Month 2", legacySeo: 48, coreSystem: 74 },
  { month: "Month 3", legacySeo: 61, coreSystem: 108 },
  { month: "Month 4", legacySeo: 76, coreSystem: 136 },
  { month: "Month 5", legacySeo: 88, coreSystem: 160 },
  { month: "Month 6", legacySeo: 100, coreSystem: 180 },
] as const;

export const RANKING_PROOF_STATS = [
  {
    value: "+80%",
    label: "More Ranking Share",
    detail: "Commercial keyword & top-3 index capture vs. plugin-based competitors",
  },
  {
    value: "2.9x",
    label: "Faster Indexation",
    detail: "Time-to-index for new commercial pages and structural releases",
  },
  {
    value: "-46%",
    label: "Crawl Waste Cut",
    detail: "Eliminated non-canonical params, soft-404 loops, and dead routes",
  },
] as const;

export const SEO_SYSTEM_FAQS = [
  {
    question: "How is software-code internal SEO different from a traditional SEO agency?",
    answer:
      "Traditional agencies write generic blog articles and update meta tags through dashboards while leaving your actual HTML, routing, internal link equity, and speed bottlenecked. We work directly inside your codebase to upgrade rendering, internal link architecture, structured schema, and deploy safety.",
  },
  {
    question: "Do we need to rebuild our entire website to upgrade internal SEO?",
    answer:
      "No. Most teams already have working Next.js, React, headless commerce, or SaaS stacks. We audit the live codebase and roll out targeted structural refactors—fixing semantic DOM hierarchy, internal link clusters, canonical rules, and JSON-LD without disrupting ongoing product releases.",
  },
  {
    question: "How does your new system prove 80% more ranking performance than industry setups?",
    answer:
      "By eliminating wasted crawl budget, shifting pages to deterministic sub-180ms SSR HTML, compressing click depth across commercial hubs, and coupling clean Core Web Vitals with linked JSON-LD graphs, far more of your revenue-generating routes get indexed and elevated above slower competitors.",
  },
  {
    question: "Does upgrading internal SEO code help rank in AI engines like ChatGPT and Perplexity?",
    answer:
      "Yes. AI retrieval systems prioritize clean, server-rendered HTML with crystal-clear semantic headings, declarative answers, and valid JSON-LD entity links. Structuring internal context at code level directly increases brand citations across Google AI Overviews and standalone AI search engines.",
  },
  {
    question: "How do you clean up messy URLs and duplicate routes without losing current traffic?",
    answer:
      "Every URL consolidation pairs explicit HTTP 308 permanent redirects with updated internal links, sitemap pruning, and canonical consistency—ensuring accumulated search authority transfers seamlessly without transient ranking drops.",
  },
  {
    question: "How does Geo-IP visitor routing stay safe for Googlebot and search indexation?",
    answer:
      "Search crawlers never get force-redirected away from canonical URLs. Edge routing detects verified crawler user-agents cleanly so Google indexes the authoritative path cleanly while real visitors land in the matching regional view.",
  },
  {
    question: "How soon after engineering deployment do rankings and crawl signals improve?",
    answer:
      "Crawl efficiency, TTFB, schema validation, and Core Web Vitals register cleanly inside Search Console within days of deployment. Internal link equity shifts and broader commercial ranking expansion typically compound meaningfully over 30 to 90 days.",
  },
] as const;

// Sanity check note: keep exact 7 items in SEO_SYSTEM_FAQS
export const SEO_FORM_PROPS = {
  ctaLabel: "Audit Codebase SEO",
  websiteLabel: "Website or App URL",
  websitePlaceholder: "https://yourproduct.com",
  contextLabel: "Current Software Stack",
  contextOptions: [
    "Next.js / React Stack",
    "Custom SaaS Platform",
    "Shopify / Headless Commerce",
    "WordPress / Legacy CMS",
    "Enterprise Multi-Region",
  ] as const,
  goalLabel: "Internal SEO & Ranking Bottlenecks",
  goalPlaceholder:
    "Slow indexing, client-rendered pages, weak internal links, duplicate Geo routes, or stalled competitive rankings",
  confidentialNote: "Confidential codebase & search diagnostic delivered within one business day.",
};
