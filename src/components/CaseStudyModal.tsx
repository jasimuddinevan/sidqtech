"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Play, X } from "lucide-react";
import type { CaseStudy } from "@/lib/site-config";

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onBookAudit: () => void;
}

export function CaseStudyModal({ study, onClose, onBookAudit }: CaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (study) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [study]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="case-study-modal-title"
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
      className="case-modal"
    >
      {study && (
        <div className="flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                {study.industry}
              </p>
              <h1
                id="case-study-modal-title"
                className="mt-1 font-display text-2xl font-semibold text-white"
              >
                {study.client}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close case study dialog"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/12 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="max-h-[75dvh] overflow-y-auto p-6">
            {/* Video area */}
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#05060b]">
              {study.videoUrl ? (
                <iframe
                  src={study.videoUrl}
                  title={`${study.client} case study video`}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <Image
                    src={study.imageUrl}
                    alt={study.client}
                    fill
                    sizes="(max-width: 768px) 94vw, 840px"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#09090b]/68 backdrop-blur-[2px]"
                  />
                  <div className="photo-overlay relative z-10 flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/12 shadow-[0_8px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
                      <Play className="ml-1 h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                    <p className="mt-4 font-display text-lg font-medium text-white">
                      Recorded Account Review ({study.duration})
                    </p>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-stone-200">
                      Full walkthrough covering media structure, creative test results, and tracked
                      margin performance is shared privately during your strategy call.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Key KPI Row */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-amber-300/25 bg-amber-300/10 p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-200">
                  {study.metricLabel}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-white">
                  {study.metricValue}
                </p>
              </div>
              {study.secondaryMetrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-white/8 bg-white/[0.03] p-3.5"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {m.label}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-white">{m.value}</p>
                </div>
              ))}
            </div>

            {/* Breakdown */}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-white/8 bg-white/[0.025] p-4">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                  Constraint
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{study.challenge}</p>
              </div>
              <div className="rounded-lg border border-white/8 bg-white/[0.025] p-4">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                  Execution
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{study.solution}</p>
              </div>
              <div className="rounded-lg border border-white/8 bg-white/[0.025] p-4">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                  Result
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{study.outcome}</p>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-300">
                Interested in a similar diagnostic on your own account?
              </p>
              <button
                type="button"
                onClick={() => {
                  dialogRef.current?.close();
                  onBookAudit();
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#050508] transition hover:bg-slate-200"
              >
                <span>Request Account Review</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
