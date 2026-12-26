import type { RegionCode } from "@/lib/geo";

export const SITE = {
  name: "Sidq Tech",
  legalName: "Sidq Technology",
  tagline: "Sidq Technology — Nothing hidden. Everything earned.",
  shortTagline: "Nothing hidden. Everything earned.",
  domain: "https://sidqtech.com",
  email: "hello@sidqtech.com",
  copyrightYear: 2026,
  description:
    "Sidq Tech manages Meta Ads acquisition, server-side attribution, and conversion-focused web engineering for brands measured on net profit.",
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
    label: "Global",
    shortLabel: "US",
    flag: "US",
    locale: "en-US",
    htmlLang: "en-US",
    currencyCode: "USD",
    currencySymbol: "$",
    note: "Global",
    contactLabel: "Get free review",
  },
  bd: {
    code: "bd",
    label: "Global",
    shortLabel: "BD",
    flag: "BD",
    locale: "en-BD",
    htmlLang: "en",
    currencyCode: "USD",
    currencySymbol: "$",
    note: "Global",
    contactLabel: "Get free review",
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
    headline:
      "Monthly Meta spend moved from $42K to $218K while blended ROAS improved from 2.4x to 4.6x.",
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
    outcome: "Spend increased 5.1x inside 90 days while net contribution margin rose 14.2 points.",
  },
  {
    id: "nordic-gear",
    client: "Kairo Performance",
    industry: "Apparel & Gear",
    headline:
      "Cut new-customer acquisition cost by 41% ahead of Q4 and added $1.34M in tracked revenue.",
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
      "Delivered record peak-season volume at a 41% lower nCAC and held steady into the following quarter.",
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
    outcome: "Pipeline value grew 3.8x quarter-over-quarter while sales call show-up rates reached 79%.",
  },
];

export const CLIENT_REVIEWS = [
  {
    quote:
      "We had gone through three agencies before bringing in Sidq Tech. In the first week they identified where tracking loss was skewing our spend, then doubled budget without eroding margin.",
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

export const HOME_HOOK_PILLARS = [
  {
    id: "diagnose",
    step: "01",
    title: "Diagnose Before Spending",
    summary:
      "Every dollar wasted starts with a structural flaw: bad tracking, overlapping audiences, or weak offers.",
    detail:
      "Before launching new ads, we audit event match quality, historical cohort payback, landing page drop-off, and creative decay windows so we fix the real constraint first.",
    output: "Breakeven & Constraint Audit",
    metric: "Week 1",
  },
  {
    id: "execute",
    step: "02",
    title: "Build the System, Not One-Off Ads",
    summary:
      "One lucky winning ad stops working eventually. Repeatable testing systems do not.",
    detail:
      "We pair structured weekly creative briefs with server-side CAPI tracking and fast landing pages designed to match each buying angle from impression through checkout or booked call.",
    output: "Creative Matrix + Tracking + Landers",
    metric: "Weekly Cadence",
  },
  {
    id: "accountability",
    step: "03",
    title: "Report on Real Profit",
    summary:
      "Dashboards built to flatter an agency hurt the business. Ours reconcile against actual revenue.",
    detail:
      "We report blended MER, new-customer acquisition cost, payback period, and contribution margin after ad spend—giving founders a clear read on whether scaling actually creates cash.",
    output: "Executive P&L-Tied Scorecard",
    metric: "Every Monday",
  },
] as const;

export const HOME_PROBLEM_SOLUTIONS = [
  {
    id: "flat-profit",
    problem: "Ad spend keeps rising, but bank-account profit stays flat.",
    symptom: "Platform ROAS looks healthy while net margin tightens every month.",
    cause:
      "Meta often over-credits returning customers and view-through conversions when accounts are optimized purely on broad platform ROAS.",
    fix: "We shift optimization and reporting to new-customer CPA, blended MER, and contribution margin thresholds—scaling only spend that adds net cash.",
    metricLabel: "Primary Lever",
    metricValue: "nCAC & MER Guardrails",
  },
  {
    id: "creative-fatigue",
    problem: "Winning ads die out within two weeks.",
    symptom: "CPM climbs, click-through dips, and every new launch feels like starting over.",
    cause:
      "Most teams test random variations instead of systematically separating hooks, core angles, proof formats, and offer structures.",
    fix: "We run weekly creative sprints built around modular hook/hold analysis so replacements are already queued before winning ads peak.",
    metricLabel: "Primary Lever",
    metricValue: "Weekly Modular Testing",
  },
  {
    id: "bad-tracking",
    problem: "Reporting shows strong numbers, yet sales cannot match them.",
    symptom: "Duplicate purchase events, missing mobile conversions, or unqualified B2B leads.",
    cause:
      "Browser-only pixels lose 30–40% of real events, forcing ad algorithms to bid toward cheaper, lower-intent buyers.",
    fix: "We deploy server-side Conversions API with proper event deduplication—and push CRM pipeline stages back into Meta for B2B accounts.",
    metricLabel: "Primary Lever",
    metricValue: "9.0+ EMQ & CRM Sync",
  },
  {
    id: "weak-pages",
    problem: "Paid clicks arrive, then bounce without buying or booking.",
    symptom: "Decent CTR on ads, low conversion rate and high cart or form abandonment.",
    cause:
      "Sending cold prospects from a specific ad promise straight to a slow, general homepage breaks message continuity.",
    fix: "We engineer focused, fast-loading landing pages matched directly to the ad hook, objection hierarchy, and offer structure.",
    metricLabel: "Primary Lever",
    metricValue: "< 1.1s Offer Landers",
  },
] as const;

export const HOME_PROCESS_STEPS = [
  {
    step: "01",
    phase: "Week 1",
    title: "Forensic Audit",
    summary: "Map past spend, margin breakevens, signal loss, and conversion leaks.",
    deliverables: [
      "Contribution-margin breakeven model",
      "Pixel, CAPI & CRM tracking check",
      "Prioritized 90-day action memo",
    ],
  },
  {
    step: "02",
    phase: "Weeks 2–3",
    title: "Foundation & Offers",
    summary: "Consolidate campaigns, repair tracking, and align post-click landing pages.",
    deliverables: [
      "Clean campaign & auction architecture",
      "Server-side deduplicated event setup",
      "Message-matched landing builds",
    ],
  },
  {
    step: "03",
    phase: "Weeks 4–8",
    title: "Testing Cadence",
    summary: "Ship weekly creative concepts, cut losers early, and read real unit economics.",
    deliverables: [
      "12–16 initial launch concepts",
      "Weekly hook, hold & CPA teardown",
      "Live MER & revenue pacing view",
    ],
  },
  {
    step: "04",
    phase: "Month 3+",
    title: "Controlled Scale",
    summary: "Concentrate budget into proven angles and defend margin as spend grows.",
    deliverables: [
      "Disciplined budget expansion rules",
      "New persona & offer sequencing",
      "Quarterly growth roadmap",
    ],
  },
] as const;

export const HOME_REPORTING_CONTRAST = {
  typical: [
    "Monthly PDF celebrating raw impressions, likes, and click volume",
    "In-platform ROAS screenshots that double-count existing customers",
    "Vague explanations when CPA climbs mid-month",
    "Creative refreshed only after performance has already collapsed",
  ],
  sidq: [
    "Weekly executive summary tied to revenue, MER, and net profit",
    "Clear separation between new-customer acquisition and retention",
    "Written decision log explaining every test launched, scaled, or killed",
    "Pre-queued creative pipeline staying ahead of ad fatigue",
  ],
} as const;

export const HOME_INDUSTRIES = [
  {
    id: "ecommerce",
    title: "E-commerce & DTC",
    description:
      "Physical product brands scaling acquisition while protecting gross margin, bundle AOV, and inventory velocity.",
    primaryMetric: "nCAC · MER · AOV",
    focus: "Creative velocity, bundle economics & offer landers",
  },
  {
    id: "saas",
    title: "SaaS & Software",
    description:
      "Subscription teams turning paid social into qualified demos, activated trials, and measurable pipeline.",
    primaryMetric: "Cost / SQL · Payback",
    focus: "CRM offline conversions & high-intent booking funnels",
  },
  {
    id: "b2b",
    title: "B2B & Advisory",
    description:
      "High-ticket firms replacing noisy instant-lead forms with qualified conversations that actually show up.",
    primaryMetric: "Show Rate · Pipeline",
    focus: "Qualification flows & authority-led positioning",
  },
  {
    id: "services",
    title: "Consumer & Growth Brands",
    description:
      "Multi-offer businesses seeking a calm, accountable partner to own paid acquisition and web conversion.",
    primaryMetric: "Cost / Sale · LTV",
    focus: "Full-funnel tracking & landing conversion systems",
  },
] as const;

export const HOME_FAQS = [
  {
    question: "How is Sidq Tech different from a typical marketing agency?",
    answer:
      "Most agencies optimize inside the ad platform and stop at clicks or claimed ROAS. We align tracking, creative, landing pages, and weekly financial reporting around contribution margin and real revenue.",
  },
  {
    question: "Which types of businesses do you work with?",
    answer:
      "We partner with e-commerce and DTC brands, SaaS and software companies, B2B teams, and growth-stage service businesses with proven demand and healthy unit economics.",
  },
  {
    question: "Do we need to start with both Meta Ads and a website rebuild?",
    answer:
      "No. Most partners start with our Meta Ads practice and tracking repair first. Landing page alignment is included where paid traffic converts, while our dedicated Web Design & Engineering practice is opening next.",
  },
  {
    question: "How quickly can we get clarity on whether you can help?",
    answer:
      "Request an account review below with your site and approximate monthly spend. We reply within one business day with honest feedback—including if we do not think we are the right fit.",
  },
  {
    question: "What does communication look like once we work together?",
    answer:
      "No bloated slide decks. You get direct access to the operators managing the account, a concise weekly written and recorded debrief, and a live scorecard tied to real revenue.",
  },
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
      "Yes. Our dedicated Web Design & Engineering practice launches shortly. Active Meta Ads clients already receive landing page build-outs and conversion optimization as part of their plan.",
  },
] as const;
