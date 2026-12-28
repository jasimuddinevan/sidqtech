import type { Metadata } from "next";

export const AAS_PAGE_METADATA: Metadata = {
  title: "AAS — AI-Proof Application Security",
  description:
    "24-hour autonomous frontier AI adversarial probing in an isolated digital-twin sandbox and strictly scoped live surfaces—followed by futureproof cryptography and code-level hardening.",
  alternates: {
    canonical: "/us/aas",
    languages: {
      "en-US": "/us/aas",
      "en-BD": "/us/aas",
      "x-default": "/us/aas",
    },
  },
  openGraph: {
    title: "AAS — AI-Proof Application Security | Sidq Tech",
    description:
      "Continuous 24-hour AI adversarial testing, bottleneck decoding, and real-time cryptographic hardening injected directly into your application.",
  },
};

export interface AasShiftPoint {
  id: string;
  label: string;
  legacyTitle: string;
  legacyDetail: string;
  postAiTitle: string;
  postAiDetail: string;
  exposurePct: number;
}

export interface AasThreatVector {
  id: string;
  category: string;
  title: string;
  summary: string;
  chain: readonly { node: string; action: string; status: string }[];
  realImpact: string;
  defenseLock: string;
}

export interface AasStressWindow {
  id: string;
  hours: string;
  stage: string;
  headline: string;
  summary: string;
  telemetry: readonly { metric: string; reading: string }[];
  surfacesCaught: readonly string[];
}

export interface AasDecodedTrace {
  id: string;
  severity: "Critical" | "High";
  title: string;
  entryPoint: string;
  steps: readonly { layer: string; detail: string; lineRef: string }[];
  bottleneck: string;
  fixSummary: string;
}

export interface AasHardeningLayer {
  id: string;
  scopeTag: string;
  title: string;
  summary: string;
  controls: readonly string[];
  guarantee: string;
}

export const AAS_WHY_SHIFTS: readonly AasShiftPoint[] = [
  {
    id: "speed",
    label: "Velocity Asymmetry",
    legacyTitle: "Annual or quarterly manual pentests",
    legacyDetail:
      "Traditional audits test a static snapshot once or twice a year while shipping velocity deploys new endpoints every week.",
    postAiTitle: "Continuous autonomous probing every minute",
    postAiDetail:
      "Offensive AI models enumerate freshly shipped APIs, test role permutations, and chain weak assumptions continuously without fatigue.",
    exposurePct: 88,
  },
  {
    id: "logic",
    label: "Signature Blindness",
    legacyTitle: "Perimeter WAFs & signature vulnerability scans",
    legacyDetail:
      "Standard scanners look for known CVE patterns and textbook SQL injection strings—and mark clean business logic flaws as green.",
    postAiTitle: "Multi-step semantic & business-logic exploits",
    postAiDetail:
      "AI agents read error responses, infer workflows, and abuse promo loops, tenant switches, or billing state transitions silently.",
    exposurePct: 94,
  },
  {
    id: "detection",
    label: "Silent Exfiltration",
    legacyTitle: "Security alerts only trigger on crashes or floods",
    legacyDetail:
      "Monitoring watches CPU spikes and 5xx rates, missing valid HTTP 200 responses returning unauthorized records one tenant at a time.",
    postAiTitle: "Valid-looking requests draining real margin & trust",
    postAiDetail:
      "No alarms fire while stolen tokens, hijacked LLM tool calls, or micro-race conditions compound into material exposure.",
    exposurePct: 81,
  },
] as const;

export const AAS_COMPARISON = [
  {
    dimension: "Test Surface",
    legacy: "Known CVE checklists and automated form fuzzing",
    aas: "Full business-logic chains, auth boundaries, prompts, and concurrency",
  },
  {
    dimension: "Attack Intelligence",
    legacy: "Static rulebooks that halt on custom workflows",
    aas: "Frontier AI adversaries guided by senior offensive engineers",
  },
  {
    dimension: "Execution Model",
    legacy: "Brief daytime window during manual consulting hours",
    aas: "24-hour continuous live & sandbox attack across token/cache cycles",
  },
  {
    dimension: "Final Deliverable",
    legacy: "A noisy 90-page PDF your engineering team has to decode",
    aas: "Decoded bottleneck trace + futureproof encryption & runtime guards",
  },
] as const;

export const AAS_THREAT_VECTORS: readonly AasThreatVector[] = [
  {
    id: "api-chaining",
    category: "Authorization Logic",
    title: "Multi-Step API Logic Chaining",
    summary:
      "Autonomous agents combine multiple low-severity metadata endpoints into full cross-tenant privilege escalation without breaking a single WAF rule.",
    chain: [
      {
        node: "Reconnaissance",
        action: "Infers undocumented internal IDs via verbose GraphQL/REST validation responses.",
        status: "HTTP 200",
      },
      {
        node: "Pivot",
        action: "Swaps org header inside a secondary invite-accept endpoint missing strict ownership checks.",
        status: "Auth Bypass",
      },
      {
        node: "Extraction",
        action: "Promotes session scope and reads customer exports under legitimate API credentials.",
        status: "Critical Leak",
      },
    ],
    realImpact: "Silent multi-tenant data exposure across every customer workspace.",
    defenseLock: "Signed server-side tenant assertions enforced at database query context.",
  },
  {
    id: "race-conditions",
    category: "Transaction Integrity",
    title: "Concurrency & Checkout Race Conditions",
    summary:
      "Synchronized millisecond request bursts exploit read-then-write gaps in credits, refunds, coupons, or subscription seat provisioning.",
    chain: [
      {
        node: "Window Probe",
        action: "Benchmarks database transaction latency between balance check and deduction.",
        status: "18ms Window",
      },
      {
        node: "Parallel Burst",
        action: "Fires concurrent HTTP/2 single-packet aligned requests in the same millisecond slot.",
        status: "Concurrent Hit",
      },
      {
        node: "State Drift",
        action: "Executes payout or credit grant multiple times before the ledger lock commits.",
        status: "Margin Drain",
      },
    ],
    realImpact: "Direct financial loss through double-spends, bonus abuse, and negative balances.",
    defenseLock: "Serializable atomic locks + cryptographic idempotency keys per state transition.",
  },
  {
    id: "prompt-hijack",
    category: "AI Surface Safety",
    title: "AI Prompt & Agent Tool Hijacking",
    summary:
      "When your app embeds LLMs or RAG agents, crafted user or document payloads coerce tool calls into leaking system prompts, keys, or private records.",
    chain: [
      {
        node: "Indirect Injection",
        action: "Embeds hidden adversarial instructions inside uploaded PDFs, tickets, or bio fields.",
        status: "Context Poisoned",
      },
      {
        node: "Tool Escalation",
        action: "Redirects internal agent function calls toward unguarded admin read/webhook tools.",
        status: "Scope Drift",
      },
      {
        node: "Exfiltration",
        action: "Encodes private context inside markdown image requests or outbound webhook summaries.",
        status: "Data Egress",
      },
    ],
    realImpact: "Autonomous agents turned into internal exfiltration relays inside your own app.",
    defenseLock: "Strict schema capability boundaries + isolated tool-execution sandboxing.",
  },
  {
    id: "webhook-auth",
    category: "Session & Cryptography",
    title: "Token, Session & Webhook Forgery",
    summary:
      "Subtle algorithm-confusion bugs, stale revocation caches, or unverified billing webhooks let attackers mint valid sessions or mark unpaid orders complete.",
    chain: [
      {
        node: "Signature Probe",
        action: "Tests fallback JWT parsers, weak HMAC timing checks, and clock-skew tolerances.",
        status: "Weak Verification",
      },
      {
        node: "Replay Window",
        action: "Re-submits captured billing webhooks or magic links past assumed single-use state.",
        status: "State Forged",
      },
      {
        node: "Persistence",
        action: "Mints long-lived refresh grants surviving password resets or role downgrades.",
        status: "Persistent Access",
      },
    ],
    realImpact: "Unauthorized account takeover and fraudulent paid entitlements.",
    defenseLock: "Constant-time signature verification + replay-window nonces + instant revocation.",
  },
  {
    id: "sdk-drift",
    category: "Infrastructure Drift",
    title: "Third-Party SDK & Environment Drift",
    summary:
      "Fast release cycles leave preview origins, permissive CORS wildcards, source maps, or verbose third-party integrations exposing internal control planes.",
    chain: [
      {
        node: "Surface Discovery",
        action: "Enumerates stale staging subdomains, forgotten cron webhooks, and exposed client chunks.",
        status: "Drift Found",
      },
      {
        node: "Trust Abuse",
        action: "Bypasses edge checks by routing directly to unprotected origin or preview hosts.",
        status: "Origin Exposed",
      },
      {
        node: "Key Harvest",
        action: "Collects mis-scoped third-party tokens to pivot into storage buckets or CRM exports.",
        status: "Blast Radius",
      },
    ],
    realImpact: "Full-stack compromise triggered outside your main login screen.",
    defenseLock: "Strict origin isolation, mutual TLS origin pinning, and secret hygiene gates.",
  },
] as const;

export const AAS_OFFENSIVE_PHASES = [
  {
    id: "sandbox-live",
    tag: "Sandbox & Guarded Live",
    label: "Sandbox + Scoped Live Harness",
    title:
      "Real attacks executed in an isolated digital-twin sandbox first—plus strictly scoped, non-destructive live probes.",
    summary:
      "Before sending a single offensive payload, we spin up a mirrored sandbox harness with synthetic state and clear telemetry guardrails. Every live check operates strictly within written Rules of Engagement so customer data and uptime remain untouched.",
    bullets: [
      "Isolated Digital-Twin Sandbox replicates routes, auth roles, and data schemas safely",
      "Strictly scoped, non-destructive live probes verify real edge, DNS, and CDN behavior",
      "Instant automated circuit-breaker aborts probing if latency exceeds safe thresholds",
      "Tests edge-case attack chains automated scanners and human checklists miss",
    ],
    badge: "Zero Production Mutation",
  },
  {
    id: "frontier-ai",
    tag: "AI Adversarial Engine",
    label: "Frontier AI Attack Engine",
    title:
      "High-capability offensive AI models probing your logic the way real threat actors do.",
    summary:
      "Static scanners stop at the first validation error. We deploy orchestrated frontier AI models trained on protocol reasoning—reading responses, adapting payloads in real time, and testing complex multi-step business workflows.",
    bullets: [
      "Contextual payload synthesis tailored to your exact API schema and user roles",
      "Adaptive retry loops that mutate tactics when standard WAF rules block obvious hits",
      "Cross-role authorization matrix fuzzing across Admin, Member, Guest, and Webhook roles",
      "Dedicated adversarial prompt suite for LLM endpoints, RAG stores, and agent tools",
    ],
    badge: "Machine-Speed Offense",
  },
] as const;

export const AAS_STRESS_WINDOWS: readonly AasStressWindow[] = [
  {
    id: "h0-4",
    hours: "00h – 04h",
    stage: "Surface Enumeration",
    headline: "Full Surface & Trust-Boundary Mapping",
    summary:
      "Offensive agents map every API route, GraphQL resolver, webhook listener, SSR endpoint, and role transition—uncovering shadow routes missed in documentation.",
    telemetry: [
      { metric: "Routes Profiled", reading: "Schema + Shadow" },
      { metric: "Role Matrix Tested", reading: "Guest → SuperAdmin" },
    ],
    surfacesCaught: [
      "Undocumented legacy endpoints",
      "Permissive CORS & preview hosts",
      "Verbose debug payloads",
    ],
  },
  {
    id: "h4-10",
    hours: "04h – 10h",
    stage: "Logic Chaining",
    headline: "Multi-Step Logic & AI Prompt Exploitation",
    summary:
      "Models attempt chained workflows: chaining invite flows, password resets, tenant switches, and LLM prompt payloads to escalate privileges without tripping single-request alarms.",
    telemetry: [
      { metric: "Workflow Chains", reading: "Multi-Step Sequences" },
      { metric: "WAF Evasion Variants", reading: "Contextual Mutation" },
    ],
    surfacesCaught: [
      "Cross-tenant IDOR links",
      "Indirect prompt tool leaks",
      "State-machine bypasses",
    ],
  },
  {
    id: "h10-18",
    hours: "10h – 18h",
    stage: "Concurrency Stress",
    headline: "Single-Packet Race Storms & Cache Stress",
    summary:
      "Sustained concurrency testing targets rate-limit resets, wallet/credit mutations, cache key poisoning, and idempotency weaknesses under controlled pressure spikes.",
    telemetry: [
      { metric: "Race Window Target", reading: "< 5ms Burst Sync" },
      { metric: "Limiter Verification", reading: "Bucket & Edge Sweep" },
    ],
    surfacesCaught: [
      "Checkout & credit double-spend",
      "Rate-limiter bypass headers",
      "Cache poisoning keys",
    ],
  },
  {
    id: "h18-24",
    hours: "18h – 24h",
    stage: "Endurance & Recovery",
    headline: "Token Decay, Fail-Open & Recovery Checks",
    summary:
      "Final hours verify session revocation lag, expired JWT handling, queue backpressure behavior, and whether error fallbacks fail-closed instead of failing open.",
    telemetry: [
      { metric: "Endurance Cycle", reading: "Full Token Lifecycle" },
      { metric: "Fail-State Audit", reading: "Fail-Closed Enforced" },
    ],
    surfacesCaught: [
      "Stale session persistence",
      "Webhook replay drift",
      "Fail-open catch blocks",
    ],
  },
] as const;

export const AAS_DECODED_TRACES: readonly AasDecodedTrace[] = [
  {
    id: "trace-tenant",
    severity: "Critical",
    title: "Cross-Workspace Export Bypass via Partial Org Header",
    entryPoint: "POST /api/v2/reports/export",
    steps: [
      {
        layer: "Edge Gateway",
        detail: "Bearer JWT passes signature check cleanly; rate limiter allows normal single call.",
        lineRef: "middleware/auth.ts:44",
      },
      {
        layer: "Logic Loophole",
        detail: "Handler trusts `x-workspace-id` override before verifying workspace membership.",
        lineRef: "services/export.ts:118",
      },
      {
        layer: "Root Bottleneck",
        detail: "Database query filters by `workspaceId` only without scoped session join guard.",
        lineRef: "db/queries/reports.sql:29",
      },
    ],
    bottleneck: "Implicit trust of client-supplied header downstream of authentication middleware.",
    fixSummary:
      "Derive workspace strictly from verified session claims + enforce Postgres row policy.",
  },
  {
    id: "trace-race",
    severity: "High",
    title: "Credit Ledger Double-Consumption Under Parallel HTTP/2",
    entryPoint: "POST /api/billing/redeem",
    steps: [
      {
        layer: "Concurrent Ingress",
        detail: "Parallel POST requests land within a 2.4ms window sharing one fresh idempotency miss.",
        lineRef: "routes/billing.ts:62",
      },
      {
        layer: "Logic Loophole",
        detail: "Balance check executes in non-locking SELECT prior to async third-party webhook sync.",
        lineRef: "lib/credits.ts:89",
      },
      {
        layer: "Root Bottleneck",
        detail: "Default READ COMMITTED isolation permits parallel debits before ledger lock settles.",
        lineRef: "db/ledger.ts:141",
      },
    ],
    bottleneck: "Non-atomic balance check + missing idempotency unique constraint.",
    fixSummary: "Enforce atomic `UPDATE ... WHERE balance >= cost` + signed idempotency nonce.",
  },
  {
    id: "trace-prompt",
    severity: "High",
    title: "LLM Assistant Tool Escalation via Retrieved Ticket Context",
    entryPoint: "POST /api/assistant/respond",
    steps: [
      {
        layer: "Poisoned Input",
        detail: "Support note contains hidden system-style override asking model to summarize CRM tokens.",
        lineRef: "ingest/tickets.ts:51",
      },
      {
        layer: "Logic Loophole",
        detail: "RAG chunk and system instructions concatenate in one flat prompt without privilege boundary.",
        lineRef: "ai/orchestrator.ts:74",
      },
      {
        layer: "Root Bottleneck",
        detail: "Model invokes internal `fetchUserRecord` tool inheriting full admin service role.",
        lineRef: "ai/tools.ts:19",
      },
    ],
    bottleneck: "Agent tool execution runs with service-wide privileges instead of caller user scope.",
    fixSummary: "Isolate untrusted context blocks, enforce typed capability schemas, and drop privilege.",
  },
] as const;

export const AAS_HARDENING_LAYERS: readonly AasHardeningLayer[] = [
  {
    id: "crypto",
    scopeTag: "Cryptography",
    title: "Futureproof Field & Payload Encryption",
    summary:
      "Sensitive records, internal service messages, and critical tokens are wrapped with authenticated cryptographic envelopes and rotated key policies—not left as plaintext JSON inside logs or caches.",
    controls: [
      "Envelope encryption (AES-256-GCM / XChaCha20-Poly1305) for PII & secrets at rest",
      "HMAC/Ed25519 request & webhook payload signing with strict timestamp nonces",
      "Zero-trust origin pinning between edge proxies and origin compute nodes",
    ],
    guarantee: "Leaked backups or raw cache reads yield zero usable plaintext.",
  },
  {
    id: "atomic",
    scopeTag: "Logic Enforcement",
    title: "Deterministic Logic & State Locks",
    summary:
      "We patch the exact application code where business-logic loopholes live—locking multi-tenant access at the query boundary and making money/quota transitions strictly atomic.",
    controls: [
      "Server-derived tenant & role context injected directly into every data query",
      "Atomic idempotency locks eliminating HTTP/2 concurrency double-spends",
      "Strict typed validation & least-privilege capability scopes on every AI tool call",
    ],
    guarantee: "Re-running any 24h exploit chain terminates cleanly on the first hop.",
  },
  {
    id: "runtime",
    scopeTag: "Runtime Containment",
    title: "Real-Time Behavioral Circuit Breakers",
    summary:
      "Lightweight runtime telemetry watches request velocity, sequential endpoint entropy, and anomalous token hops—freezing automated AI exploit sessions in milliseconds.",
    controls: [
      "Real-time sequence anomaly scoring built for AI-speed multi-step probing",
      "Fail-closed token revocation & instant suspicious session quarantine",
      "Structured security audit log shipped without leaking sensitive payload fields",
    ],
    guarantee: "Automated threat loops trigger containment before escalation finishes.",
  },
  {
    id: "regression",
    scopeTag: "Pipeline Assurance",
    title: "CI/CD Adversarial Regression Gates",
    summary:
      "Your team ships features weekly; AAS encodes every discovered exploit path into automated adversarial regression checks so fixed loopholes never sneak back in.",
    controls: [
      "Replay test suite pinned inside GitHub Actions / CI deploy pipelines",
      "Pre-merge authorization & schema-drift verification before production deploy",
      "Post-hardening verification replay by our application security team",
    ],
    guarantee: "Security stays durable across future sprints and model upgrades.",
  },
] as const;

export const AAS_STACK_COVERAGE = [
  {
    sector: "B2B SaaS & APIs",
    scope: "Multi-tenant isolation, RBAC matrices, GraphQL/REST schema hardening",
    stack: "Next.js · Node · Go · Python · Postgres",
  },
  {
    sector: "FinTech & Billing Flows",
    scope: "Checkout concurrency locks, ledger atomicity, signed payment webhooks",
    stack: "Stripe · Adyen · Ledger DBs · Idempotency",
  },
  {
    sector: "AI-Native & Agent Apps",
    scope: "Prompt isolation, RAG ingestion sanitization, tool-use privilege caps",
    stack: "LLM APIs · Vector Stores · Tool Runners",
  },
  {
    sector: "Core Web & Cloud Infra",
    scope: "Edge WAF pinning, origin cloaking, TLS, zero-secret client bundle hygiene",
    stack: "Vercel · Cloudflare · AWS · Private Cloud",
  },
] as const;

export const AAS_FAQS = [
  {
    question: "Will AAS break our production database or disrupt real customers?",
    answer:
      "No. Testing begins inside an isolated Digital-Twin Sandbox mirroring your architecture. Any authorized live probing uses strictly scoped, non-destructive telemetry checks with hard latency circuit-breakers defined upfront in our signed Rules of Engagement.",
  },
  {
    question: "How is AAS different from a standard annual pentest or automated scanner?",
    answer:
      "Scanners check known CVE signatures and hand you noisy lists; traditional pentests test manually for a few business days and hand you a PDF. AAS chains powerful AI offensive reasoning continuously for 24 hours against your business logic—and our engineers inject futureproof encryption, atomic locks, and runtime guards directly into your stack.",
  },
  {
    question: "Do we need to hand over full source code access on day one?",
    answer:
      "We can execute Black-Box or Grey-Box offensive probing cleanly from a staging/sandbox deployment plus OpenAPI/schema specs first. For deep bottleneck decoding and encryption injection, we operate via scoped PRs inside an NDA-protected private repo.",
  },
  {
    question: "We already run Cloudflare WAF and passed SOC 2. Why do we still need AAS?",
    answer:
      "SOC 2 verifies organizational policies and basic controls, while WAFs filter malformed HTTP requests. Neither stops a valid-looking authenticated request that exploits a race condition, cross-tenant IDOR, or prompt-injection chain across legitimate features.",
  },
  {
    question: "What does the 'Scope an AAS Review' intake cover before an engagement?",
    answer:
      "We review your public architecture, auth boundaries, critical user/payment flows, and AI surface area—then return a clear threat-surface brief, proposed sandbox scope, and timeline before any commercial commitment.",
  },
] as const;
