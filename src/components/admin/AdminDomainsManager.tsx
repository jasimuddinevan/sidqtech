"use client";

import { useState } from "react";
import {
  ArrowRightLeft,
  CheckCircle2,
  Copy,
  Globe,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import type { DomainOrderRow, DomainWebhookEventRow } from "@/lib/dynadot-repo";

interface AdminDomainsManagerProps {
  d1Connected: boolean;
  tableMissing?: boolean;
  dynadotConfigured: boolean;
  dynadotSandbox: boolean;
  webhookConfigured: boolean;
  orders: DomainOrderRow[];
  events: DomainWebhookEventRow[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
}

const ORDER_STATUS_STYLE: Record<string, string> = {
  registered: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
  transferred: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
  transfer_pending: "border-sky-400/35 bg-sky-400/10 text-sky-300",
  submitted: "border-sky-400/35 bg-sky-400/10 text-sky-300",
  pending_approval: "border-amber-300/35 bg-amber-300/10 text-[#f3d587]",
  failed: "border-red-400/35 bg-red-500/10 text-red-200",
  cancelled: "border-white/15 bg-white/[0.04] text-[#a8a69e]",
};

export function AdminDomainsManager({
  d1Connected,
  tableMissing,
  dynadotConfigured,
  dynadotSandbox,
  webhookConfigured,
  orders,
  events,
  refreshing,
  onRefresh,
}: AdminDomainsManagerProps) {
  const [actionMode, setActionMode] = useState<"register" | "transfer" | "status">("register");
  const [domainInput, setDomainInput] = useState("");
  const [durationYears, setDurationYears] = useState("1");
  const [authCodeInput, setAuthCodeInput] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submittingDirect, setSubmittingDirect] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const webhookEndpointPath = "/api/domains/webhook";

  const copyWebhookUrl = async () => {
    const full =
      typeof window !== "undefined"
        ? `${window.location.origin}${webhookEndpointPath}`
        : `https://sidqtech.com${webhookEndpointPath}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const runDirectCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = domainInput.trim();
    if (!target) {
      setFeedback({ ok: false, text: "Enter a domain name first." });
      return;
    }

    setSubmittingDirect(true);
    setFeedback(null);
    try {
      let endpoint = "/api/admin/domains/register";
      let payload: Record<string, unknown> = {
        domain: target,
        durationYears: Number(durationYears) || 1,
      };

      if (actionMode === "transfer") {
        endpoint = "/api/admin/domains/transfer";
        payload = { domain: target, authCode: authCodeInput.trim() };
      } else if (actionMode === "status") {
        endpoint = "/api/admin/domains/transfer-status";
        payload = { domain: target, transferType: "transfer_in" };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; result?: Record<string, unknown> };

      if (!res.ok || !data.ok) {
        setFeedback({
          ok: false,
          text: data.error ?? "Dynadot command failed.",
        });
      } else {
        setFeedback({
          ok: true,
          text: `${actionMode.toUpperCase()} completed cleanly for ${target}.`,
        });
        setAuthCodeInput("");
      }
      await onRefresh();
    } catch {
      setFeedback({ ok: false, text: "Network error communicating with Dynadot API handler." });
    } finally {
      setSubmittingDirect(false);
    }
  };

  const executeOrder = async (order: DomainOrderRow, command: "register" | "transfer" | "status") => {
    setBusyId(order.id);
    setFeedback(null);
    try {
      const endpoint =
        command === "register"
          ? "/api/admin/domains/register"
          : command === "transfer"
            ? "/api/admin/domains/transfer"
            : "/api/admin/domains/transfer-status";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, domain: order.domain }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; result?: { transferStatus?: string } };

      if (!res.ok || !data.ok) {
        setFeedback({ ok: false, text: data.error ?? `Failed to run ${command} on ${order.domain}.` });
      } else {
        const extra = data.result?.transferStatus ? ` (Transfer state: ${data.result.transferStatus})` : "";
        setFeedback({ ok: true, text: `Updated ${order.domain} via Dynadot ${command}${extra}.` });
      }
      await onRefresh();
    } catch {
      setFeedback({ ok: false, text: "Network error executing domain order." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-labelledby="domains-admin-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="domains-admin-heading" className="font-display text-2xl font-semibold text-white">
            Dynadot Domains &amp; Webhooks
          </h2>
          <p className="mt-1 text-xs text-[#a8a69e]">
            Execute registrar orders, verify inbound webhook signatures, and inspect transfer states before connecting{" "}
            <span className="font-mono text-[#dcdad2]">dash.sidqtech.com</span>.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/14 px-3.5 py-2 text-xs font-medium text-[#dcdad2] transition hover:border-white/30 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Config & Webhook Readiness Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Registrar API
            </span>
            {dynadotConfigured ? (
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-amber-300" aria-hidden="true" />
            )}
          </div>
          <p className="mt-2 font-mono text-xs font-semibold text-white">
            {dynadotConfigured
              ? dynadotSandbox
                ? "Connected (Sandbox Mode)"
                : "Connected (Live Production)"
              : "Missing DYNADOT_API_KEY"}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Webhook Auth
            </span>
            <Webhook
              className={`h-4 w-4 ${webhookConfigured ? "text-emerald-400" : "text-amber-300"}`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-xs font-semibold text-white">
            {webhookConfigured ? "Bearer + HMAC-SHA256 Ready" : "Missing Webhook Key / Secret"}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111216] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
              Dynadot Webhook URL
            </span>
            <button
              type="button"
              onClick={copyWebhookUrl}
              className="inline-flex items-center gap-1 rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] text-[#f3d587] hover:border-amber-300/45 hover:text-white"
            >
              {copiedWebhook ? <CheckCircle2 className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedWebhook ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <p className="mt-2 truncate font-mono text-xs text-[#dcdad2]">
            {webhookEndpointPath}
          </p>
        </div>
      </div>

      {(!d1Connected || tableMissing) && (
        <div className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 text-xs text-[#f3d587]">
          Run <code className="font-mono text-white">npm run db:init</code> with live Cloudflare D1 credentials so domain orders and webhooks persist in D1.
        </div>
      )}

      {/* Direct Operator Registrar Console */}
      <div className="rounded-2xl border border-white/12 bg-[#111216] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Direct Dynadot Command Runner
            </h3>
            <p className="mt-0.5 text-[11px] text-[#a8a69e]">
              Server IP must be allowlisted under Dynadot Tools &gt; API. Live calls bill your Dynadot balance unless{" "}
              <code className="font-mono text-[#dcdad2]">DYNADOT_SANDBOX=true</code>.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-white/12 bg-[#09090b] p-1 text-xs">
            {(["register", "transfer", "status"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setActionMode(mode)}
                className={`rounded-md px-3 py-1.5 font-mono text-[11px] capitalize transition ${
                  actionMode === mode
                    ? "bg-white text-[#050508] font-semibold"
                    : "text-[#b5b2a8] hover:text-white"
                }`}
              >
                {mode === "status" ? "Transfer Status" : mode}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={runDirectCommand} className="mt-4 grid gap-4 sm:grid-cols-12 sm:items-end">
          <div className={actionMode === "register" ? "sm:col-span-6" : actionMode === "transfer" ? "sm:col-span-4" : "sm:col-span-8"}>
            <label htmlFor="admin-dynadot-domain" className="block text-xs font-medium text-[#dcdad2]">
              Domain Name
            </label>
            <input
              id="admin-dynadot-domain"
              name="domain"
              type="text"
              required
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="example.com"
              className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
            />
          </div>

          {actionMode === "register" && (
            <div className="sm:col-span-2">
              <label htmlFor="admin-dynadot-years" className="block text-xs font-medium text-[#dcdad2]">
                Years
              </label>
              <select
                id="admin-dynadot-years"
                name="durationYears"
                value={durationYears}
                onChange={(e) => setDurationYears(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/14 bg-[#09090b] px-3 py-2.5 font-mono text-xs text-white focus:border-[#f3d587]/60 focus:outline-none"
              >
                {[1, 2, 3, 5, 10].map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr} yr
                  </option>
                ))}
              </select>
            </div>
          )}

          {actionMode === "transfer" && (
            <div className="sm:col-span-4">
              <label htmlFor="admin-dynadot-auth" className="block text-xs font-medium text-[#dcdad2]">
                EPP / Auth Code
              </label>
              <input
                id="admin-dynadot-auth"
                name="authCode"
                type="password"
                required
                autoComplete="off"
                value={authCodeInput}
                onChange={(e) => setAuthCodeInput(e.target.value)}
                placeholder="EPP authorization secret"
                className="mt-1.5 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none"
              />
            </div>
          )}

          <div className="sm:col-span-4">
            <button
              type="submit"
              disabled={submittingDirect || !dynadotConfigured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submittingDirect ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Executing...</span>
                </>
              ) : actionMode === "register" ? (
                <>
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Execute Register</span>
                </>
              ) : actionMode === "transfer" ? (
                <>
                  <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Transfer</span>
                </>
              ) : (
                <span>Check Transfer Status</span>
              )}
            </button>
          </div>
        </form>

        <div aria-live="polite" className="mt-3">
          {feedback && (
            <p
              className={`rounded-lg border px-3.5 py-2 text-xs ${
                feedback.ok
                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                  : "border-red-400/35 bg-red-500/10 text-red-200"
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>

      {/* Domain Orders Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">
            Domain Orders ({orders.length})
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
            table: domain_orders
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#111216] p-8 text-center text-xs text-[#a8a69e]">
            No domain registration or transfer orders recorded yet.
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-white/12 bg-[#111216] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-semibold text-white">
                      {order.domain}
                    </span>
                    <span className="rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] uppercase text-[#dcdad2]">
                      {order.order_type}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        ORDER_STATUS_STYLE[order.status] ?? "border-white/15 text-[#dcdad2]"
                      }`}
                    >
                      {order.status}
                    </span>
                    {order.quoted_price && (
                      <span className="font-mono text-[11px] text-[#f3d587]">
                        {order.quoted_price} {order.currency}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-[#a8a69e]">
                    {order.customer_name} ({order.customer_email}) · {order.duration_years} yr · source:{" "}
                    <span className="font-mono text-[#dcdad2]">{order.source}</span>
                    {order.dynadot_order_id ? ` · Dynadot Order #${order.dynadot_order_id}` : ""}
                  </p>

                  {order.dynadot_error && (
                    <p className="mt-2 rounded border border-red-400/25 bg-red-500/10 px-3 py-1.5 font-mono text-[11px] text-red-200">
                      {order.dynadot_error}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.order_type === "register" &&
                    (order.status === "pending_approval" || order.status === "failed") && (
                      <button
                        type="button"
                        disabled={busyId === order.id || !dynadotConfigured}
                        onClick={() => executeOrder(order, "register")}
                        className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:opacity-50"
                      >
                        {busyId === order.id ? "Processing..." : "Approve & Register"}
                      </button>
                    )}

                  {order.order_type === "transfer" &&
                    (order.status === "pending_approval" || order.status === "failed") &&
                    order.has_auth_code && (
                      <button
                        type="button"
                        disabled={busyId === order.id || !dynadotConfigured}
                        onClick={() => executeOrder(order, "transfer")}
                        className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 disabled:opacity-50"
                      >
                        {busyId === order.id ? "Submitting..." : "Submit Transfer"}
                      </button>
                    )}

                  {order.order_type === "transfer" &&
                    (order.status === "transfer_pending" || order.status === "submitted") && (
                      <button
                        type="button"
                        disabled={busyId === order.id || !dynadotConfigured}
                        onClick={() => executeOrder(order, "status")}
                        className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#f3d587] transition hover:border-amber-300/45 hover:text-white disabled:opacity-50"
                      >
                        {busyId === order.id ? "Syncing..." : "Sync Transfer Status"}
                      </button>
                    )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Webhook Events Log */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">
            Incoming Webhook Events ({events.length})
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
            table: domain_webhook_events
          </span>
        </div>

        {events.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#111216] p-8 text-center text-xs text-[#a8a69e]">
            No Dynadot webhooks received yet. Set{" "}
            <code className="font-mono text-[#dcdad2]">https://sidqtech.com/api/domains/webhook</code> in Dynadot Tools &gt; API.
          </div>
        ) : (
          events.map((evt) => (
            <div
              key={evt.id}
              className="rounded-xl border border-white/12 bg-[#111216] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-white">
                    {evt.event_type}
                  </span>
                  {evt.domain && (
                    <span className="font-mono text-xs text-[#f3d587]">{evt.domain}</span>
                  )}
                  {evt.action && (
                    <span className="rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] text-[#dcdad2]">
                      {evt.action}
                    </span>
                  )}
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                      evt.signature_valid && evt.bearer_valid
                        ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                        : "border-red-400/35 bg-red-500/10 text-red-200"
                    }`}
                  >
                    {evt.signature_valid && evt.bearer_valid ? "HMAC Verified" : "Auth Failed"}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#8c8a82]">
                  {evt.received_at}
                </span>
              </div>
              <pre className="mt-2.5 overflow-x-auto rounded-lg border border-white/10 bg-[#09090b] p-3 font-mono text-[11px] text-[#b5b2a8]">
                {evt.payload_json}
              </pre>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
