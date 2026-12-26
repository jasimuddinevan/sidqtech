import type { RegionCode } from "@/lib/geo";

export const SITE = {
  name: "VEXORA",
  tagline: "Performance Growth & AI Web Studio",
  domain: "https://vexora.studio",
  email: "hello@vexora.studio",
  copyrightYear: 2026,
  description:
    "Revenue-engineered Meta Ads systems and AI-powered conversion websites for ambitious brands scaling in the US and globally.",
  bookingUrl: "#book-audit",
  social: {
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    x: "https://x.com",
  },
} as const;

export interface RegionProfile {
  code: RegionCode;
  label: string;
  shortLabel: string;
  flag: string;
  locale: string;
  htmlLang: string;
  currencyCode: string;
  currencySymbol: string;
  note: string;
  contactLabel: string;
}

/**
 * Region configuration.
 * Currently BD intentionally routes to the same master US design & copy
 * so a dedicated BD experience can be enabled here without refactoring routes.
 */
export const REGION_PROFILES: Record<RegionCode, RegionProfile> = {
  us: {
    code: "us",
    label: "United States",
    shortLabel: "US",
    flag: "US",
    locale: "en-US",
    htmlLang: "en-US",
    currencyCode: "USD",
    currencySymbol: "$",
    note: "North America & Global Flagship",
    contactLabel: "Book Strategy Call",
  },
  bd: {
    code: "bd",
    label: "Bangladesh",
    shortLabel: "BD",
    flag: "BD",
    locale: "en-BD",
    htmlLang: "en",
    currencyCode: "USD",
    currencySymbol: "$",
    note: "Global Master Experience (BD Routing Active)",
    contactLabel: "Book Strategy Call",
  },
};

export interface CaseStudy {
  id: string;
  client: string;
  industry: string;
  headline: string;
  summary: string;
  metricValue: string;
  metricLabel: string;
  secondaryMetrics: { label: string; value: string }[];
  duration: string;
  videoUrl: string | null; // Plug in a YouTube embed / Vimeo / MP4 URL here
  videoLabel: string;
  accentFrom: string;
  accentTo: string;
  challenge: string;
  solution: string;
  outcome: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "solis-skincare",
    client: "Solis Botanicals",
    industry: "DTC Skincare · US",
    headline: "Scaled from $42k to $218k/mo in Meta spend while lifting blended ROAS from 2.4x to 4.6x.",
    summary:
      "Replaced fragmented interest testing with a creative-led Advantage+ & CAPI server-side attribution engine paired with a sub-second offer landing page.",
    metricValue: "4.6x",
    metricLabel: "Blended ROAS",
    secondaryMetrics: [
      { label: "Monthly Spend", value: "$218K" },
      { label: "CPA Reduction", value: "-38%" },
      { label: "New Customers", value: "9,420" },
    ],
    duration: "03:42",
    videoUrl: null,
    videoLabel: "Watch Strategy Breakdown",
    accentFrom: "#6366f1",
    accentTo: "#22d3ee",
    challenge:
      "Creative fatigue hit every 10 days, iOS tracking loss distorted Meta's optimization signals, and cold traffic bounced from a bloated product page.",
    solution:
      "Deployed weekly UGC + motion-graphic hook sprints, server-side Conversions API with event deduplication, and dedicated advertorial-to-checkout funnels.",
    outcome:
      "5.1x monthly spend expansion inside 90 days with net contribution margin expanding by 14.2 percentage points.",
  },
  {
    id: "nordic-gear",
    client: "Kairo Performance",
    industry: "Athleisure & Apparel · US",
    headline: "Dropped customer acquisition cost by 41% and unlocked $1.34M in Q4 incremental revenue.",
    summary:
      "Rebuilt account consolidation, introduced dynamic offer sequencing, and paired high-contrast studio reels with founder-led storytelling.",
    metricValue: "-41%",
    metricLabel: "Acquisition Cost",
    secondaryMetrics: [
      { label: "Q4 Revenue", value: "$1.34M" },
      { label: "Hook Rate", value: "44.8%" },
      { label: "AOV Lift", value: "+27%" },
    ],
    duration: "02:58",
    videoUrl: null,
    videoLabel: "Watch Q4 Breakdown",
    accentFrom: "#8b5cf6",
    accentTo: "#ec4899",
    challenge:
      "Overlapping ad sets competed against each other in the auction, inflating CPMs by 33% heading into peak Q4 demand.",
    solution:
      "Consolidated into a clean 2-campaign scaling structure backed by automated creative win-rate scoring and bundle-first landing experiences.",
    outcome:
      "Record Black Friday revenue with 41% lower CPA and predictable daily scaling velocity through January.",
  },
  {
    id: "veloce-saas",
    client: "LedgerFlow AI",
    industry: "B2B SaaS · High-Ticket",
    headline: "Generated 312 qualified SQL demos in 75 days at $68 cost per booked call.",
    summary:
      "Swapped generic lead forms for value-first interactive Meta funnels qualified through CRM offline conversion feedback loops.",
    metricValue: "312",
    metricLabel: "Qualified Demos",
    secondaryMetrics: [
      { label: "Cost / SQL", value: "$68" },
      { label: "Show-Up Rate", value: "79%" },
      { label: "Pipeline Added", value: "$890K" },
    ],
    duration: "04:15",
    videoUrl: null,
    videoLabel: "Watch Funnel Walkthrough",
    accentFrom: "#10b981",
    accentTo: "#22d3ee",
    challenge:
      "Lead quality was too noisy from instant forms, leaving the sales team chasing unqualified prospects with under 30% show rates.",
    solution:
      "Built friction-calibrated qualification flows pushing CRM stage changes back to Meta via Offline CAPI so the algorithm hunted real buyers.",
    outcome:
      "Pipeline value grew 3.8x quarter-over-quarter while sales call show-up rates surged to 79%.",
  },
];

export const CLIENT_REVIEWS = [
  {
    quote:
      "We worked with three agencies before VEXORA. They were the first team to diagnose our attribution leak in week one, overhaul our creative angles, and double profitable spend without guessing.",
    author: "Daniel Mercer",
    role: "Founder & CEO, Solis Botanicals",
    result: "4.6x Blended ROAS",
    avatarInitials: "DM",
  },
  {
    quote:
      "Their creative velocity is unreal. Every Monday we have fresh, data-backed ad concepts tested cleanly. Our CPA fell 41% heading into the most competitive quarter of the year.",
    author: "Hannah Lindqvist",
    role: "VP of Growth, Kairo Performance",
    result: "$1.34M Q4 Revenue",
    avatarInitials: "HL",
  },
  {
    quote:
      "Most paid social agencies stop at clicks. VEXORA wired our CRM directly back into Meta so campaigns optimize for closed pipeline—not cheap vanity leads.",
    author: "Arjun Patel",
    role: "Co-Founder, LedgerFlow AI",
    result: "312 SQLs in 75 Days",
    avatarInitials: "AP",
  },
] as const;

export const HOME_STATS = [
  { value: 18.4, prefix: "$", suffix: "M+", decimals: 1, label: "Meta Ad Spend Managed" },
  { value: 4.2, prefix: "", suffix: "x", decimals: 1, label: "Average Blended ROAS" },
  { value: 64, prefix: "", suffix: "+", decimals: 0, label: "Brands Scaled Globally" },
  { value: 94, prefix: "", suffix: "%", decimals: 0, label: "Client Retention Rate" },
] as const;

export const META_PILLARS = [
  {
    id: "creative",
    number: "01",
    label: "Creative Testing Engine",
    title: "Algorithmic Creative Velocity That Beats Ad Fatigue",
    description:
      "On modern Meta, creative IS targeting. We run disciplined weekly sprints across UGC, kinetic motion graphics, founder angles, and static proof cards—isolating winning hooks before scaling budget.",
    metrics: [
      { label: "Concepts / Month", value: "24–40" },
      { label: "Avg. Thumbstop Rate", value: "42%+" },
      { label: "Refresh Cadence", value: "Every 7d" },
    ],
    bullets: [
      "Hook-rate, hold-rate & CTR frame-by-frame diagnostics",
      "Modular script frameworks tuned to awareness stages",
      "Dedicated creative briefing for editors & UGC creators",
    ],
  },
  {
    id: "attribution",
    number: "02",
    label: "CAPI & Signal Architecture",
    title: "Server-Side Precision That Feeds Meta Real Revenue Data",
    description:
      "Bad pixel data forces Meta to optimize blindly. We deploy clean server-side Conversions API, event deduplication, and CRM offline feedback so every dollar trains your pixel on profitable buyers.",
    metrics: [
      { label: "Event Match Quality", value: "9.1 / 10" },
      { label: "Signal Recovery", value: "+34%" },
      { label: "Deduplication Rate", value: "99.8%" },
    ],
    bullets: [
      "Custom GTM Server-Side & Meta CAPI deployment",
      "Offline conversion sync for B2B SQLs & high-ticket closes",
      "MER, contribution margin & cohort payback dashboards",
    ],
  },
  {
    id: "funnels",
    number: "03",
    label: "Conversion Landing Pages",
    title: "High-Speed Funnels Engineered to Match Every Ad Click",
    description:
      "Sending expensive paid clicks to a slow, generic homepage destroys ROAS. We align ad messaging, offer framing, and interactive landing experiences to multiply conversion rate and AOV.",
    metrics: [
      { label: "Target LCP Speed", value: "< 1.1s" },
      { label: "Avg. CVR Lift", value: "+48%" },
      { label: "Mobile-First UX", value: "100%" },
    ],
    bullets: [
      "Message-matched advertorials, quizzes & product landers",
      "Offer sequencing with bundles, upsells & risk reversals",
      "Continuous heatmap & split-test conversion iterations",
    ],
  },
  {
    id: "scaling",
    number: "04",
    label: "Controlled Scaling Protocol",
    title: "Aggressive Spend Growth Without Crashing Unit Economics",
    description:
      "We scale using strict contribution-margin guardrails—not vanity in-platform ROAS screenshots. When winners emerge, budgets ramp methodically across consolidated CBO & Advantage+ campaigns.",
    metrics: [
      { label: "Daily Guardrails", value: "Automated" },
      { label: "Avg. Scale Window", value: "45–90d" },
      { label: "Margin Protection", value: "Always-On" },
    ],
    bullets: [
      "Consolidated auction architecture minimizing self-overlap",
      "Automated anomaly rules & real-time pacing alerts",
      "Weekly executive Loom debriefs & 30-day revenue forecasts",
    ],
  },
] as const;

export const ROADMAP_PHASES = [
  {
    phase: "Days 1–14",
    title: "Forensic Audit & Signal Fix",
    description:
      "Full historical ad account teardown, competitor angle mapping, unit-economics modeling, and server-side CAPI / attribution overhaul.",
    deliverables: ["90-day profit roadmap", "CAPI 9.0+ tracking setup", "Offer & funnel gap audit"],
  },
  {
    phase: "Days 15–30",
    title: "Creative Sprint & Funnel Launch",
    description:
      "Production of high-converting launch angles, message-matched landing page alignment, and structured sandbox testing to identify core winners.",
    deliverables: ["12–16 launch creative variants", "Structured test matrix", "Live MER reporting board"],
  },
  {
    phase: "Days 31–60",
    title: "Signal Lock & Controlled Scaling",
    description:
      "Winning ads graduate into consolidated scaling campaigns while losing hooks are replaced weekly using real thumbstop and CVR data.",
    deliverables: ["Weekly creative iteration", "CBO & ASC budget ramp", "Funnel A/B conversion tests"],
  },
  {
    phase: "Days 61–90",
    title: "Multi-Angle Profit Expansion",
    description:
      "Layer new personas, seasonal offers, high-AOV bundles, and retention retargeting flows to compound lifetime value and scale profitably.",
    deliverables: ["Persona expansion pack", "LTV & retargeting engine", "Quarterly scale blueprint"],
  },
] as const;

export const META_FAQS = [
  {
    question: "What monthly ad spend do we need to partner with VEXORA?",
    answer:
      "Our Meta Ads architecture delivers the strongest return for brands currently spending at least $10,000/month (or ready to deploy that within 30 days) with validated product-market fit and healthy gross margins.",
  },
  {
    question: "Do you handle ad creatives, scripts, and copywriting in-house?",
    answer:
      "Yes. Because creative drives 70%+ of modern Meta performance, our strategists script every hook, design high-converting static and motion concepts, direct UGC briefs, and pair winning angles with matching landing pages.",
  },
  {
    question: "How quickly will we see measurable results?",
    answer:
      "Tracking fixes and forensic insights land in the first 10–14 days. Most accounts see early CPA stabilization and winning creative signals by weeks 3–4, with compounding scalable growth across days 45–90.",
  },
  {
    question: "How is this different from a traditional paid media agency?",
    answer:
      "Traditional agencies run boost-style tests and hide behind inflated platform ROAS. We build a full revenue engine—server-side attribution, rapid creative science, dedicated landing page alignment, and contribution-margin reporting.",
  },
  {
    question: "Are there long-term lock-in contracts?",
    answer:
      "We start with a focused 90-day growth sprint so the system has enough runway to fix tracking, test creatively, and scale cleanly. After that, partnerships continue month-to-month because results retain clients—not paperwork.",
  },
  {
    question: "Can you also redesign our website or landing pages?",
    answer:
      "Absolutely. Our upcoming standalone AI-Powered Web Design division specializes in sub-second conversion sites with interactive 3D motion. Meta Ads partners already get priority landing page alignment built into their growth plan.",
  },
] as const;
