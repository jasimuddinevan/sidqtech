import { createHmac, timingSafeEqual } from "node:crypto";

export interface DynadotConfig {
  apiKey: string;
  sandbox: boolean;
  webhookKey: string;
  webhookSecret: string;
  currency: string;
  apiBaseUrl: string;
}

export interface DynadotSearchResult {
  domain: string;
  available: boolean | null;
  status: string;
  price: string | null;
  currency: string | null;
  premium: boolean;
  error: string | null;
}

export interface DynadotSearchBatchResult {
  ok: boolean;
  sandbox: boolean;
  results: Record<string, DynadotSearchResult>;
  error: string | null;
}

export interface DynadotRegisterResult {
  ok: boolean;
  sandbox: boolean;
  domain: string;
  status: string;
  expiration: number | null;
  error: string | null;
  raw: Record<string, unknown> | null;
}

export interface DynadotTransferResult {
  ok: boolean;
  sandbox: boolean;
  domain: string;
  status: string;
  orderId: string | null;
  error: string | null;
  raw: Record<string, unknown> | null;
}

export interface DynadotTransferStatusResult {
  ok: boolean;
  sandbox: boolean;
  domain: string;
  status: string;
  transferType: string;
  orderId: string | null;
  transferStatus: string | null;
  creationTime: number | null;
  error: string | null;
  raw: Record<string, unknown> | null;
}

export interface DynadotWebhookVerification {
  configured: boolean;
  bearerValid: boolean;
  signatureValid: boolean;
  verified: boolean;
  reason: string | null;
}

export interface ParsedDynadotWebhookEvent {
  eventType: string;
  domain: string | null;
  action: string | null;
  orderId: string | null;
  payload: Record<string, unknown>;
}

const DYNADOT_TIMEOUT_MS = 10000;

export function getDynadotConfig(): DynadotConfig {
  const apiKey = process.env.DYNADOT_API_KEY?.trim() ?? "";
  const sandbox = process.env.DYNADOT_SANDBOX?.trim().toLowerCase() === "true";
  const webhookKey = process.env.DYNADOT_WEBHOOK_KEY?.trim() ?? "";
  const webhookSecret = process.env.DYNADOT_WEBHOOK_SECRET?.trim() ?? "";
  const currency = (process.env.DYNADOT_CURRENCY?.trim() || "USD").toUpperCase();
  const apiBaseUrl = sandbox
    ? "https://api-sandbox.dynadot.com/api3.json"
    : "https://api.dynadot.com/api3.json";

  return {
    apiKey,
    sandbox,
    webhookKey,
    webhookSecret,
    currency,
    apiBaseUrl,
  };
}

export function isDynadotConfigured(): boolean {
  return Boolean(getDynadotConfig().apiKey);
}

export function isDynadotWebhookConfigured(): boolean {
  const cfg = getDynadotConfig();
  return Boolean(cfg.webhookKey && cfg.webhookSecret);
}

function isSuccessCode(code: unknown): boolean {
  return code === 0 || code === "0";
}

function enrichDynadotError(message: string): string {
  const trimmed = message.trim();
  if (/ip|whitelist|allow/i.test(trimmed)) {
    return `${trimmed} — Verify server egress IP or CIDR allowlist in Dynadot Tools > API.`;
  }
  return trimmed;
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function parsePriceValue(
  rawPrice: unknown,
  fallbackCurrency: string
): { price: string | null; currency: string | null } {
  if (typeof rawPrice === "number" && Number.isFinite(rawPrice)) {
    return { price: rawPrice.toFixed(2), currency: fallbackCurrency };
  }

  if (typeof rawPrice === "string") {
    const cleaned = rawPrice.trim();
    if (!cleaned) return { price: null, currency: null };
    // Common Dynadot format: "10.99 in USD" or "$10.99" or "10.99 USD"
    const match = cleaned.match(/([0-9]+(?:\.[0-9]+)?)(?:\s*(?:in\s+)?([A-Z]{3}))?/i);
    if (match) {
      return {
        price: match[1],
        currency: (match[2] || fallbackCurrency).toUpperCase(),
      };
    }
    return { price: cleaned, currency: fallbackCurrency };
  }

  if (rawPrice && typeof rawPrice === "object") {
    const obj = rawPrice as Record<string, unknown>;
    const candidate = obj.Registration ?? obj.Price ?? obj.registration ?? obj.price;
    const cur =
      typeof obj.Currency === "string"
        ? obj.Currency.toUpperCase()
        : typeof obj.currency === "string"
          ? obj.currency.toUpperCase()
          : fallbackCurrency;
    if (candidate !== undefined) {
      return parsePriceValue(candidate, cur);
    }
  }

  return { price: null, currency: null };
}

async function callDynadotApi(
  command: string,
  params: Record<string, string>
): Promise<{ ok: boolean; sandbox: boolean; json: Record<string, unknown> | null; error: string | null }> {
  const cfg = getDynadotConfig();
  if (!cfg.apiKey) {
    return {
      ok: false,
      sandbox: cfg.sandbox,
      json: null,
      error: "DYNADOT_API_KEY is not configured.",
    };
  }

  const form = new URLSearchParams({
    key: cfg.apiKey,
    command,
    ...params,
  });

  try {
    const res = await fetch(cfg.apiBaseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: form.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(DYNADOT_TIMEOUT_MS),
    });

    const text = await res.text();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = null;
    }

    if (!res.ok || !parsed) {
      return {
        ok: false,
        sandbox: cfg.sandbox,
        json: parsed,
        error: enrichDynadotError(
          `Dynadot API returned HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ""}`
        ),
      };
    }

    return { ok: true, sandbox: cfg.sandbox, json: parsed, error: null };
  } catch (err) {
    return {
      ok: false,
      sandbox: cfg.sandbox,
      json: null,
      error:
        err instanceof Error
          ? `Dynadot request failed: ${err.message}`
          : "Dynadot API request failed.",
    };
  }
}

/**
 * Queries live domain availability + pricing from Dynadot `search` (`show_price=1`).
 * Supports batching multiple domains in one API roundtrip (domain0..domainN).
 */
export async function searchDynadotDomains(
  domains: string[],
  currency?: string
): Promise<DynadotSearchBatchResult> {
  const cfg = getDynadotConfig();
  const targetCurrency = (currency || cfg.currency || "USD").toUpperCase();
  const cleaned = Array.from(
    new Set(
      domains
        .map((d) => d.trim().toLowerCase())
        .filter((d) => Boolean(d) && d.includes("."))
    )
  ).slice(0, 50);

  if (cleaned.length === 0) {
    return { ok: true, sandbox: cfg.sandbox, results: {}, error: null };
  }

  const params: Record<string, string> = {
    show_price: "1",
    currency: targetCurrency,
  };
  cleaned.forEach((domain, idx) => {
    params[`domain${idx}`] = domain;
  });

  const call = await callDynadotApi("search", params);
  if (!call.ok || !call.json) {
    return {
      ok: false,
      sandbox: call.sandbox,
      results: {},
      error: call.error,
    };
  }

  const root =
    (call.json.SearchResponse as Record<string, unknown> | undefined) ?? call.json;
  const responseCode = root.ResponseCode ?? root.SuccessCode;
  const topError = typeof root.Error === "string" ? root.Error : null;

  if (responseCode !== undefined && !isSuccessCode(responseCode)) {
    return {
      ok: false,
      sandbox: call.sandbox,
      results: {},
      error: enrichDynadotError(topError || `Dynadot search error (code ${String(responseCode)})`),
    };
  }

  const rawList = root.SearchResults;
  const items: Record<string, unknown>[] = Array.isArray(rawList)
    ? (rawList as Record<string, unknown>[])
    : rawList && typeof rawList === "object"
      ? [rawList as Record<string, unknown>]
      : [];

  const results: Record<string, DynadotSearchResult> = {};
  for (const item of items) {
    const domain =
      typeof item.DomainName === "string" ? item.DomainName.trim().toLowerCase() : "";
    if (!domain) continue;

    const availRaw =
      typeof item.Available === "string" ? item.Available.trim().toLowerCase() : "";
    const statusRaw =
      typeof item.Status === "string" ? item.Status.trim().toLowerCase() : availRaw;
    const itemErr = typeof item.Error === "string" ? item.Error.trim() : null;

    let available: boolean | null = null;
    if (availRaw === "yes" || availRaw === "available") available = true;
    else if (availRaw === "no" || availRaw === "unavailable") available = false;

    const { price, currency: parsedCurrency } = parsePriceValue(
      item.Price ?? item.RegistrationPrice,
      targetCurrency
    );

    const premiumFlag =
      typeof item.Premium === "string"
        ? item.Premium.trim().toLowerCase() === "yes" || item.Premium.trim() === "1"
        : Boolean(item.Premium);

    results[domain] = {
      domain,
      available,
      status: statusRaw || (available ? "available" : available === false ? "unavailable" : "unknown"),
      price,
      currency: parsedCurrency,
      premium: premiumFlag,
      error: itemErr,
    };
  }

  return {
    ok: true,
    sandbox: call.sandbox,
    results,
    error: topError,
  };
}

/**
 * Registers a domain directly via Dynadot `register`.
 * IMPORTANT: Deducts live Dynadot Prepay balance in production mode — gate behind admin auth.
 */
export async function registerDynadotDomain(input: {
  domain: string;
  durationYears?: number;
  currency?: string;
  premium?: boolean;
  coupon?: string;
}): Promise<DynadotRegisterResult> {
  const cfg = getDynadotConfig();
  const domain = input.domain.trim().toLowerCase();
  const duration = Math.min(Math.max(Math.round(input.durationYears ?? 1), 1), 10);
  const currency = (input.currency || cfg.currency || "USD").toUpperCase();

  const params: Record<string, string> = {
    domain,
    duration: String(duration),
    currency,
  };
  if (input.premium) params.premium = "1";
  if (input.coupon?.trim()) params.coupon = input.coupon.trim();

  const call = await callDynadotApi("register", params);
  if (!call.ok || !call.json) {
    return {
      ok: false,
      sandbox: call.sandbox,
      domain,
      status: "error",
      expiration: null,
      error: call.error ?? "Failed to execute Dynadot register command.",
      raw: call.json,
    };
  }

  const root =
    (call.json.RegisterResponse as Record<string, unknown> | undefined) ?? call.json;
  const responseCode = root.ResponseCode ?? root.SuccessCode;
  const status = typeof root.Status === "string" ? root.Status : "unknown";
  const errMsg = typeof root.Error === "string" ? enrichDynadotError(root.Error) : null;
  const expirationRaw = root.Expiration;
  const expiration =
    typeof expirationRaw === "number"
      ? expirationRaw
      : typeof expirationRaw === "string" && /^\d+$/.test(expirationRaw)
        ? Number(expirationRaw)
        : null;

  const ok = isSuccessCode(responseCode) && status.toLowerCase() !== "error";

  return {
    ok,
    sandbox: call.sandbox,
    domain: typeof root.DomainName === "string" ? root.DomainName.toLowerCase() : domain,
    status,
    expiration,
    error: ok ? null : errMsg || `Dynadot register rejected (${status})`,
    raw: call.json,
  };
}

/**
 * Initiates an inbound domain transfer (`transfer`) into Dynadot using the EPP auth code.
 * IMPORTANT: Deducts live Dynadot Prepay balance in production mode — gate behind admin auth.
 */
export async function transferDynadotDomain(input: {
  domain: string;
  authCode: string;
  currency?: string;
  premium?: boolean;
  privacy?: boolean;
  nameServers?: string[];
  coupon?: string;
}): Promise<DynadotTransferResult> {
  const cfg = getDynadotConfig();
  const domain = input.domain.trim().toLowerCase();
  const authCode = input.authCode.trim();
  const currency = (input.currency || cfg.currency || "USD").toUpperCase();

  if (!authCode) {
    return {
      ok: false,
      sandbox: cfg.sandbox,
      domain,
      status: "error",
      orderId: null,
      error: "EPP / authorization code is required to submit a Dynadot domain transfer.",
      raw: null,
    };
  }

  const params: Record<string, string> = {
    domain,
    auth: authCode,
    currency,
    privacy: input.privacy === false ? "off" : "on",
  };
  if (input.premium) params.premium = "1";
  if (input.nameServers && input.nameServers.length > 0) {
    params.name_servers = input.nameServers
      .map((ns) => ns.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 13)
      .join(",");
  }
  if (input.coupon?.trim()) params.coupon = input.coupon.trim();

  const call = await callDynadotApi("transfer", params);
  if (!call.ok || !call.json) {
    return {
      ok: false,
      sandbox: call.sandbox,
      domain,
      status: "error",
      orderId: null,
      error: call.error ?? "Failed to execute Dynadot transfer command.",
      raw: call.json,
    };
  }

  const root =
    (call.json.TransferResponse as Record<string, unknown> | undefined) ?? call.json;
  const responseCode = root.ResponseCode ?? root.SuccessCode;
  const status = typeof root.Status === "string" ? root.Status : "unknown";
  const orderId =
    root.OrderId !== undefined && root.OrderId !== null ? String(root.OrderId) : null;
  const errMsg = typeof root.Error === "string" ? enrichDynadotError(root.Error) : null;
  const ok = isSuccessCode(responseCode) && status.toLowerCase() !== "error";

  return {
    ok,
    sandbox: call.sandbox,
    domain: typeof root.DomainName === "string" ? root.DomainName.toLowerCase() : domain,
    status,
    orderId,
    error: ok ? null : errMsg || `Dynadot transfer rejected (${status})`,
    raw: call.json,
  };
}

/**
 * Queries real-time transfer status from Dynadot (`get_transfer_status`).
 */
export async function getDynadotTransferStatus(input: {
  domain: string;
  transferType?: "transfer_in" | "transfer_away";
}): Promise<DynadotTransferStatusResult> {
  const domain = input.domain.trim().toLowerCase();
  const transferType = input.transferType ?? "transfer_in";

  const call = await callDynadotApi("get_transfer_status", {
    domain,
    transfer_type: transferType,
  });

  if (!call.ok || !call.json) {
    return {
      ok: false,
      sandbox: call.sandbox,
      domain,
      status: "error",
      transferType,
      orderId: null,
      transferStatus: null,
      creationTime: null,
      error: call.error ?? "Failed to query Dynadot transfer status.",
      raw: call.json,
    };
  }

  const root =
    (call.json.TransferStatusResponse as Record<string, unknown> | undefined) ?? call.json;
  const responseCode = root.ResponseCode ?? root.SuccessCode;
  const status = typeof root.Status === "string" ? root.Status : "unknown";
  const orderId =
    root.OrderId !== undefined && root.OrderId !== null ? String(root.OrderId) : null;
  const transferStatus =
    typeof root.TransferStatus === "string" ? root.TransferStatus : null;
  const creationRaw = root.CreationTime;
  const creationTime =
    typeof creationRaw === "number"
      ? creationRaw
      : typeof creationRaw === "string" && /^\d+$/.test(creationRaw)
        ? Number(creationRaw)
        : null;
  const errMsg = typeof root.Error === "string" ? enrichDynadotError(root.Error) : null;
  const ok = isSuccessCode(responseCode) && status.toLowerCase() !== "error";

  return {
    ok,
    sandbox: call.sandbox,
    domain: typeof root.DomainName === "string" ? root.DomainName.toLowerCase() : domain,
    status,
    transferType:
      typeof root.TransferType === "string" ? root.TransferType : transferType,
    orderId,
    transferStatus,
    creationTime,
    error: ok ? null : errMsg || `Dynadot transfer status check failed (${status})`,
    raw: call.json,
  };
}

/**
 * Computes exact Dynadot HMAC-SHA256 Base64 signature:
 * `string_to_sign = api_key + "\n" + full_path_and_query + "\n" + x_request_id + "\n" + request_body`
 */
export function computeDynadotWebhookSignature(input: {
  webhookKey: string;
  webhookSecret: string;
  fullPathAndQuery: string;
  requestId?: string | null;
  rawBody?: string | null;
}): string {
  const stringToSign = [
    input.webhookKey,
    input.fullPathAndQuery,
    input.requestId ?? "",
    input.rawBody ?? "",
  ].join("\n");

  return createHmac("sha256", input.webhookSecret)
    .update(stringToSign, "utf8")
    .digest("base64");
}

/**
 * Verifies incoming Dynadot Webhook `Authorization: Bearer <KEY>` + `X-Signature` headers.
 */
export function verifyDynadotWebhook(input: {
  authorizationHeader: string | null;
  signatureHeader: string | null;
  requestIdHeader: string | null;
  fullPathAndQuery: string;
  rawBody: string;
}): DynadotWebhookVerification {
  const cfg = getDynadotConfig();
  if (!cfg.webhookKey || !cfg.webhookSecret) {
    return {
      configured: false,
      bearerValid: false,
      signatureValid: false,
      verified: false,
      reason: "DYNADOT_WEBHOOK_KEY or DYNADOT_WEBHOOK_SECRET is not configured.",
    };
  }

  const authHeader = (input.authorizationHeader ?? "").trim();
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const bearerValid = Boolean(bearerToken && timingSafeCompare(bearerToken, cfg.webhookKey));

  const incomingSig = (input.signatureHeader ?? "").trim();
  const expectedSig = computeDynadotWebhookSignature({
    webhookKey: cfg.webhookKey,
    webhookSecret: cfg.webhookSecret,
    fullPathAndQuery: input.fullPathAndQuery,
    requestId: input.requestIdHeader,
    rawBody: input.rawBody,
  });
  const signatureValid = Boolean(incomingSig && timingSafeCompare(incomingSig, expectedSig));

  const verified = bearerValid && signatureValid;
  let reason: string | null = null;
  if (!bearerValid) reason = "Invalid or missing Bearer webhook key.";
  else if (!signatureValid) reason = "Invalid or mismatched X-Signature HMAC-SHA256 digest.";

  return {
    configured: true,
    bearerValid,
    signatureValid,
    verified,
    reason,
  };
}

export function parseDynadotWebhookPayload(rawBody: string): ParsedDynadotWebhookEvent | null {
  try {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;

    const eventType =
      typeof parsed.event === "string"
        ? parsed.event.trim()
        : typeof parsed.eventType === "string"
          ? parsed.eventType.trim()
          : "unknown";

    const dataObj =
      parsed.data && typeof parsed.data === "object"
        ? (parsed.data as Record<string, unknown>)
        : {};

    const domainCandidate =
      dataObj.domain ?? dataObj.domainName ?? dataObj.DomainName ?? parsed.domain;
    const actionCandidate =
      dataObj.action ?? dataObj.status ?? dataObj.TransferStatus ?? parsed.action;
    const orderCandidate =
      dataObj.order_id ?? dataObj.orderId ?? dataObj.OrderId ?? parsed.order_id;

    return {
      eventType: eventType || "unknown",
      domain:
        typeof domainCandidate === "string" && domainCandidate.trim()
          ? domainCandidate.trim().toLowerCase()
          : null,
      action:
        typeof actionCandidate === "string" && actionCandidate.trim()
          ? actionCandidate.trim().toLowerCase()
          : null,
      orderId:
        orderCandidate !== undefined && orderCandidate !== null && String(orderCandidate).trim()
          ? String(orderCandidate).trim()
          : null,
      payload: parsed,
    };
  } catch {
    return null;
  }
}
