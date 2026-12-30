import type { Metadata } from "next";

export const AAS_PAGE_METADATA: Metadata = {
  title: "Post-AI Application Security — AAS",
  description:
    "Post-AI Application Security (AAS): real adversarial testing in sandbox and guarded live environments with frontier AI models, 24-hour stress cycles, bottleneck decoding, and futureproof encryption.",
  alternates: {
    canonical: "/us/post-ai-application-security",
    languages: {
      "en-US": "/us/post-ai-application-security",
      "en-BD": "/us/post-ai-application-security",
      "x-default": "/us/post-ai-application-security",
    },
  },
  openGraph: {
    title: "Post-AI Application Security (AAS) | Sidq Tech",
    description:
      "Futureproof security methodology testing your application under continuous AI attacks—then encrypting and hardening your system against post-AI threats.",
  },
};

export interface StickyNoteCard {
  tag: string;
  title: string;
  summary: string;
  points: readonly string[];
}

export const WHY_MATTERS_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Escalating Threat",
    title: "AI is getting stronger and more dangerous every minute.",
    summary:
      "Automated reasoning tools probe live systems around the clock—adapting faster than traditional release cycles can patch.",
    points: [
      "Offensive models test endpoints relentlessly without manual delays",
      "Weak assumptions across features get discovered within minutes",
    ],
  },
  {
    tag: "False Confidence",
    title: "Even industry-level architecture is questionable today.",
    summary:
      "Passing compliance audits or sitting behind standard firewalls no longer guarantees an application stays safe under real pressure.",
    points: [
      "Conventional tools look only for known vulnerability signatures",
      "Legitimate workflows often hide subtle gaps perimeter checks allow",
    ],
  },
  {
    tag: "Silent Exposure",
    title: "Applications get compromised quietly before alarms fire.",
    summary:
      "Without crashes or downtime, valid-looking requests can slip past standard protections and reach sensitive business logic.",
    points: [
      "Data leaks and quota abuse happen behind normal HTTP responses",
      "Teams uncover the breach long after customer trust takes the hit",
    ],
  },
] as const;

export const WHAT_AAS_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Methodology",
    title: "Built specifically as an AI-proof security injection process.",
    summary:
      "AAS is both a practical engineering methodology and an active security service—built to protect applications beyond legacy checklists.",
    points: [
      "Designed for live software systems rather than generic compliance forms",
      "Replaces static annual paperwork with direct architectural hardening",
    ],
  },
  {
    tag: "End-to-End Scope",
    title: "From controlled real attacks straight through to encrypted defense.",
    summary:
      "We challenge your application with real adversarial attacks first, decode every loophole, and apply futureproof security directly in your stack.",
    points: [
      "Covers APIs, auth flows, billing logic, and AI tool integrations",
      "Delivers code-level protection that stays strong as threats evolve",
    ],
  },
] as const;

export const COMPROMISE_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Logic Chaining",
    title: "Small low-risk gaps chained into full system access.",
    summary:
      "AI attackers combine minor endpoint leaks across requests to step past role checks and reach admin or cross-tenant data.",
    points: [
      "API parameter hints chained into privilege escalation",
      "Unverified org or workspace headers trusted downstream",
    ],
  },
  {
    tag: "Concurrency & Speed",
    title: "Millisecond parallel requests breaking payment & quota rules.",
    summary:
      "Automated bursts exploit narrow database timing gaps to drain credits, abuse promotions, or bypass rate limits.",
    points: [
      "Synchronized HTTP/2 bursts striking before state locks settle",
      "Webhook replays and session expiry windows left open",
    ],
  },
  {
    tag: "AI & SDK Surfaces",
    title: "Prompt injection and stale third-party integrations.",
    summary:
      "Embedded AI assistants, background webhooks, and forgotten staging environments give attackers indirect paths into your core.",
    points: [
      "Crafted inputs hijacking internal assistant tools",
      "Permissive preview hosts and origin exposure outside logins",
    ],
  },
] as const;

export const SANDBOX_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Digital-Twin First",
    title: "Isolated Digital-Twin Sandbox testing keeps live users untouched.",
    summary:
      "We replicate your routes, roles, and workflows inside an isolated sandbox before firing real exploits—so customer data stays completely safe.",
    points: [
      "Zero mutation risk to production customer databases",
      "Safe environment to run aggressive adversarial sequences",
    ],
  },
  {
    tag: "Controlled Live Probes",
    title: "Strictly scoped, non-destructive checks on real infrastructure.",
    summary:
      "Once sandbox baselines hold, controlled live probes validate your actual CDN, edge routing, and boundary behavior under hard guardrails.",
    points: [
      "Tests attack paths ordinary attackers and AI have not used yet",
      "Instant threshold circuit-breakers guard live stability",
    ],
  },
] as const;

export const AI_OFFENSE_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "High-Compute Models",
    title: "Deploying powerful AI models inside an offensive test environment.",
    summary:
      "We allocate serious compute and advanced offensive AI models to examine your application like a determined, tireless adversary.",
    points: [
      "Models learn your API schema, error hints, and role structure",
      "Custom payloads synthesized per endpoint instead of generic blasts",
    ],
  },
  {
    tag: "Adaptive Iteration",
    title: "Models adapt tactics immediately when outer defenses push back.",
    summary:
      "Unlike rigid scanners that halt on one blocked call, AI agents inspect why an attempt failed and rewrite their approach dynamically.",
    points: [
      "Probes multi-step workflows across roles and edge cases",
      "Uncovers hidden assumptions buried deep in rapid sprints",
    ],
  },
] as const;

export const CONTINUOUS_24H_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Early Windows",
    title: "Initial hours map every exposed route, webhook, and shadow host.",
    summary:
      "Sustained testing reveals undocumented endpoints, verbose debug states, and role boundaries quickly missed in manual reviews.",
    points: [
      "Full route discovery across REST, GraphQL, and SSR pages",
      "Cross-role matrix testing from guest up to admin scopes",
    ],
  },
  {
    tag: "Peak Load & Decay",
    title: "Later hours catch concurrency races, cache poison, and token drift.",
    summary:
      "A continuous 24-hour live attack window reveals bugs that appear only when rate limiters reset, tokens refresh, or bursts collide.",
    points: [
      "Millisecond race storms under sustained request pressure",
      "Expired token revocation and fail-open error verification",
    ],
  },
] as const;

export const DECODING_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Exact Path Tracing",
    title: "Every bottleneck and loophole traced directly to the source line.",
    summary:
      "Instead of dumping noisy false-positive checklists, we decode exactly how each probe crossed middleware and hit application logic.",
    points: [
      "Clear step-by-step replay showing entry route, flaw, and DB query",
      "Separates minor noise from genuine architectural bottlenecks",
    ],
  },
  {
    tag: "Clear Prioritization",
    title: "Ranked by real financial, data, and operational exposure.",
    summary:
      "Your engineering team sees what can leak tenant records, drain billing ledgers, or escalate privileges—and exactly where to seal it.",
    points: [
      "Actionable root-cause breakdown with line-level file references",
      "Direct handoff ready for immediate code-level remediation",
    ],
  },
] as const;

export const FUTUREPROOF_SECURITY_CARDS: readonly StickyNoteCard[] = [
  {
    tag: "Futureproof Cryptography",
    title: "Encrypting sensitive payloads, records, and service calls.",
    summary:
      "We fortify your product with strong cryptographic envelopes and signed request nonces so stolen caches or tokens stay unreadable.",
    points: [
      "Field-level AES-256-GCM encryption for critical user data",
      "Strict cryptographic webhook and API request verification",
    ],
  },
  {
    tag: "Hardened Application Logic",
    title: "Sealing authorization and state transitions inside your code.",
    summary:
      "Every decoded loophole is locked at its architectural boundary—forcing atomic database updates and verified server-side session scope.",
    points: [
      "Session-bound tenant queries blocking cross-workspace leaks",
      "Atomic concurrency locks stopping billing and credit double-spends",
    ],
  },
  {
    tag: "Real-Time AI-Proof Defense",
    title: "Runtime security shields built to hold against stronger future AI.",
    summary:
      "Your product stays protected continuously with behavioral circuit breakers and automated CI regression tests that block new loopholes before deploy.",
    points: [
      "Real-time anomaly detection isolating automated exploit loops fast",
      "Automated CI security gates keeping the product strong on every update",
    ],
  },
] as const;

export const AAS_FAQS = [
  {
    question: "Will AAS disrupt live customers or alter production data?",
    answer:
      "No. Attacks start inside an isolated Digital-Twin Sandbox. Any live environment probes run under strictly scoped, non-destructive Rules of Engagement with instant latency circuit-breakers.",
  },
  {
    question: "How is AAS different from a regular pentest or automated scanner?",
    answer:
      "Standard tools check known CVE signatures and hand you static reports. AAS uses powerful AI models to test live business logic for 24 hours, decodes the bottlenecks, and injects strong encryption directly into your system.",
  },
  {
    question: "Do we need to provide full source code upfront?",
    answer:
      "Initial sandbox and endpoint probing can run from staging and API specs. Code access happens under mutual NDA via scoped pull requests when applying decryption fixes and futureproof security.",
  },
  {
    question: "What happens when we click 'Scope an AAS Review'?",
    answer:
      "We assess your architecture surface, critical workflows, and AI endpoints—and deliver a confidential security brief with mutual NDA and sandbox scope within one business day.",
  },
] as const;
