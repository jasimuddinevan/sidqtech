import { connection, NextResponse } from "next/server";
import { normalizeDomainInput } from "@/lib/domain-whois";
import { isDynadotConfigured, transferDynadotDomain } from "@/lib/dynadot";
import {
  createDomainOrder,
  getRawDomainOrderById,
  isDashOrAdminAuthorized,
  updateDomainOrderExecution,
} from "@/lib/dynadot-repo";

interface TransferBody {
  orderId?: unknown;
  domain?: unknown;
  authCode?: unknown;
  currency?: unknown;
  premium?: unknown;
  privacy?: unknown;
  nameServers?: unknown;
  coupon?: unknown;
}

export async function POST(request: Request) {
  await connection();

  if (!(await isDashOrAdminAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isDynadotConfigured()) {
    return NextResponse.json(
      { error: "DYNADOT_API_KEY is not configured in environment variables." },
      { status: 503 }
    );
  }

  let body: TransferBody;
  try {
    body = (await request.json()) as TransferBody;
  } catch {
    return NextResponse.json({ error: "Malformed JSON request." }, { status: 400 });
  }

  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  const existingOrder = orderId ? await getRawDomainOrderById(orderId) : null;

  if (orderId && !existingOrder) {
    return NextResponse.json({ error: "Domain order not found." }, { status: 404 });
  }

  const rawDomain =
    typeof body.domain === "string" && body.domain.trim()
      ? body.domain.trim()
      : existingOrder?.domain ?? "";
  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  const authCode =
    typeof body.authCode === "string" && body.authCode.trim()
      ? body.authCode.trim()
      : existingOrder?.auth_code?.trim() ?? "";

  if (!authCode) {
    return NextResponse.json(
      { error: "EPP / authorization code is required to submit a transfer to Dynadot." },
      { status: 400 }
    );
  }

  const currency =
    typeof body.currency === "string" && body.currency.trim()
      ? body.currency.trim()
      : existingOrder?.currency ?? undefined;

  const privacy =
    typeof body.privacy === "boolean"
      ? body.privacy
      : existingOrder
        ? Boolean(existingOrder.privacy_enabled)
        : true;

  const nameServers = Array.isArray(body.nameServers)
    ? body.nameServers.filter((ns): ns is string => typeof ns === "string")
    : undefined;

  const result = await transferDynadotDomain({
    domain: normalized.domain,
    authCode,
    currency,
    premium: Boolean(body.premium),
    privacy,
    nameServers,
    coupon: typeof body.coupon === "string" ? body.coupon : undefined,
  });

  let activeOrderId = existingOrder?.id ?? "";
  if (!activeOrderId) {
    const created = await createDomainOrder({
      orderType: "transfer",
      domain: normalized.domain,
      durationYears: 1,
      currency: currency ?? "USD",
      customerName: "Admin Operator",
      customerEmail: "admin@sidqtech.com",
      source: "admin",
      authCode: result.ok ? null : authCode,
      privacyEnabled: privacy,
    });
    if (created.ok && created.order) {
      activeOrderId = created.order.id;
    }
  }

  if (activeOrderId) {
    await updateDomainOrderExecution({
      orderId: activeOrderId,
      status: result.ok ? "transfer_pending" : "failed",
      dynadotOrderId: result.orderId,
      dynadotStatus: result.status,
      dynadotError: result.error,
      dynadotResponseJson: result.raw,
      scrubAuthCode: result.ok,
    });
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        orderId: activeOrderId || null,
        sandbox: result.sandbox,
        error: result.error ?? "Dynadot transfer submission failed.",
        result,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    orderId: activeOrderId || null,
    sandbox: result.sandbox,
    result,
  });
}
