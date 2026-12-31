import type { Metadata } from "next";

export const WEB_ENGINEERING_METADATA: Metadata = {
  title: "Web Engineering — Scalable AI-Era Systems",
  description:
    "Scalable, AI-ready web application platforms engineered by Sidq Tech: global edge execution, AGI-accelerated verification, encoded internal SEO (+40% stronger rankings), and futuristic encryption.",
  alternates: {
    canonical: "/us/web-engineering",
    languages: {
      "en-US": "/us/web-engineering",
      "en-BD": "/us/web-engineering",
      "x-default": "/us/web-engineering",
    },
  },
  openGraph: {
    title: "Web Engineering — Scalable AI-Era Systems | Sidq Tech",
    description:
      "Build scalable, AI-ready web platforms with global edge concurrency, built-in +40% internal SEO strength, and futuristic encryption.",
  },
};

export interface ArchitectureThesisCard {
  tag: string;
  title: string;
  summary: string;
  points: readonly string[];
}

export const AI_ERA_ARCHITECTURE_CARDS: readonly ArchitectureThesisCard[] = [
  {
    tag: "Dual-Surface Execution",
    title: "Built simultaneously for human clarity and autonomous AI comprehension.",
    summary:
      "Modern web applications no longer serve browser clicks alone. We architect unified interfaces that stream sub-second visual experiences to buyers while exposing structured semantic clarity to AI agents and search retrievers.",
    points: [
      "Deterministic server-rendered DOM structure readable on byte one",
      "Zero hydration bottlenecks separating dynamic UI from structured knowledge",
    ],
  },
  {
    tag: "Distributed Edge Compute",
    title: "Scalable global execution without centralized origin bottlenecks.",
    summary:
      "Instead of routing every session through fragile single-region servers, application rendering, regional resolution, and request validation execute across distributed edge points closest to each user.",
    points: [
      "Instant static shell hydration paired with streaming dynamic personalization",
      "Resilient horizontal throughput absorbing sudden global launch spikes",
    ],
  },
  {
    tag: "Strictly Typed Foundations",
    title: "Zero architectural debt across rapid enterprise expansion.",
    summary:
      "Every module, route parameter, API schema, and event contract compiles under end-to-end TypeScript invariants—enabling large engineering and growth teams to launch continuously without fragile regressions.",
    points: [
      "Shared system contracts locking design, data, and telemetry together",
      "Predictable long-term maintainability for complex product ecosystems",
    ],
  },
] as const;

export interface ScalableWebSystem {
  id: string;
  label: string;
  category: string;
  title: string;
  summary: string;
  capabilities: readonly string[];
  blueprintTitle: string;
  blueprintLines: readonly string[];
  specs: readonly { label: string; value: string }[];
}

export const SCALABLE_WEB_SYSTEMS: readonly ScalableWebSystem[] = [
  {
    id: "flagship-platforms",
    label: "Flagship Platforms",
    category: "Category Authority",
    title: "Flagship web platforms built to command category leadership.",
    summary:
      "Engineered for high-growth companies requiring executive typography, responsive multi-theme architecture, sub-second global loads, and effortless international market expansion.",
    capabilities: [
      "Next.js App Router + Edge Caching",
      "Dual-Theme Zero-FOUC Parity",
      "Multi-Region Geo & Hreflang Routing",
      "GPU-Composited Interactive Motion",
    ],
    blueprintTitle: "platform-architecture.ts",
    blueprintLines: [
      "runtime: 'edge-streaming-rsc'",
      "themes: ['obsidian-dark', 'limestone-light']",
      "concurrency: 'auto-scaled global CDN'",
      "availabilitySla: '99.99%'",
    ],
    specs: [
      { label: "Mobile First Paint", value: "< 0.9s" },
      { label: "Layout Stability", value: "0.00 CLS" },
      { label: "Global Scale", value: "Multi-Region" },
    ],
  },
  {
    id: "conversion-systems",
    label: "Conversion Engines",
    category: "Revenue Infrastructure",
    title: "High-velocity acquisition and interactive conversion engines.",
    summary:
      "Dedicated, offer-matched interactive experiences designed to convert paid, partner, and direct enterprise demand smoothly without navigation friction or heavy script stalls.",
    capabilities: [
      "Angle-Matched Hero & Flow Architecture",
      "Zero-Friction Multi-Step Intake Modals",
      "Interactive ROI & Sizing Calculators",
      "Direct CRM & Webhook Event Dispatch",
    ],
    blueprintTitle: "conversion-pipeline.ts",
    blueprintLines: [
      "intakeFlow: '2-step animated dialog + calendar'",
      "telemetry: 'deduplicated first-party CAPI'",
      "bundleBudgetKb: 95",
      "fallbackSafety: 'server-action hardened'",
    ],
    specs: [
      { label: "Interaction Delay", value: "< 80ms" },
      { label: "Event Match", value: "9.4 / 10" },
      { label: "Intake Flow", value: "Modal + Live" },
    ],
  },
  {
    id: "headless-commerce",
    label: "Edge Commerce",
    category: "Composable Scale",
    title: "Headless commerce storefronts decoupled from legacy backend latency.",
    summary:
      "Custom React storefronts that keep product browsing, cart state, and checkout routing blazing fast at the edge while synchronizing cleanly with inventory, ERP, and billing APIs.",
    capabilities: [
      "Instant Product Grid & Variant Swatches",
      "Stale-While-Revalidate Catalog Caching",
      "Signed Server Checkout & Ledger Locks",
      "High-Traffic Launch Burst Protection",
    ],
    blueprintTitle: "edge-storefront.config.ts",
    blueprintLines: [
      "catalogStrategy: 'incremental-edge-isr'",
      "cartMutation: 'atomic server-signed'",
      "mediaPipeline: 'responsive AVIF/WebP'",
      "burstReadiness: '100k+ concurrent'",
    ],
    specs: [
      { label: "Catalog TTFB", value: "< 120ms" },
      { label: "Checkout State", value: "Atomic" },
      { label: "Asset Weight", value: "Minimal" },
    ],
  },
  {
    id: "ai-native-apps",
    label: "AI-Native Apps",
    category: "Autonomous Ready",
    title: "AI-native interactive web applications and real-time interfaces.",
    summary:
      "Production frontends engineered specifically for streaming AI workflows, live operational dashboards, dynamic knowledge retrieval, and multi-tenant SaaS experiences.",
    capabilities: [
      "Streaming LLM Token & UI Rendering",
      "Real-Time Telemetry & State Synchronization",
      "Prompt-Isolated Input & Output Boundaries",
      "Multi-Tenant Role & Permission Guards",
    ],
    blueprintTitle: "ai-app-runtime.ts",
    blueprintLines: [
      "streamProtocol: 'server-sent-events + RSC'",
      "tenantGuard: 'enforced cryptographic scope'",
      "securityMode: 'post-ai encrypted'",
      "stateIntegrity: 'deterministic'",
    ],
    specs: [
      { label: "Stream First Token", value: "< 200ms" },
      { label: "Tenant Isolation", value: "Strict" },
      { label: "AI Security", value: "Hardened" },
    ],
  },
] as const;

export interface GlobalEdgeRegion {
  id: string;
  region: string;
  hubs: string;
  latency: string;
  summary: string;
  guarantees: readonly string[];
}

export const GLOBAL_EDGE_NODES: readonly GlobalEdgeRegion[] = [
  {
    id: "north-america",
    region: "North America Edge",
    hubs: "IAD · SFO · ORD · YYZ",
    latency: "18ms Edge Response",
    summary:
      "Full static shells and regional edge compute terminate milliseconds from North American buyers and paid-social ad traffic.",
    guarantees: [
      "Zero cold starts during high-volume campaign bursts",
      "Direct first-party telemetry handoff to US conversion endpoints",
    ],
  },
  {
    id: "europe-core",
    region: "Europe Sovereign Nodes",
    hubs: "FRA · LHR · AMS · DUB",
    latency: "22ms Edge Response",
    summary:
      "Privacy-aligned regional resolution keeping European traffic ultra-fast with clean strict transport headers and localized compliance.",
    guarantees: [
      "Deterministic Geo-IP routing with zero redirect loops for bots",
      "Compliant regional session handling and strict payload encryption",
    ],
  },
  {
    id: "apac-hubs",
    region: "APAC & Global Expansion",
    hubs: "SIN · NRT · SYD · BOM",
    latency: "26ms Edge Response",
    summary:
      "Synchronized multi-currency and international path normalization serving rapidly scaling global markets seamlessly.",
    guarantees: [
      "Edge-replicated asset bundles across Pacific and South Asian nodes",
      "Clean canonical resolution safeguarding global search authority",
    ],
  },
  {
    id: "origin-mesh",
    region: "Auto-Failover Origin Mesh",
    hubs: "Multi-AZ · Immutable",
    latency: "99.99% Uptime",
    summary:
      "Zero-downtime atomic deployments ensure an active engineering push never drops a live checkout or API call anywhere in the world.",
    guarantees: [
      "Instant edge rollback protection and health-checked routing",
      "Distributed rate circuit-breakers neutralizing volumetric floods",
    ],
  },
] as const;

export interface AgiDevelopmentPillar {
  eyebrow: string;
  title: string;
  summary: string;
  impactLabel: string;
  impactValue: string;
  bullets: readonly string[];
}

export const AGI_DEVELOPMENT_PILLARS: readonly AgiDevelopmentPillar[] = [
  {
    eyebrow: "AGI Synthesis Layer",
    title: "Frontier models verify system contracts across every shipped module.",
    summary:
      "We integrate advanced reasoning models directly alongside our senior systems engineers to synthesize airtight TypeScript interfaces, catch subtle state edge cases, and enforce clean modular boundaries before deployment.",
    impactLabel: "Contract Coverage",
    impactValue: "100% Typed",
    bullets: [
      "Autonomous static verification of component props, routing, and API schemas",
      "Zero brittle hand-wired glue code slowing future feature velocity",
    ],
  },
  {
    eyebrow: "Continuous Simulation",
    title: "AI engineering agents stress-test UX, concurrency, and failure paths.",
    summary:
      "Before a flagship web application touches production, autonomous verification harnesses simulate thousands of viewport combinations, interrupted mobile networks, and concurrent form flows.",
    impactLabel: "Pre-Launch Sweep",
    impactValue: "Multi-Agent QA",
    bullets: [
      "Automated regression checks across Dark/Light mode contrast and keyboard focus",
      "Zero-tolerance verification for layout shifts, dead links, or blocked hydration",
    ],
  },
  {
    eyebrow: "Self-Optimizing Performance",
    title: "AI-assisted profiling keeps JavaScript and render cost flat as apps grow.",
    summary:
      "As web platforms gain features, bundle bloat usually creeps in. Our engineering workflow uses intelligent profiling to prune unused paths, streamline dynamic imports, and lock sub-second load budgets.",
    impactLabel: "Runtime Overhead",
    impactValue: "Locked Slim",
    bullets: [
      "Continuous tree-shaking and zero-waste critical CSS extraction",
      "GPU-composited transitions tuned cleanly across desktop and mobile",
    ],
  },
  {
    eyebrow: "Human Architecture + AI Scale",
    title: "Principal human architects own taste, strategy, and accountability.",
    summary:
      "AGI accelerates exploration, modeling, and verification—while veteran human product engineers own typography, visual restraint, encryption standards, and every business decision.",
    impactLabel: "Execution Ownership",
    impactValue: "Principal-Led",
    bullets: [
      "Executive-grade aesthetics and bespoke craftsmanship never outsourced to generic presets",
      "Clear commercial ownership connecting shipped architecture directly to business growth",
    ],
  },
] as const;

export interface TelemetryCraftPillar {
  id: string;
  tag: string;
  metric: string;
  title: string;
  description: string;
  points: readonly string[];
}

export const TELEMETRY_CRAFT_PILLARS: readonly TelemetryCraftPillar[] = [
  {
    id: "server-capi",
    tag: "First-Party Telemetry",
    metric: "Server-First",
    title: "Clean server-side conversion signals with zero browser tag bloat.",
    description:
      "Heavy third-party marketing scripts destroy page speed. We capture conversion events server-side and dispatch deduplicated first-party signals cleanly to Meta CAPI and CRM systems.",
    points: [
      "Zero third-party JavaScript blocking main-thread scrolling",
      "Accurate event attribution preserved across privacy restrictions",
    ],
  },
  {
    id: "zero-fouc",
    tag: "Theme Architecture",
    metric: "0ms FOUC",
    title: "Dual-theme precision calibrated before the first pixel paints.",
    description:
      "Every Sidq Tech platform renders cleanly in obsidian dark and warm limestone light themes without flash-of-unstyled-content, washed-out inputs, or mismatched contrast.",
    points: [
      "Tokenized surface polarity inherited cleanly across charts and 3D canvases",
      "Consistent visual authority on OLED screens and bright daylight displays",
    ],
  },
  {
    id: "gpu-motion",
    tag: "Motion Physics",
    metric: "60fps Native",
    title: "GPU-composited interaction with full accessibility parity.",
    description:
      "Scroll-linked transitions, tactile controls, and interactive stages run on compositor layers while cleanly respecting reduced-motion preferences across devices.",
    points: [
      "Smooth spring-damped interactions that never jitter or trap touch scroll",
      "Native semantic <dialog> and <details> primitives built for keyboard users",
    ],
  },
] as const;

export interface EncodedSeoMode {
  label: string;
  badge: string;
  rankingGain: string;
  indexSpeed: string;
  summary: string;
  bars: readonly { label: string; value: number; note: string }[];
}

export const ENCODED_SEO_MODES: Record<"encoded" | "standard", EncodedSeoMode> = {
  encoded: {
    label: "SEO Encoded Inside Software",
    badge: "+40% Faster & Stronger Ranking",
    rankingGain: "+40% More",
    indexSpeed: "Byte-1 Ready",
    summary:
      "Because semantic headings, clean internal link paths, and structured JSON-LD compile directly into every web component, search engines and AI platforms discover, trust, and rank new pages 40% faster.",
    bars: [
      { label: "Search Discovery & Index Speed", value: 94, note: "Crawlers read full HTML instantly" },
      { label: "Internal Link Strength Flow", value: 92, note: "Code templates push equity to revenue routes" },
      { label: "Rich Schema & AI Citation Clarity", value: 96, note: "Live TypeScript data bound straight to JSON-LD" },
    ],
  },
  standard: {
    label: "Post-Launch Surface Setup",
    badge: "Delayed Visibility",
    rankingGain: "Baseline",
    indexSpeed: "Delayed Queue",
    summary:
      "When SEO sits outside the software architecture as disconnected tags or slow templates, search engines index unevenly and miss key commercial hierarchy.",
    bars: [
      { label: "Search Discovery & Index Speed", value: 52, note: "Waits for script hydration & repeat crawls" },
      { label: "Internal Link Strength Flow", value: 48, note: "Manual links miss core product architecture" },
      { label: "Rich Schema & AI Citation Clarity", value: 44, note: "Static disconnected tags drift from live UI" },
    ],
  },
};

export interface PostAiSecurityCard {
  id: string;
  tag: string;
  metric: string;
  title: string;
  description: string;
  bullets: readonly string[];
}

export const POST_AI_SECURITY_CARDS: readonly PostAiSecurityCard[] = [
  {
    id: "futuristic-encryption",
    tag: "Cryptographic Layer",
    metric: "AES-256 + Ed25519",
    title: "Futuristic payload encryption and zero-secret client boundaries.",
    description:
      "Sensitive business data, session state, and internal API payloads are sealed with authenticated modern encryption—while keeping keys, tokens, and operational logic strictly out of browser code.",
    bullets: [
      "Envelope encryption protecting PII, webhooks, and persistent application state",
      "Signed server-to-server payloads blocking tampering and replay injection",
    ],
  },
  {
    id: "ai-defense-edge",
    tag: "AI-Era Perimeter",
    metric: "Origin Cloaked",
    title: "Edge WAF shielding and autonomous AI exploit defense.",
    description:
      "Automated AI models continuously probe public web applications for state bypasses and logic flaws. Our applications deploy strict Content Security Policies, request validation, and edge circuit-breakers.",
    bullets: [
      "Origin cloaking and zero-trust headers isolating backend compute nodes",
      "Adaptive behavioral rate limits stopping automated AI scraping & abuse",
    ],
  },
  {
    id: "pre-launch-hardening",
    tag: "Verified Resilience",
    metric: "AAS Hardened",
    title: "Adversarial sandbox verification before every major launch.",
    description:
      "We prepare every platform for the post-AI threat landscape by running real sandbox stress checks against auth flows, forms, and API mutations prior to general availability.",
    bullets: [
      "Server-enforced authorization invariants invariant to client state tampering",
      "Clean upgrade path to full 24-hour Post-AI Application Security (AAS) testing",
    ],
  },
] as const;

export const WEB_ENGINEERING_FAQS = [
  {
    question: "What types of web platforms does Sidq Tech engineer?",
    answer:
      "We architect flagship corporate web platforms, high-velocity conversion engines, headless edge commerce storefronts, and AI-native interactive SaaS interfaces using Next.js, TypeScript, and distributed edge infrastructure.",
  },
  {
    question: "How does AGI contribute to your engineering and quality process?",
    answer:
      "Frontier AI reasoning systems work alongside our senior architects to verify strict TypeScript contracts, simulate massive multi-device edge cases, and keep bundle size minimal—combining autonomous engineering speed with human design judgment.",
  },
  {
    question: "How does built-in internal SEO produce 40% stronger and faster rankings?",
    answer:
      "Rather than bolting plugins onto finished pages, we encode byte-one Edge SSR HTML, clean semantic component hierarchy, algorithmic internal linking, and compiled JSON-LD entity schema straight into the application codebase so search and AI crawlers index and elevate pages dramatically faster.",
  },
  {
    question: "How do you apply hard security and futuristic encryption for the AI era?",
    answer:
      "Every web application enforces strict server boundaries, authenticated cryptographic envelopes for sensitive payloads, signed webhooks, origin cloaking, and adversarial verification against automated AI exploit probing—aligned closely with our AAS methodology.",
  },
  {
    question: "Can these web systems absorb massive global traffic surges?",
    answer:
      "Yes. Static edge prerendering, streaming server components, and multi-region CDN replication serve requests milliseconds from visitors worldwide while eliminating origin bottlenecks during high-concurrency product launches.",
  },
  {
    question: "Do we receive full ownership of the codebase and design system?",
    answer:
      "Yes. You retain complete ownership of the Git repository, tokenized dark/light UI component system, analytics pipelines, and deployment configuration with zero vendor lock-in.",
  },
  {
    question: "Can Web Engineering integrate directly with our Meta Ads & growth analytics?",
    answer:
      "Yes. Every platform comes wired with clean first-party event hooks, deduplicated server CAPI integration, UTM persistence, and optional live walkthrough booking flows out of the box.",
  },
] as const;

export const WEB_ENGINEERING_FORM_PROPS = {
  ctaLabel: "Start Architecture Review",
  websiteLabel: "Current Platform or Domain URL",
  websitePlaceholder: "https://yourcompany.com",
  contextLabel: "Target Web Architecture",
  contextOptions: [
    "Flagship Web Platform",
    "High-Velocity Conversion Site",
    "Headless Edge Commerce",
    "AI-Native Web Application",
    "Enterprise Custom Architecture",
  ] as const,
  goalLabel: "Scale, Security & Growth Objectives",
  goalPlaceholder:
    "Global traffic scale, AI-native features, encoded SEO growth (+40%), or futuristic application encryption",
  confidentialNote: "Confidential architectural scoping delivered within one business day.",
};

export const WEB_ENGINEERING_STATEMENT_WORDS = [
  { text: "Web" },
  { text: "platforms" },
  { text: "in" },
  { text: "the" },
  { text: "AI" },
  { text: "era" },
  { text: "cannot" },
  { text: "run" },
  { text: "on" },
  { text: "fragile" },
  { text: "foundations." },
  { text: "Sidq", accent: true },
  { text: "Tech", accent: true },
  { text: "engineers", accent: true },
  { text: "globally", accent: true },
  { text: "distributed,", accent: true },
  { text: "AGI-verified", accent: true },
  { text: "software" },
  { text: "architectures" },
  { text: "where" },
  { text: "encoded" },
  { text: "SEO," },
  { text: "sub-second" },
  { text: "edge" },
  { text: "concurrency," },
  { text: "and" },
  { text: "futuristic", accent: true },
  { text: "encryption", accent: true },
  { text: "operate", accent: true },
  { text: "inside", accent: true },
  { text: "every", accent: true },
  { text: "layer.", accent: true },
] as const;
