import { connection, NextResponse } from "next/server";
import {
  isDynadotWebhookConfigured,
  parseDynadotWebhookPayload,
  verifyDynadotWebhook,
} from "@/lib/dynadot";
import { recordDomainWebhookEvent } from "@/lib/dynadot-repo";

export async function GET() {
  await connection();
  return NextResponse.json({
    ok: true,
    endpoint: "/api/domains/webhook",
    webhookConfigured: isDynadotWebhookConfigured(),
    signatureFormat:
      'HMAC-SHA256 Base64 of: webhook_key + "\\n" + full_path_and_query + "\\n" + x_request_id + "\\n" + raw_body',
  });
}

export async function POST(request: Request) {
  await connection();

  const rawBody = await request.text();
  const url = new URL(request.url);
  const fullPathAndQuery = `${url.pathname}${url.search}`;

  const authorizationHeader = request.headers.get("authorization");
  const signatureHeader = request.headers.get("x-signature");
  const requestIdHeader = request.headers.get("x-request-id");

  const verification = verifyDynadotWebhook({
    authorizationHeader,
    signatureHeader,
    requestIdHeader,
    fullPathAndQuery,
    rawBody,
  });

  if (!verification.configured) {
    return NextResponse.json(
      { status: "error", error: verification.reason },
      { status: 503 }
    );
  }

  const parsed = parseDynadotWebhookPayload(rawBody);

  await recordDomainWebhookEvent({
    requestId: requestIdHeader,
    eventType: parsed?.eventType ?? (verification.verified ? "unknown" : "rejected_webhook"),
    domain: parsed?.domain ?? null,
    action: parsed?.action ?? null,
    signatureValid: verification.signatureValid,
    bearerValid: verification.bearerValid,
    rawBody,
    verified: verification.verified,
  });

  if (!verification.verified) {
    return NextResponse.json(
      { status: "error", error: verification.reason ?? "Webhook authentication failed." },
      { status: 401 }
    );
  }

  return NextResponse.json({ status: "success" }, { status: 200 });
}
