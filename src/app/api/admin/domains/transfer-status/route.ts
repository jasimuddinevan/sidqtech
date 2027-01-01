import { connection, NextResponse } from "next/server";
import { normalizeDomainInput } from "@/lib/domain-whois";
import { getDynadotTransferStatus, isDynadotConfigured } from "@/lib/dynadot";
import {
  getRawDomainOrderById,
  isDashOrAdminAuthorized,
  updateDomainOrderExecution,
  type DomainOrderStatus,
} from "@/lib/dynadot-repo";

interface TransferStatusBody {
  orderId?: unknown;
  domain?: unknown;
  transferType?: unknown;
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

  let body: TransferStatusBody;
  try {
    body = (await request.json()) as TransferStatusBody;
  } catch {
    return NextResponse.json({ error: "Malformed JSON request." }, { status: 400 });
  }

  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  const existingOrder = orderId ? await getRawDomainOrderById(orderId) : null;

  const rawDomain =
    typeof body.domain === "string" && body.domain.trim()
      ? body.domain.trim()
      : existingOrder?.domain ?? "";
  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  const transferType =
    body.transferType === "transfer_away" ? "transfer_away" : "transfer_in";

  const result = await getDynadotTransferStatus({
    domain: normalized.domain,
    transferType,
  });

  if (existingOrder) {
    const tStatus = (result.transferStatus ?? "").toLowerCase();
    let mappedStatus: DomainOrderStatus =
      (existingOrder.status as DomainOrderStatus) || "transfer_pending";

    if (result.ok) {
      if (tStatus.includes("complete") || tStatus === "transferred") {
        mappedStatus = "transferred";
      } else if (
        tStatus.includes("cancel") ||
        tStatus.includes("reject") ||
        tStatus.includes("fail")
      ) {
        mappedStatus = "failed";
      } else if (tStatus) {
        mappedStatus = "transfer_pending";
      }
    }

    await updateDomainOrderExecution({
      orderId: existingOrder.id,
      status: mappedStatus,
      dynadotOrderId: result.orderId,
      dynadotStatus: result.transferStatus ?? result.status,
      dynadotError: result.error,
      dynadotResponseJson: result.raw,
    });
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        sandbox: result.sandbox,
        error: result.error ?? "Failed to fetch transfer status from Dynadot.",
        result,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    sandbox: result.sandbox,
    result,
  });
}
