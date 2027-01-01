import { connection, NextResponse } from "next/server";
import { normalizeDomainInput } from "@/lib/domain-whois";
import { createDomainOrder, type DomainOrderType } from "@/lib/dynadot-repo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface CreateOrderBody {
  orderType?: unknown;
  domain?: unknown;
  durationYears?: unknown;
  currency?: unknown;
  quotedPrice?: unknown;
  customerName?: unknown;
  customerEmail?: unknown;
  authCode?: unknown;
  privacyEnabled?: unknown;
  userId?: unknown;
  source?: unknown;
}

export async function POST(request: Request) {
  await connection();

  let body: CreateOrderBody;
  try {
    body = (await request.json()) as CreateOrderBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const rawType = typeof body.orderType === "string" ? body.orderType.trim().toLowerCase() : "register";
  const orderType: DomainOrderType =
    rawType === "transfer"
      ? "transfer"
      : rawType === "acquisition"
        ? "acquisition"
        : "register";

  const rawDomain = typeof body.domain === "string" ? body.domain.trim() : "";
  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
  const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim() : "";
  const authCode = typeof body.authCode === "string" ? body.authCode.trim() : "";

  if (customerName.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name or organization." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(customerEmail)) {
    return NextResponse.json(
      { error: "Please enter a valid contact email address." },
      { status: 400 }
    );
  }
  if (orderType === "transfer" && authCode.length < 3) {
    return NextResponse.json(
      { error: "Please include the EPP / authorization code from your current registrar." },
      { status: 400 }
    );
  }

  const durationRaw =
    typeof body.durationYears === "number"
      ? body.durationYears
      : typeof body.durationYears === "string"
        ? Number(body.durationYears)
        : 1;
  const durationYears = Number.isFinite(durationRaw)
    ? Math.min(Math.max(Math.round(durationRaw), 1), 10)
    : 1;

  const created = await createDomainOrder({
    orderType,
    domain: normalized.domain,
    durationYears,
    currency: typeof body.currency === "string" ? body.currency : "USD",
    quotedPrice: typeof body.quotedPrice === "string" ? body.quotedPrice : null,
    customerName,
    customerEmail,
    userId: typeof body.userId === "string" ? body.userId : null,
    source: typeof body.source === "string" ? body.source : "web",
    authCode: orderType === "transfer" ? authCode : null,
    privacyEnabled: body.privacyEnabled !== false,
  });

  if (!created.ok || !created.order) {
    return NextResponse.json(
      { error: created.error ?? "Unable to save domain order." },
      { status: 503 }
    );
  }

  // Optional non-sensitive webhook summary (NEVER forward EPP authCode)
  const webhookUrl = process.env.WEBHOOK_URL?.trim();
  if (webhookUrl && !webhookUrl.includes("REPLACE/WITH")) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "domain_order_requested",
          orderId: created.order.id,
          orderType: created.order.order_type,
          domain: created.order.domain,
          durationYears: created.order.duration_years,
          customerName: created.order.customer_name,
          customerEmail: created.order.customer_email,
          timestamp: created.order.created_at,
        }),
        signal: AbortSignal.timeout(4000),
      });
    } catch {
      // Do not fail customer submission on secondary alert webhook failure
    }
  }

  return NextResponse.json(
    {
      ok: true,
      order: {
        id: created.order.id,
        orderType: created.order.order_type,
        domain: created.order.domain,
        durationYears: created.order.duration_years,
        currency: created.order.currency,
        quotedPrice: created.order.quoted_price,
        status: created.order.status,
        createdAt: created.order.created_at,
      },
    },
    { status: 201 }
  );
}
