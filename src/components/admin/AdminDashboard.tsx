"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Database,
  FileText,
  Globe,
  Inbox,
  LogOut,
  Layers,
} from "lucide-react";
import type { DocArticle } from "@/lib/docs-articles";
import type { ReviewLeadRow } from "@/lib/docs-repo";
import type { DomainOrderRow, DomainWebhookEventRow } from "@/lib/dynadot-repo";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeProvider";
import { AdminDomainsManager } from "@/components/admin/AdminDomainsManager";
import { AdminLeadsManager } from "@/components/admin/AdminLeadsManager";
import { AdminPostsManager } from "@/components/admin/AdminPostsManager";

type AdminModuleTab = "posts" | "leads" | "domains";

interface AdminDashboardProps {
  initialD1Connected: boolean;
  initialSeededCount: number;
  initialTableMissing?: boolean;
  initialArticles: DocArticle[];
  initialLeads: ReviewLeadRow[];
  initialDynadotConfigured?: boolean;
  initialDynadotSandbox?: boolean;
  initialWebhookConfigured?: boolean;
  initialDomainOrders?: DomainOrderRow[];
  initialDomainEvents?: DomainWebhookEventRow[];
}

export function AdminDashboard({
  initialD1Connected,
  initialSeededCount,
  initialTableMissing,
  initialArticles,
  initialLeads,
  initialDynadotConfigured = false,
  initialDynadotSandbox = true,
  initialWebhookConfigured = false,
  initialDomainOrders = [],
  initialDomainEvents = [],
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminModuleTab>("posts");
  const [d1Connected, setD1Connected] = useState(initialD1Connected);
  const [seededCount, setSeededCount] = useState(initialSeededCount);
  const [tableMissing, setTableMissing] = useState(initialTableMissing);
  const [articles, setArticles] = useState<DocArticle[]>(initialArticles);
  const [leads, setLeads] = useState<ReviewLeadRow[]>(initialLeads);
  const [dynadotConfigured, setDynadotConfigured] = useState(initialDynadotConfigured);
  const [dynadotSandbox, setDynadotSandbox] = useState(initialDynadotSandbox);
  const [webhookConfigured, setWebhookConfigured] = useState(initialWebhookConfigured);
  const [domainOrders, setDomainOrders] = useState<DomainOrderRow[]>(initialDomainOrders);
  const [domainEvents, setDomainEvents] = useState<DomainWebhookEventRow[]>(initialDomainEvents);
  const [refreshing, setRefreshing] = useState(false);

  const publishedCount = articles.filter((a) => a.status !== "draft").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const featuredCount = articles.filter((a) => a.featured).length;

  const refreshAll = async () => {
    setRefreshing(true);
    try {
      const [docsRes, domainsRes] = await Promise.all([
        fetch("/api/admin/docs", { cache: "no-store" }),
        fetch("/api/admin/domains", { cache: "no-store" }),
      ]);
      if (docsRes.status === 401 || domainsRes.status === 401) {
        router.refresh();
        return;
      }
      const data = (await docsRes.json()) as {
        ok?: boolean;
        d1Connected?: boolean;
        seededCount?: number;
        tableMissing?: boolean;
        articles?: DocArticle[];
        leads?: ReviewLeadRow[];
      };
      if (docsRes.ok && data.ok) {
        setD1Connected(Boolean(data.d1Connected));
        setSeededCount(data.seededCount ?? 0);
        setTableMissing(data.tableMissing);
        setArticles(data.articles ?? []);
        setLeads(data.leads ?? []);
      }
      if (domainsRes.ok) {
        const dData = (await domainsRes.json()) as {
          ok?: boolean;
          dynadotConfigured?: boolean;
          dynadotSandbox?: boolean;
          webhookConfigured?: boolean;
          orders?: DomainOrderRow[];
          events?: DomainWebhookEventRow[];
        };
        if (dData.ok) {
          setDynadotConfigured(Boolean(dData.dynadotConfigured));
          setDynadotSandbox(Boolean(dData.dynadotSandbox));
          setWebhookConfigured(Boolean(dData.webhookConfigured));
          setDomainOrders(dData.orders ?? []);
          setDomainEvents(dData.events ?? []);
        }
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/us" className="inline-flex items-center transition hover:opacity-90">
              <BrandLogo className="h-[24px] w-auto" />
            </Link>
            <span className="rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f3d587]">
              Control Center
            </span>
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] sm:inline-flex ${
                d1Connected && !tableMissing
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-amber-300/35 bg-amber-300/10 text-amber-200"
              }`}
            >
              <Database className="h-3 w-3" aria-hidden="true" />
              <span>{d1Connected ? "Cloudflare D1 Live" : "D1 Offline"}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-md border border-white/12 px-3 py-1.5 text-xs font-medium text-[#dcdad2] transition hover:border-white/25 hover:text-white sm:inline-flex"
            >
              Open Docs
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 px-3 py-1.5 text-xs font-medium text-[#dcdad2] transition hover:border-white/25 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-8">
        {/* Compact Overview KPIs */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Published Posts
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-white">
              {publishedCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Draft Posts
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#f3d587]">
              {draftCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Featured Lead
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-white">
              {featuredCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Review Leads
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-white">
              {leads.length}
            </p>
          </div>
        </div>

        {/* Extensible Module Navigation */}
        <div className="mt-7 grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav
              aria-label="Admin sections"
              className="space-y-1 rounded-xl border border-white/10 bg-[#111216] p-3"
            >
              <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a69e]">
                Modules
              </p>

              <button
                type="button"
                onClick={() => setActiveTab("posts")}
                aria-current={activeTab === "posts" ? "page" : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                  activeTab === "posts"
                    ? "bg-white/[0.08] text-[#f3d587]"
                    : "text-[#dcdad2] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Docs Posts</span>
                </span>
                <span className="font-mono text-[11px]">{articles.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("leads")}
                aria-current={activeTab === "leads" ? "page" : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                  activeTab === "leads"
                    ? "bg-white/[0.08] text-[#f3d587]"
                    : "text-[#dcdad2] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Inbox className="h-4 w-4" aria-hidden="true" />
                  <span>Review Leads</span>
                </span>
                <span className="font-mono text-[11px]">{leads.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("domains")}
                aria-current={activeTab === "domains" ? "page" : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                  activeTab === "domains"
                    ? "bg-white/[0.08] text-[#f3d587]"
                    : "text-[#dcdad2] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>Domains · Dynadot</span>
                </span>
                <span className="font-mono text-[11px]">{domainOrders.length}</span>
              </button>

              <div className="mt-3 border-t border-white/10 pt-3">
                <div className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-[#8c8a82]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Extensible D1 Workspace</span>
                </div>
              </div>
            </nav>
          </aside>

          <div className="lg:col-span-9">
            {activeTab === "posts" ? (
              <AdminPostsManager
                d1Connected={d1Connected}
                seededCount={seededCount}
                tableMissing={tableMissing}
                articles={articles}
                onRefresh={refreshAll}
              />
            ) : activeTab === "leads" ? (
              <AdminLeadsManager
                d1Connected={d1Connected}
                leads={leads}
                refreshing={refreshing}
                onRefresh={refreshAll}
              />
            ) : (
              <AdminDomainsManager
                d1Connected={d1Connected}
                tableMissing={tableMissing}
                dynadotConfigured={dynadotConfigured}
                dynadotSandbox={dynadotSandbox}
                webhookConfigured={webhookConfigured}
                orders={domainOrders}
                events={domainEvents}
                refreshing={refreshing}
                onRefresh={refreshAll}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
