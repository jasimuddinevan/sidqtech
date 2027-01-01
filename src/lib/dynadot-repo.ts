import { randomUUID, timingSafeEqual } from "node:crypto";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { executeD1, isD1Configured, queryD1 } from "@/lib/d1";

export type DomainOrderType = "register" | "transfer" | "acquisition";

export type DomainOrderStatus =
  | "pending_approval"
  | "submitted"
  | "registered"
  | "transfer_pending"
  | "transferred"
  | "failed"
  | "cancelled";

export interface DomainOrderRow {
  id: string;
  order_type: DomainOrderType;
  domain: string;
  duration_years: number;
  currency: string;
  quoted_price: string | null;
  customer_name: string;
  customer_email: string;
  user_id: string | null;
  source: string;
  has_auth_code: boolean;
  privacy_enabled: boolean;
  status: DomainOrderStatus;
  dynadot_order_id: string | null;
  dynadot_status: string | null;
  dynadot_error: string | null;
  dynadot_expiration: number | null;
  dynadot_response_json: string | null;
  created_at: string;
  updated_at: string;
}

interface RawDomainOrderRow {
  id: string;
  order_type: string;
  domain: string;
  duration_years: number;
  currency: string;
  quoted_price: string | null;
  customer_name: string;
  customer_email: string;
  user_id: string | null;
  source: string;
  auth_code: string | null;
  privacy_enabled: number | boolean;
  status: string;
  dynadot_order_id: string | null;
  dynadot_status: string | null;
  dynadot_error: string | null;
  dynadot_expiration: number | null;
  dynadot_response_json: string | null;
  created_at: string;
  updated_at: string;
}

export interface DomainWebhookEventRow {
  id: string;
  request_id: string | null;
  event_type: string;
  domain: string | null;
  action: string | null;
  signature_valid: boolean;
  bearer_valid: boolean;
  payload_json: string;
  received_at: string;
}

interface RawDomainWebhookEventRow {
  id: string;
  request_id: string | null;
  event_type: string;
  domain: string | null;
  action: string | null;
  signature_valid: number | boolean;
  bearer_valid: number | boolean;
  payload_json: string;
  received_at: string;
}

function isTableMissing(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /no such table/i.test(msg);
}

function timingSafeStrEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Allows either the Admin Control Center cookie OR future dash.sidqtech.com service bearer calls.
 */
export async function isDashOrAdminAuthorized(request?: Request): Promise<boolean> {
  if (await isAdminAuthenticated()) {
    return true;
  }

  const dashToken = process.env.DASH_SERVICE_TOKEN?.trim() ?? "";
  if (!dashToken || !request) {
    return false;
  }

  const auth = request.headers.get("authorization") ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  return Boolean(bearer && timingSafeStrEqual(bearer, dashToken));
}

function mapRawOrder(row: RawDomainOrderRow): DomainOrderRow {
  return {
    id: row.id,
    order_type: (row.order_type as DomainOrderType) || "register",
    domain: row.domain,
    duration_years: Number(row.duration_years) || 1,
    currency: row.currency || "USD",
    quoted_price: row.quoted_price,
    customer_name: row.customer_name,
    customer_email: row.customer_email,
    user_id: row.user_id,
    source: row.source || "web",
    has_auth_code: Boolean(row.auth_code && row.auth_code.trim()),
    privacy_enabled: Boolean(row.privacy_enabled),
    status: (row.status as DomainOrderStatus) || "pending_approval",
    dynadot_order_id: row.dynadot_order_id,
    dynadot_status: row.dynadot_status,
    dynadot_error: row.dynadot_error,
    dynadot_expiration: row.dynadot_expiration,
    dynadot_response_json: row.dynadot_response_json,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function createDomainOrder(input: {
  orderType: DomainOrderType;
  domain: string;
  durationYears?: number;
  currency?: string;
  quotedPrice?: string | null;
  customerName: string;
  customerEmail: string;
  userId?: string | null;
  source?: string;
  authCode?: string | null;
  privacyEnabled?: boolean;
}): Promise<{ ok: boolean; order: DomainOrderRow | null; error?: string }> {
  if (!isD1Configured()) {
    return {
      ok: false,
      order: null,
      error: "Cloudflare D1 is not configured in environment variables.",
    };
  }

  const now = new Date().toISOString();
  const id = `dom_${randomUUID().slice(0, 12)}`;
  const duration = Math.min(Math.max(Math.round(input.durationYears ?? 1), 1), 10);
  const currency = (input.currency || "USD").trim().toUpperCase().slice(0, 8);
  const authCode = input.authCode?.trim() ? input.authCode.trim().slice(0, 200) : null;

  try {
    await executeD1(
      `INSERT INTO domain_orders (
        id, order_type, domain, duration_years, currency, quoted_price,
        customer_name, customer_email, user_id, source, auth_code,
        privacy_enabled, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        input.orderType,
        input.domain.trim().toLowerCase(),
        duration,
        currency,
        input.quotedPrice?.trim() || null,
        input.customerName.trim().slice(0, 120),
        input.customerEmail.trim().toLowerCase().slice(0, 180),
        input.userId?.trim() || null,
        (input.source || "web").trim().slice(0, 32),
        authCode,
        input.privacyEnabled === false ? 0 : 1,
        "pending_approval",
        now,
        now,
      ]
    );

    return {
      ok: true,
      order: {
        id,
        order_type: input.orderType,
        domain: input.domain.trim().toLowerCase(),
        duration_years: duration,
        currency,
        quoted_price: input.quotedPrice?.trim() || null,
        customer_name: input.customerName.trim().slice(0, 120),
        customer_email: input.customerEmail.trim().toLowerCase().slice(0, 180),
        user_id: input.userId?.trim() || null,
        source: (input.source || "web").trim().slice(0, 32),
        has_auth_code: Boolean(authCode),
        privacy_enabled: input.privacyEnabled !== false,
        status: "pending_approval",
        dynadot_order_id: null,
        dynadot_status: null,
        dynadot_error: null,
        dynadot_expiration: null,
        dynadot_response_json: null,
        created_at: now,
        updated_at: now,
      },
    };
  } catch (err) {
    return {
      ok: false,
      order: null,
      error: err instanceof Error ? err.message : "Failed to save domain order in D1.",
    };
  }
}

export async function getRawDomainOrderById(id: string): Promise<RawDomainOrderRow | null> {
  if (!isD1Configured()) return null;
  try {
    const res = await queryD1<RawDomainOrderRow>(
      "SELECT * FROM domain_orders WHERE id = ? LIMIT 1;",
      [id.trim()],
      { readOnly: true, cacheMode: "no-store" }
    );
    return res.results[0] ?? null;
  } catch (err) {
    if (isTableMissing(err)) return null;
    throw err;
  }
}

export async function listDomainOrders(limit = 50): Promise<{
  d1Connected: boolean;
  tableMissing: boolean;
  orders: DomainOrderRow[];
}> {
  if (!isD1Configured()) {
    return { d1Connected: false, tableMissing: false, orders: [] };
  }

  try {
    const safeLimit = Math.min(Math.max(Math.round(limit), 1), 150);
    const res = await queryD1<RawDomainOrderRow>(
      "SELECT * FROM domain_orders ORDER BY updated_at DESC, created_at DESC LIMIT ?;",
      [safeLimit],
      { readOnly: true, cacheMode: "no-store" }
    );
    return {
      d1Connected: true,
      tableMissing: false,
      orders: res.results.map(mapRawOrder),
    };
  } catch (err) {
    if (isTableMissing(err)) {
      return { d1Connected: true, tableMissing: true, orders: [] };
    }
    return { d1Connected: false, tableMissing: false, orders: [] };
  }
}

export async function listDomainWebhookEvents(limit = 40): Promise<{
  d1Connected: boolean;
  tableMissing: boolean;
  events: DomainWebhookEventRow[];
}> {
  if (!isD1Configured()) {
    return { d1Connected: false, tableMissing: false, events: [] };
  }

  try {
    const safeLimit = Math.min(Math.max(Math.round(limit), 1), 150);
    const res = await queryD1<RawDomainWebhookEventRow>(
      "SELECT * FROM domain_webhook_events ORDER BY received_at DESC LIMIT ?;",
      [safeLimit],
      { readOnly: true, cacheMode: "no-store" }
    );
    return {
      d1Connected: true,
      tableMissing: false,
      events: res.results.map((row) => ({
        id: row.id,
        request_id: row.request_id,
        event_type: row.event_type,
        domain: row.domain,
        action: row.action,
        signature_valid: Boolean(row.signature_valid),
        bearer_valid: Boolean(row.bearer_valid),
        payload_json: row.payload_json,
        received_at: row.received_at,
      })),
    };
  } catch (err) {
    if (isTableMissing(err)) {
      return { d1Connected: true, tableMissing: true, events: [] };
    }
    return { d1Connected: false, tableMissing: false, events: [] };
  }
}

export async function updateDomainOrderExecution(input: {
  orderId: string;
  status: DomainOrderStatus;
  dynadotOrderId?: string | null;
  dynadotStatus?: string | null;
  dynadotError?: string | null;
  dynadotExpiration?: number | null;
  dynadotResponseJson?: Record<string, unknown> | null;
  scrubAuthCode?: boolean;
}): Promise<void> {
  if (!isD1Configured()) return;

  const now = new Date().toISOString();
  const serialized = input.dynadotResponseJson
    ? JSON.stringify(input.dynadotResponseJson).slice(0, 4000)
    : null;

  await executeD1(
    `UPDATE domain_orders SET
      status = ?,
      dynadot_order_id = COALESCE(?, dynadot_order_id),
      dynadot_status = COALESCE(?, dynadot_status),
      dynadot_error = ?,
      dynadot_expiration = COALESCE(?, dynadot_expiration),
      dynadot_response_json = COALESCE(?, dynadot_response_json),
      auth_code = CASE WHEN ? = 1 THEN NULL ELSE auth_code END,
      updated_at = ?
     WHERE id = ?;`,
    [
      input.status,
      input.dynadotOrderId ?? null,
      input.dynadotStatus ?? null,
      input.dynadotError ?? null,
      input.dynadotExpiration ?? null,
      serialized,
      input.scrubAuthCode ? 1 : 0,
      now,
      input.orderId,
    ]
  );
}

export async function recordDomainWebhookEvent(input: {
  requestId: string | null;
  eventType: string;
  domain: string | null;
  action: string | null;
  signatureValid: boolean;
  bearerValid: boolean;
  rawBody: string;
  verified: boolean;
}): Promise<{ id: string }> {
  const id = `dwh_${randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  if (!isD1Configured()) {
    return { id };
  }

  try {
    await executeD1(
      `INSERT INTO domain_webhook_events (
        id, request_id, event_type, domain, action, signature_valid, bearer_valid, payload_json, received_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        input.requestId?.slice(0, 120) || null,
        input.eventType.slice(0, 100),
        input.domain?.toLowerCase().slice(0, 253) || null,
        input.action?.slice(0, 80) || null,
        input.signatureValid ? 1 : 0,
        input.bearerValid ? 1 : 0,
        input.rawBody.slice(0, 16000),
        now,
      ]
    );

    if (input.verified && input.domain) {
      const normalizedDomain = input.domain.toLowerCase();
      const evt = input.eventType.toLowerCase();
      const act = (input.action ?? "").toLowerCase();

      let nextStatus: DomainOrderStatus | null = null;
      if (evt.includes("registration") || act === "registered") {
        nextStatus = "registered";
      } else if (evt.includes("transfer")) {
        if (act.includes("complete") || act === "transferred") nextStatus = "transferred";
        else if (act.includes("cancel") || act.includes("reject") || act.includes("fail")) {
          nextStatus = "failed";
        } else {
          nextStatus = "transfer_pending";
        }
      }

      if (nextStatus) {
        await executeD1(
          `UPDATE domain_orders SET
            status = ?,
            dynadot_status = ?,
            updated_at = ?
           WHERE domain = ? AND status IN ('pending_approval', 'submitted', 'transfer_pending');`,
          [nextStatus, input.action || input.eventType, now, normalizedDomain]
        );
      }
    }
  } catch (err) {
    if (!isTableMissing(err)) {
      console.error("[Dynadot Webhook] Failed to record D1 webhook event:", err);
    }
  }

  return { id };
}
