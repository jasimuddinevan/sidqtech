import type { RegionCode } from "@/lib/geo";

export const SITE = {
  name: "VEXORA",
  tagline: "Paid Social & Conversion Engineering",
  domain: "https://vexora.studio",
  email: "hello@vexora.studio",
  copyrightYear: 2026,
  description:
    "Performance acquisition team focused on profitable Meta Ads management, server-side attribution, and conversion-built websites.",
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
    note: "North America",
    contactLabel: "Schedule a Call",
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
    note: "Global",
    contactLabel: "Schedule a Call",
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
  imageUrl: string;
  videoUrl: string | null;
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
    industry: "DTC Skincare",
    headline: "Monthly Meta spend moved from $42K to $218K while blended ROAS improved from 2.4x to 4.6x.",
    summary:
      "Consolidated 14 overlapping ad sets, repaired event deduplication via server-side CAPI, and replaced product-page cold traffic with dedicated landing pages.",
    metricValue: "4.6x",
    metricLabel: "Blended ROAS",
    secondaryMetrics: [
      { label: "Monthly Spend", value: "$218K" },
      { label: "nCAC Change", value: "-38%" },
      { label: "New Orders", value: "9,420" },
    ],
    duration: "03:42",
    imageUrl: "/images/case-solis.jpg",
    videoUrl: null,
    videoLabel: "Watch Account Review",
    accentFrom: "#4f46e5",
    accentTo: "#0891b2",
    challenge:
      "New ads fatigued inside 10 days. Missing browser events warped Meta optimization toward returning buyers, and mobile cold traffic dropped off on a slow storefront.",
    solution:
      "Moved to weekly creative production organized around hook/hold retention benchmarks, deployed server-side Conversions API, and routed top spend through offer-specific landing pages.",
    outcome:
      "Spend increased 5.1x inside 90 days while net contribution margin rose 14.2 points.",
  },
  {
    id: "nordic-gear",
    client: "Kairo Performance",
    industry: "Apparel & Gear",
    headline: "Cut new-customer acquisition cost by 41% ahead of Q4 and added $1.34M in tracked revenue.",
    summary:
      "Eliminated auction overlap, rebuilt bundle pricing to raise average order value, and shifted creative production toward founder-led demonstrations.",
    metricValue: "-41%",
    metricLabel: "New-Customer CPA",
    secondaryMetrics: [
      { label: "Q4 Revenue", value: "$1.34M" },
      { label: "Hook Rate", value: "44.8%" },
      { label: "AOV Change", value: "+27%" },
    ],
    duration: "02:58",
    imageUrl: "/images/case-kairo.jpg",
    videoUrl: null,
    videoLabel: "Watch Q4 Review",
    accentFrom: "#6d28d9",
    accentTo: "#be185d",
    challenge:
      "Broad, lookalike, and interest ad sets were competing against one another in the auction, pushing CPMs up 33% entering peak season.",
    solution:
      "Rebuilt the account into a lean two-campaign structure paired with bundle offers that gave Meta higher margin headroom per transaction.",
    outcome:
      "Delivered record Black Friday volume at a 41% lower nCAC and held steady through January.",
  },
  {
    id: "veloce-saas",
    client: "LedgerFlow",
    industry: "B2B Software",
    headline: "Booked 312 qualified sales demos in 75 days at $68 cost per SQL.",
    summary:
      "Connected CRM pipeline stages back into Meta via Offline Conversions so delivery optimized for closed opportunities instead of raw form fills.",
    metricValue: "312",
    metricLabel: "Qualified Demos",
    secondaryMetrics: [
      { label: "Cost / SQL", value: "$68" },
      { label: "Show Rate", value: "79%" },
      { label: "Pipeline", value: "$890K" },
    ],
    duration: "04:15",
    imageUrl: "/images/case-ledgerflow.jpg",
    videoUrl: null,
    videoLabel: "Watch Pipeline Review",
    accentFrom: "#059669",
    accentTo: "#0284c7",
    challenge:
      "Instant lead forms produced volume, but under 30% of prospects showed up to calls and fewer met annual contract criteria.",
    solution:
      "Added light qualification before booking and fed HubSpot deal stages back to Meta daily to retrain bidding on real revenue.",
    outcome:
      "Pipeline value grew 3.8x quarter-over-quarter while sales call show-up rates reached 79%.",
  },
];

export const CLIENT_REVIEWS = [
  {
    quote:
      "We had gone through three agencies before bringing in this team. In the first week they identified where tracking loss was skewing our spend, then doubled budget without eroding margin.",
    author: "Daniel Mercer",
    role: "CEO, Solis Botanicals",
    result: "4.6x Blended ROAS",
    avatarInitials: "DM",
  },
  {
    quote:
      "Every Monday we see clear creative winners, clear kills, and why each decision was made. Entering Q4 our CPA dropped 41% and stayed profitable at twice our prior daily spend.",
    author: "Hannah Lindqvist",
    role: "VP Growth, Kairo Performance",
    result: "$1.34M Q4 Revenue",
    avatarInitials: "HL",
  },
  {
    quote:
      "Most paid social teams optimize for cheap form fills and leave sales to deal with the noise. Wiring our CRM directly back into Meta changed the economics of the channel.",
    author: "Arjun Patel",
    role: "Co-Founder, LedgerFlow",
    result: "312 SQLs in 75 Days",
    avatarInitials: "AP",
  },
] as const;

export const HOME_STATS = [
  { value: 18.4, prefix: "$", suffix: "M+", decimals: 1, label: "Ad Spend Managed" },
  { value: 4.2, prefix: "", suffix: "x", decimals: 1, label: "Blended ROAS" },
  { value: 64, prefix: "", suffix: "+", decimals: 0, label: "Accounts Scaled" },
  { value: 94, prefix: "", suffix: "%", decimals: 0, label: "12-Mo Retention" },
] as const;

export const META_PILLARS = [
  {
    id: "creative",
    number: "01",
    label: "Creative Systems",
    title: "Structured testing that replaces fatigue before CPA spikes.",
    description:
      "Targeting happens inside the creative now. We brief, script, and test new angles every week, isolating winners on thumbstop rate, hold rate, and first-order profitability.",
    metrics: [
      { label: "New Concepts / Mo", value: "24–40" },
      { label: "Target Thumbstop", value: "42%+" },
      { label: "Test Cadence", value: "Weekly" },
    ],
    bullets: [
      "Frame-by-frame review of hook, hold, and click-through drop-offs",
      "Messaging aligned by awareness level and objection type",
      "Direct creative briefs for UGC talent and motion editors",
    ],
  },
  {
    id: "attribution",
    number: "02",
    label: "Signal & Attribution",
    title: "Clean server-side data so bidding tracks real buyers.",
    description:
      "Incomplete browser tracking pushes Meta toward low-intent clicks. We implement server-side Conversions API, proper deduplication, and offline CRM sync tied to bank-account revenue.",
    metrics: [
      { label: "Event Match Quality", value: "9.1 / 10" },
      { label: "Recovered Events", value: "+34%" },
      { label: "Deduplication", value: "99.8%" },
    ],
    bullets: [
      "Server-side GTM and Meta CAPI setup with QA validation",
      "Offline conversion sync for B2B SQLs and high-ticket closes",
      "Weekly reporting on MER, payback window, and contribution margin",
    ],
  },
  {
    id: "funnels",
    number: "03",
    label: "Post-Click Conversion",
    title: "Landing pages matched to the promise in the ad.",
    description:
      "Paying for qualified clicks and sending them to a slow home page wastes media budget. We align ad hooks, landing structure, and offer framing so more visitors convert profitably.",
    metrics: [
      { label: "Mobile LCP", value: "< 1.1s" },
      { label: "Median CVR Lift", value: "+48%" },
      { label: "Mobile Traffic Fit", value: "100%" },
    ],
    bullets: [
      "Dedicated advertorials, comparison landers, and offer pages",
      "Bundle and AOV testing to widen allowable CPA",
      "Continuous split-testing on headline clarity and checkout friction",
    ],
  },
  {
    id: "scaling",
    number: "04",
    label: "Budget Governance",
    title: "Disciplined spend growth protected by margin thresholds.",
    description:
      "Budgets never scale off inflated in-platform screenshots. We expand consolidated campaigns strictly when blended MER and contribution margin clear pre-agreed targets.",
    metrics: [
      { label: "Monitoring", value: "Daily" },
      { label: "Ramp Horizon", value: "45–90d" },
      { label: "Reporting", value: "Weekly" },
    ],
    bullets: [
      "Consolidated auction setup preventing internal bid competition",
      "Automated pacing alerts on CPM, CPA, and frequency shifts",
      "Weekly recorded debrief covering next week's budget plan",
    ],
  },
] as const;

export const ROADMAP_PHASES = [
  {
    phase: "Days 1–14",
    title: "Audit & Tracking Repair",
    description:
      "Review historical spend efficiency, margin breakevens, competitor positioning, and resolve pixel or CAPI signal gaps.",
    deliverables: ["Breakeven & MER model", "CAPI 9.0+ verification", "Creative gap report"],
  },
  {
    phase: "Days 15–30",
    title: "Initial Testing Batch",
    description:
      "Launch structured creative concepts across top buying angles with message-matched post-click pages and clean baseline reporting.",
    deliverables: ["12–16 launch concepts", "Isolated test campaign", "Live revenue dashboard"],
  },
  {
    phase: "Days 31–60",
    title: "Consolidation & Scale",
    description:
      "Promote proven winners into main scaling budgets, retire fatigued variations weekly, and split-test landing conversion rates.",
    deliverables: ["Weekly creative refresh", "CBO & ASC budget ramp", "Landing page A/B tests"],
  },
  {
    phase: "Days 61–90",
    title: "Expansion & Margin Defense",
    description:
      "Open new customer segments, deploy higher-AOV bundle offers, and build retention layers to extend customer payback.",
    deliverables: ["New persona angles", "Offer & AOV matrix", "Next-quarter forecast"],
  },
] as const;

export const META_FAQS = [
  {
    question: "What monthly ad spend is a good fit?",
    answer:
      "We work best with businesses already spending at least $10,000 per month on Meta, or prepared to deploy that within 30 days, with proven product demand and healthy gross margins.",
  },
  {
    question: "Do you handle creative strategy, scripting, and production?",
    answer:
      "Yes. We analyze winning hooks, write scripts, direct UGC creator briefs, produce static and motion concepts, and pair top spenders with tailored landing pages.",
  },
  {
    question: "How long before meaningful improvement shows up?",
    answer:
      "Tracking fixes and account restructuring finish within the first 14 days. Initial cost-per-acquisition stability typically shows by weeks three to four, with compounding scale over days 45 to 90.",
  },
  {
    question: "How does your reporting differ from most agencies?",
    answer:
      "We do not judge performance on inflated platform-claimed ROAS alone. Weekly decisions tie directly to store revenue, MER, new-customer CPA, and gross profit after ad spend.",
  },
  {
    question: "Do you require long-term annual contracts?",
    answer:
      "Engagements start with a 90-day initial sprint so we have enough runway to fix signal loss, test creative thoroughly, and ramp winners. After 90 days, accounts continue month-to-month.",
  },
  {
    question: "Can you also build our website or dedicated landing pages?",
    answer:
      "Yes. Our dedicated Web Engineering practice launches shortly. Active Meta Ads clients already receive landing page build-outs and conversion optimization as part of their plan.",
  },
] as const;
