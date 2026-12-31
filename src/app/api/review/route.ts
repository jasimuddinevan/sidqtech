import { NextResponse } from "next/server";
import { SITE } from "@/lib/site-config";

export const ALLOWED_SPEND_TIERS = [
  "Under $10k / mo",
  "$10k – $15k / mo",
  "$15k – $50k / mo",
  "$50k – $150k / mo",
  "$150k+ / mo",
  "Single App / MVP",
  "Production SaaS / API",
  "Multi-Tenant / FinTech",
  "AI Agent / RAG Stack",
  "Enterprise Custom",
  "Next.js / React Stack",
  "Custom SaaS Platform",
  "Shopify / Headless Commerce",
  "WordPress / Legacy CMS",
  "Enterprise Multi-Region",
  "Flagship Web Platform",
  "High-Velocity Conversion Site",
  "Headless Edge Commerce",
  "AI-Native Web Application",
  "Enterprise Custom Architecture",
] as const;

type SpendTier = (typeof ALLOWED_SPEND_TIERS)[number];

interface ReviewPayload {
  name: string;
  email: string;
  website: string;
  spend: SpendTier;
  goal: string;
  source: string;
  meetingSlot?: string;
  meetingTimezone?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (!parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function parseWebhookUrl(raw: string | undefined): URL | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed;
  } catch {
    return null;
  }
}

function validateBody(input: unknown): { data?: ReviewPayload; error?: string; isSpam?: boolean } {
  if (!input || typeof input !== "object") {
    return { error: "Invalid request payload." };
  }

  const record = input as Record<string, unknown>;

  // Hidden honeypot field — silently accept bots without forwarding
  if (typeof record.companyFax === "string" && record.companyFax.trim().length > 0) {
    return { isSpam: true };
  }

  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const websiteRaw = typeof record.website === "string" ? record.website : "";
  const spendRaw = typeof record.spend === "string" ? record.spend.trim() : "";
  const goal = typeof record.goal === "string" ? record.goal.trim().slice(0, 1500) : "";
  const source = typeof record.source === "string" ? record.source.trim().slice(0, 120) : "/";
  const meetingSlot =
    typeof record.meetingSlot === "string" ? record.meetingSlot.trim().slice(0, 120) : "";
  const meetingTimezone =
    typeof record.meetingTimezone === "string" ? record.meetingTimezone.trim().slice(0, 80) : "";

  if (name.length < 2 || name.length > 120) {
    return { error: "Please enter your full name." };
  }
  if (email.length > 200 || !EMAIL_RE.test(email)) {
    return { error: "Please enter a valid work email address." };
  }

  const website = normalizeWebsite(websiteRaw);
  if (!website) {
    return { error: "Please enter a valid website URL (e.g. https://yourbrand.com)." };
  }

  if (!ALLOWED_SPEND_TIERS.includes(spendRaw as SpendTier)) {
    return { error: "Please select a valid monthly spend range." };
  }

  return {
    data: {
      name,
      email,
      website,
      spend: spendRaw as SpendTier,
      goal,
      source: source || "/",
      ...(meetingSlot ? { meetingSlot } : {}),
      ...(meetingTimezone ? { meetingTimezone } : {}),
    },
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request." }, { status: 400 });
  }

  const { data, error, isSpam } = validateBody(body);
  if (isSpam) {
    return NextResponse.json({ ok: true });
  }
  if (error || !data) {
    return NextResponse.json({ error: error ?? "Invalid input." }, { status: 400 });
  }

  const submittedAt = new Date().toISOString();
  const webhookUrl = parseWebhookUrl(process.env.WEBHOOK_URL);

  // Compatible with custom webhooks, Google Sheets Apps Script, Zapier/Make, and Slack Incoming Webhooks
  const outboundPayload = {
    event: data.meetingSlot ? "meeting_scheduled" : "review_request",
    brand: SITE.name,
    submittedAt,
    ...data,
    text: [
      data.meetingSlot
        ? `*Walkthrough Slot Booked — ${SITE.name}*`
        : `*New Free Review Request — ${SITE.name}*`,
      `• *Name:* ${data.name}`,
      `• *Email:* ${data.email}`,
      `• *Website:* ${data.website}`,
      `• *Scope / Spend:* ${data.spend}`,
      `• *Page:* ${data.source}`,
      data.meetingSlot
        ? `• *Preferred Meeting Slot:* ${data.meetingSlot}${data.meetingTimezone ? ` (${data.meetingTimezone})` : ""}`
        : null,
      data.goal ? `• *Focus / Bottleneck:* ${data.goal}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  };

  if (!webhookUrl) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[api/review] WEBHOOK_URL not set; dev-mode submission:", outboundPayload);
      return NextResponse.json({ ok: true, mode: "dev-log" });
    }
    return NextResponse.json(
      {
        error: `Lead webhook is not configured yet. Please email ${SITE.email} directly.`,
      },
      { status: 503 }
    );
  }

  try {
    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(outboundPayload),
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: `Could not deliver your request right now. Please try again or email ${SITE.email}.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error: `Connection timed out while submitting. Please try again or email ${SITE.email}.`,
      },
      { status: 504 }
    );
  }
}
