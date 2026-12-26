"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, ShieldCheck, X } from "lucide-react";

interface AuditFormProps {
  compact?: boolean;
  onSubmitted?: () => void;
}

export function AuditForm({ compact = false, onSubmitted }: AuditFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [spend, setSpend] = useState("$15k – $50k / mo");
  const [goal, setGoal] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    onSubmitted?.();
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold text-white">
          Request Received
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
          Thanks, <span className="font-medium text-white">{name || "there"}</span>. We will review
          your account details and follow up at{" "}
          <span className="font-medium text-white">{email}</span> within one business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setGoal("");
          }}
          className="mt-5 text-xs font-medium text-slate-300 underline underline-offset-4 hover:text-white"
        >
          Submit another brand
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}>
        <div>
          <label
            htmlFor={`audit-name-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
          >
            Full Name
          </label>
          <input
            id={`audit-name-${compact ? "m" : "s"}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Carter"
            className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          />
        </div>

        <div>
          <label
            htmlFor={`audit-email-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
          >
            Work Email
          </label>
          <input
            id={`audit-email-${compact ? "m" : "s"}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@brand.com"
            className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`audit-site-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
          >
            Website URL
          </label>
          <input
            id={`audit-site-${compact ? "m" : "s"}`}
            type="url"
            required
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://yourbrand.com"
            className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          />
        </div>

        <div>
          <label
            htmlFor={`audit-spend-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
          >
            Monthly Meta Spend
          </label>
          <select
            id={`audit-spend-${compact ? "m" : "s"}`}
            value={spend}
            onChange={(e) => setSpend(e.target.value)}
            className="w-full rounded-md border border-white/12 bg-[#0d0f1a] px-3.5 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          >
            <option value="Under $10k / mo">Under $10k / mo</option>
            <option value="$15k – $50k / mo">$15k – $50k / mo</option>
            <option value="$50k – $150k / mo">$50k – $150k / mo</option>
            <option value="$150k+ / mo">$150k+ / mo</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={`audit-goal-${compact ? "m" : "s"}`}
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
        >
          Biggest Growth Bottleneck
        </label>
        <textarea
          id={`audit-goal-${compact ? "m" : "s"}`}
          rows={compact ? 2 : 3}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="Rising CPA, creative fatigue, tracking loss, or post-click conversion drop-off"
          className="w-full resize-none rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
        />
      </div>

      <button
        type="submit"
        className="group flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span>Request Account Review</span>
        <ArrowUpRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span>Confidential review delivered within one business day.</span>
      </p>
    </form>
  );
}

interface AuditModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuditModal({ open, onClose }: AuditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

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
      if (pressedOutside && isOutside(e)) dialog.close();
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
      aria-labelledby="audit-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
      className="case-modal"
      style={{ width: "min(94dvw, 38rem)" }}
    >
      <div className="p-6 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h1 id="audit-modal-title" className="font-display text-2xl font-semibold text-white">
              Request an Account Review
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Share your site and monthly spend range. We respond within one business day.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/12 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <AuditForm compact />
      </div>
    </dialog>
  );
}
