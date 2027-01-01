import { connection, NextResponse } from "next/server";
import { normalizeDomainInput } from "@/lib/domain-whois";
import { isDynadotConfigured, registerDynadotDomain } from "@/lib/dynadot";
import {
  createDomainOrder,
  getRawDomainOrderById,
  isDashOrAdminAuthorized,
  updateDomainOrderExecution,
} from "@/lib/dynadot-repo";

interface RegisterBody {
  orderId?: unknown;
  domain?: unknown;
  durationYears?: unknown;
  currency?: unknown;
  premium?: unknown;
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

  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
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

  const durationYears =
    typeof body.durationYears === "number"
      ? body.durationYears
      : existingOrder?.duration_years ?? 1;

  const currency =
    typeof body.currency === "string" && body.currency.trim()
      ? body.currency.trim()
      : existingOrder?.currency ?? undefined;

  const result = await registerDynadotDomain({
    domain: normalized.domain,
    durationYears,
    currency,
    premium: Boolean(body.premium),
    coupon: typeof body.coupon === "string" ? body.coupon : undefined,
  });

  let activeOrderId = existingOrder?.id ?? "";
  if (!activeOrderId) {
    const created = await createDomainOrder({
      orderType: "register",
      domain: normalized.domain,
      durationYears,
      currency: currency ?? "USD",
      customerName: "Admin Operator",
      customerEmail: "admin@sidqtech.com",
      source: "admin",
      privacyEnabled: true,
    });
    if (created.ok && created.order) {
      activeOrderId = created.order.id;
    }
  }

  if (activeOrderId) {
    await updateDomainOrderExecution({
      orderId: activeOrderId,
      status: result.ok ? "registered" : "failed",
      dynadotStatus: result.status,
      dynadotError: result.error,
      dynadotExpiration: result.expiration,
      dynadotResponseJson: result.raw,
    });
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        orderId: activeOrderId || null,
        sandbox: result.sandbox,
        error: result.error ?? "Dynadot registration failed.",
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
