"use client";

import { ExternalLink, RefreshCw } from "lucide-react";
import type { ReviewLeadRow } from "@/lib/docs-repo";

interface AdminLeadsManagerProps {
  d1Connected: boolean;
  leads: ReviewLeadRow[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
}

export function AdminLeadsManager({
  d1Connected,
  leads,
  refreshing,
  onRefresh,
}: AdminLeadsManagerProps) {
  return (
    <section aria-labelledby="leads-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="leads-heading" className="font-display text-2xl font-semibold text-white">
            Incoming Review Requests
          </h2>
          <p className="mt-1 text-xs text-[#a8a69e]">
            Submissions saved directly to Cloudflare D1 (`review_requests`).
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

      {!d1Connected ? (
        <div className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-6 text-xs text-[#f3d587]">
          Configure Cloudflare D1 environment variables to store and review intake submissions here.
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#111216] p-10 text-center text-sm text-[#a8a69e]">
          No review submissions recorded in D1 yet.
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-xl border border-white/12 bg-[#111216] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {lead.name}
                    </h3>
                    <span className="rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#f3d587]">
                      {lead.spend_tier}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-[#a8a69e]">
                      {lead.event_type === "meeting_scheduled" ? "Meeting Booked" : "Lead Request"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#dcdad2]">
                    {lead.email}
                    <span aria-hidden="true" className="mx-2 text-white/25">
                      ·
                    </span>
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#f3d587] hover:underline"
                    >
                      <span>{lead.website}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </p>
                </div>

                <div className="text-right font-mono text-[11px] text-[#a8a69e]">
                  <p>{new Date(lead.created_at).toLocaleString()}</p>
                  <p className="mt-0.5 text-[10px]">
                    {lead.source_path}
                    {lead.region ? ` · ${lead.region}` : ""}
                  </p>
                </div>
              </div>

              {lead.meeting_slot && (
                <p className="mt-3 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-200">
                  Meeting Slot: <strong>{lead.meeting_slot}</strong>
                  {lead.meeting_timezone ? ` (${lead.meeting_timezone})` : ""}
                </p>
              )}

              {lead.goal && (
                <p className="mt-3 text-xs leading-relaxed text-[#b5b2a8]">{lead.goal}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
