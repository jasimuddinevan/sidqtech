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

export interface AasInjectionMode {
  id: "attack" | "decode" | "encrypt";
  label: string;
  headline: string;
  detail: string;
  targetTag: string;
  signalNote: string;
}

export interface AasThreatVector {
  id: string;
  category: string;
  title: string;
  chain: readonly { node: string; tag: string; line: string }[];
  exposure: string;
  lock: string;
}

export interface AasStressWindow {
  id: string;
  hours: string;
  stage: string;
  headline: string;
  detail: string;
  peakLabel: string;
  findings: readonly string[];
}

export interface AasDecodedTrace {
  id: string;
  severity: "Critical" | "High";
  title: string;
  endpoint: string;
  hops: readonly { module: string; fileRef: string; flaw: string }[];
  fix: string;
}

export interface AasHardeningLayer {
  id: string;
  scopeTag: string;
  title: string;
  summary: string;
  controls: readonly string[];
  guarantee: string;
}

export const AAS_WHAT_MODES: readonly AasInjectionMode[] = [
  {
    id: "attack",
    label: "Attack",
    headline: "Autonomous AI probes your logic like a real adversary.",
    detail: "Continuously chains API endpoints, concurrency gaps, and prompts inside a safe mirror.",
    targetTag: "Adversarial Harness Active",
    signalNote: "Zero signature blindness",
  },
  {
    id: "decode",
    label: "Decode",
    headline: "Pinpoints the exact line where a multi-step breach forms.",
    detail: "Reconstructs raw signal noise into reproducible code paths without false positives.",
    targetTag: "Root-Cause Graph Mapped",
    signalNote: "Exact module isolation",
  },
  {
    id: "encrypt",
    label: "Encrypt",
    headline: "Injects futureproof cryptography & runtime locks in code.",
    detail: "Seals payloads, state transitions, and live telemetry directly inside your stack.",
    targetTag: "Cryptographic Shield Engaged",
    signalNote: "Durable under AI scale",
  },
] as const;

export const AAS_THREAT_VECTORS: readonly AasThreatVector[] = [
  {
    id: "api-chaining",
    category: "Authorization Logic",
    title: "Multi-Step API Chaining",
    chain: [
      { node: "Recon", tag: "HTTP 200", line: "Infers internal org IDs" },
      { node: "Pivot", tag: "Bypass", line: "Swaps unverified header" },
      { node: "Extract", tag: "Critical", line: "Exports tenant records" },
    ],
    exposure: "Silent cross-tenant data leak",
    lock: "Signed session tenant assertion",
  },
  {
    id: "race-conditions",
    category: "Transaction Integrity",
    title: "Concurrency Race Bursts",
    chain: [
      { node: "Timing", tag: "18ms Gap", line: "Measures ledger latency" },
      { node: "Burst", tag: "Parallel", line: "Fires synced HTTP/2 hits" },
      { node: "Drain", tag: "Double Spend", line: "Debits settle twice" },
    ],
    exposure: "Direct wallet & quota loss",
    lock: "Atomic DB locks + idempotency",
  },
  {
    id: "prompt-hijack",
    category: "AI Surface Safety",
    title: "LLM & Agent Hijacking",
    chain: [
      { node: "Inject", tag: "Poisoned Doc", line: "Hides override in input" },
      { node: "Escalate", tag: "Tool Abuse", line: "Triggers admin tool call" },
      { node: "Exfil", tag: "Egress", line: "Leaks private RAG context" },
    ],
    exposure: "App agent turned data relay",
    lock: "Isolated schema capabilities",
  },
  {
    id: "webhook-auth",
    category: "Session & Crypto",
    title: "Token & Webhook Forgery",
    chain: [
      { node: "Probe", tag: "Weak Check", line: "Tests parser fallback" },
      { node: "Replay", tag: "Forged State", line: "Re-submits old webhook" },
      { node: "Persist", tag: "Long Grant", line: "Survives password reset" },
    ],
    exposure: "Unauthorized paid access",
    lock: "Constant-time verify + nonces",
  },
  {
    id: "sdk-drift",
    category: "Infrastructure",
    title: "Preview & Origin Drift",
    chain: [
      { node: "Scan", tag: "Stale Host", line: "Finds staging preview" },
      { node: "Bypass", tag: "Origin Hit", line: "Skips edge WAF proxy" },
      { node: "Harvest", tag: "Token Leak", line: "Pulls mis-scoped keys" },
    ],
    exposure: "Perimeter completely bypassed",
    lock: "Origin cloaking + mutual TLS",
  },
] as const;

export const AAS_OFFENSIVE_PHASES = [
  {
    id: "sandbox-live",
    tag: "Sandbox & Guarded Live",
    label: "Sandbox + Scoped Live",
    title: "Isolated Digital-Twin Sandbox first + Strictly Scoped, Non-Destructive Live Probes.",
    summary:
      "Production data stays untouched inside a mirrored twin while rate-capped live probes verify real edge defenses.",
    badge: "Zero Production Mutation",
  },
  {
    id: "frontier-ai",
    tag: "AI Adversarial Engine",
    label: "Frontier AI Models",
    title: "Autonomous AI reasoning probing paths human checklists never imagine.",
    summary:
      "Models read live responses, adapt tactics dynamically, and chain multi-step workflows across every role.",
    badge: "Machine-Speed Offense",
  },
] as const;

export const AAS_STRESS_WINDOWS: readonly AasStressWindow[] = [
  {
    id: "h0-4",
    hours: "00h – 04h",
    stage: "Surface Mapping",
    headline: "Full route & role-boundary discovery",
    detail: "Uncovers shadow APIs, permissive CORS, and hidden SSR resolvers.",
    peakLabel: "Schema + Shadow",
    findings: ["Shadow endpoints", "Permissive CORS", "Verbose debug headers"],
  },
  {
    id: "h4-10",
    hours: "04h – 10h",
    stage: "Logic Chaining",
    headline: "Multi-step privilege & prompt chaining",
    detail: "Tests invite flows, tenant hops, and indirect agent tool abuse.",
    peakLabel: "Multi-Step Flows",
    findings: ["Cross-tenant IDOR", "Agent tool drift", "State bypasses"],
  },
  {
    id: "h10-18",
    hours: "10h – 18h",
    stage: "Concurrency Storms",
    headline: "Millisecond race bursts & cache stress",
    detail: "Targets billing ledgers, limiter reset edges, and cache key collisions.",
    peakLabel: "< 5ms Race Sync",
    findings: ["Credit double-spend", "Limiter edge drift", "Cache poisoning"],
  },
  {
    id: "h18-24",
    hours: "18h – 24h",
    stage: "Token Endurance",
    headline: "Session decay & fail-closed verification",
    detail: "Confirms expired JWT revocation, replay blocks, and safe error fallbacks.",
    peakLabel: "Fail-Closed Check",
    findings: ["Stale session tokens", "Webhook replays", "Fail-open catches"],
  },
] as const;

export const AAS_DECODED_TRACES: readonly AasDecodedTrace[] = [
  {
    id: "trace-tenant",
    severity: "Critical",
    title: "Cross-Workspace Export Bypass",
    endpoint: "POST /api/v2/reports/export",
    hops: [
      { module: "Edge Gateway", fileRef: "auth.ts:44", flaw: "JWT valid; passes rate limiter" },
      { module: "Handler Logic", fileRef: "export.ts:118", flaw: "Trusts x-workspace-id header" },
      { module: "Database Query", fileRef: "reports.sql:29", flaw: "Missing tenant session join" },
    ],
    fix: "Derive workspace strictly from signed session + Postgres RLS policy.",
  },
  {
    id: "trace-race",
    severity: "High",
    title: "Parallel HTTP/2 Credit Double-Spend",
    endpoint: "POST /api/billing/redeem",
    hops: [
      { module: "Concurrent Ingress", fileRef: "billing.ts:62", flaw: "Parallel hits in 2.4ms slot" },
      { module: "Balance Check", fileRef: "credits.ts:89", flaw: "Non-locking SELECT read" },
      { module: "Ledger Commit", fileRef: "ledger.ts:141", flaw: "Allows concurrent negative balance" },
    ],
    fix: "Atomic `UPDATE ... WHERE balance >= cost` + unique idempotency key.",
  },
  {
    id: "trace-prompt",
    severity: "High",
    title: "LLM Assistant Tool Escalation",
    endpoint: "POST /api/assistant/respond",
    hops: [
      { module: "Retrieved Context", fileRef: "tickets.ts:51", flaw: "Hidden override in user note" },
      { module: "Prompt Merge", fileRef: "agent.ts:74", flaw: "No trust boundary isolation" },
      { module: "Tool Runner", fileRef: "tools.ts:19", flaw: "Executes with admin service key" },
    ],
    fix: "Sandboxed tool scopes + strict typed schema validation per user.",
  },
] as const;

export const AAS_HARDENING_LAYERS: readonly AasHardeningLayer[] = [
  {
    id: "crypto",
    scopeTag: "Cryptography",
    title: "Futureproof Field & Payload Encryption",
    summary: "Sensitive records and service calls wrapped in rotated cryptographic envelopes.",
    controls: [
      "AES-256-GCM field & secret encryption",
      "Signed webhook & API timestamp nonces",
      "Mutual TLS edge-to-origin pinning",
    ],
    guarantee: "Raw leaks yield zero plaintext",
  },
  {
    id: "atomic",
    scopeTag: "Logic Enforcement",
    title: "Deterministic Logic & State Locks",
    summary: "Business rules locked atomically right inside your application queries.",
    controls: [
      "Session-bound tenant query isolation",
      "Atomic concurrency & ledger locks",
      "Least-privilege AI tool schemas",
    ],
    guarantee: "Chained exploits fail on hop one",
  },
  {
    id: "runtime",
    scopeTag: "Runtime Containment",
    title: "Real-Time Behavioral Circuit Breakers",
    summary: "Telemetry spots sequential AI probing and freezes sessions in milliseconds.",
    controls: [
      "Sequence anomaly scoring engine",
      "Instant fail-closed token quarantine",
      "Zero-secret structured security logs",
    ],
    guarantee: "Automated loops halted mid-flight",
  },
  {
    id: "regression",
    scopeTag: "Pipeline Assurance",
    title: "CI/CD Adversarial Regression Gates",
    summary: "Every discovered exploit turns into an automated pre-deploy check.",
    controls: [
      "Automated CI replay test suite",
      "Pre-merge schema-drift guardrails",
      "Post-hardening verification replay",
    ],
    guarantee: "Fixed loopholes stay closed",
  },
] as const;

export const AAS_STACK_COVERAGE = [
  {
    sector: "B2B SaaS & APIs",
    scope: "Tenant isolation & GraphQL/REST hardening",
    stack: "Next.js · Node · Go · Python · Postgres",
  },
  {
    sector: "FinTech & Billing",
    scope: "Checkout concurrency locks & signed webhooks",
    stack: "Stripe · Adyen · Ledger DBs",
  },
  {
    sector: "AI Agents & RAG",
    scope: "Prompt boundaries & tool privilege caps",
    stack: "LLM APIs · Vector Stores · Tool Runners",
  },
  {
    sector: "Web & Cloud Infra",
    scope: "Origin cloaking, WAF pinning & secret hygiene",
    stack: "Vercel · Cloudflare · AWS · Private Cloud",
  },
] as const;

export const AAS_FAQS = [
  {
    question: "Will AAS disrupt live customers or touch production data?",
    answer:
      "No. Testing starts in an isolated Digital-Twin Sandbox. Any live probes run under non-destructive, rate-capped Rules of Engagement with instant circuit-breakers.",
  },
  {
    question: "How does this differ from an annual pentest or vulnerability scanner?",
    answer:
      "Pentests and scanners hand you static reports on known signatures. AAS runs continuous AI probing against your business logic—and seals the code directly.",
  },
  {
    question: "Is full source code access required upfront?",
    answer:
      "No. Initial probing runs from staging plus OpenAPI specs. Scoped private-repo PRs happen only when injecting code-level encryption and locks.",
  },
  {
    question: "What happens after submitting 'Scope an AAS Review'?",
    answer:
      "Within one business day you receive a threat-surface brief, mutual NDA, and proposed sandbox scope before any engagement begins.",
  },
] as const;
