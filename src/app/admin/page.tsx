import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { isAdminAuthenticated, isAdminPasswordConfigured } from "@/lib/admin-auth";
import { listAdminDocsArticles, listAdminReviewRequests } from "@/lib/docs-repo";
import {
  getDynadotConfig,
  isDynadotConfigured,
  isDynadotWebhookConfigured,
} from "@/lib/dynadot";
import { listDomainOrders, listDomainWebhookEvents } from "@/lib/dynadot-repo";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Control Center",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminGate() {
  await connection();
  const passwordConfigured = isAdminPasswordConfigured();
  const authenticated = passwordConfigured ? await isAdminAuthenticated() : false;

  if (!authenticated) {
    return <AdminLoginForm passwordConfigured={passwordConfigured} />;
  }

  const dynadotCfg = getDynadotConfig();
  const [docsState, leads, domainOrdersState, domainEventsState] = await Promise.all([
    listAdminDocsArticles(),
    listAdminReviewRequests(40),
    listDomainOrders(60),
    listDomainWebhookEvents(40),
  ]);

  return (
    <AdminDashboard
      initialD1Connected={docsState.d1Connected}
      initialSeededCount={docsState.seededCount}
      initialTableMissing={docsState.tableMissing}
      initialArticles={docsState.articles}
      initialLeads={leads}
      initialDynadotConfigured={isDynadotConfigured()}
      initialDynadotSandbox={dynadotCfg.sandbox}
      initialWebhookConfigured={isDynadotWebhookConfigured()}
      initialDomainOrders={domainOrdersState.orders}
      initialDomainEvents={domainEventsState.events}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#080808] p-8">
          <div className="mx-auto max-w-5xl animate-pulse space-y-4">
            <div className="h-10 w-48 rounded bg-white/10" />
            <div className="h-64 rounded-2xl bg-white/[0.04]" />
          </div>
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
