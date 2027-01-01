import { connection, NextResponse } from "next/server";
import { getDynadotConfig, isDynadotConfigured, isDynadotWebhookConfigured } from "@/lib/dynadot";
import {
  isDashOrAdminAuthorized,
  listDomainOrders,
  listDomainWebhookEvents,
} from "@/lib/dynadot-repo";

export async function GET(request: Request) {
  await connection();

  if (!(await isDashOrAdminAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const dynadotCfg = getDynadotConfig();
  const [ordersState, eventsState] = await Promise.all([
    listDomainOrders(60),
    listDomainWebhookEvents(40),
  ]);

  return NextResponse.json({
    ok: true,
    d1Connected: ordersState.d1Connected && eventsState.d1Connected,
    tableMissing: ordersState.tableMissing || eventsState.tableMissing,
    dynadotConfigured: isDynadotConfigured(),
    dynadotSandbox: dynadotCfg.sandbox,
    dynadotCurrency: dynadotCfg.currency,
    webhookConfigured: isDynadotWebhookConfigured(),
    orders: ordersState.orders,
    events: eventsState.events,
  });
}
