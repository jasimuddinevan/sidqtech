"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";
import { SITE } from "@/lib/site-config";

const SPEND_TIERS = [
  "Under $10k / mo",
  "$10k – $15k / mo",
  "$15k – $50k / mo",
  "$50k – $150k / mo",
  "$150k+ / mo",
] as const;

interface AuditFormProps {
  compact?: boolean;
  onSubmitted?: () => void;
  ctaLabel?: string;
  websiteLabel?: string;
  websitePlaceholder?: string;
  contextLabel?: string;
  contextOptions?: readonly string[];
  goalLabel?: string;
  goalPlaceholder?: string;
  confidentialNote?: string;
}

export function AuditForm({
  compact = false,
  onSubmitted,
  ctaLabel = "Get free review",
  websiteLabel = "Website URL",
  websitePlaceholder = "https://yourbrand.com",
  contextLabel = "Monthly Meta Spend",
  contextOptions = SPEND_TIERS,
  goalLabel = "Biggest Growth Bottleneck",
  goalPlaceholder = "Rising CPA, creative fatigue, tracking loss, or post-click conversion drop-off",
  confidentialNote = "Confidential review delivered within one business day.",
}: AuditFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [spend, setSpend] = useState<string>(contextOptions[2] ?? contextOptions[0] ?? "$15k – $50k / mo");
  const [goal, setGoal] = useState("");
  const [companyFax, setCompanyFax] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          website,
          spend,
          goal,
          companyFax,
          source: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setErrorMsg(
          payload.error ??
            `Unable to send your request right now. Please try again or email ${SITE.email}.`
        );
        return;
      }

      setSubmitted(true);
      onSubmitted?.();
    } catch {
      setErrorMsg(
        `Network error while sending your request. Please check your connection or email ${SITE.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-amber-300/35 bg-amber-300/10 p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/15 text-[#f3d587]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold text-white">
          Request Received
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#dbd9d1]">
          Thanks, <span className="font-medium text-white">{name || "there"}</span>. We will review
          your account details and follow up at{" "}
          <span className="font-medium text-white">{email}</span> within one business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setErrorMsg(null);
            setGoal("");
          }}
          className="mt-5 text-xs font-medium text-[#d8d6ce] underline underline-offset-4 hover:text-white"
        >
          Submit another brand
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Hidden anti-spam honeypot field */}
      <input
        type="text"
        name="companyFax"
        value={companyFax}
        onChange={(e) => setCompanyFax(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`audit-name-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
          >
            Full Name
          </label>
          <input
            id={`audit-name-${compact ? "m" : "s"}`}
            type="text"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            disabled={submitting}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Carter"
            className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor={`audit-email-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
          >
            Work Email
          </label>
          <input
            id={`audit-email-${compact ? "m" : "s"}`}
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            disabled={submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@brand.com"
            className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`audit-site-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
          >
            {websiteLabel}
          </label>
          <input
            id={`audit-site-${compact ? "m" : "s"}`}
            type="url"
            required
            maxLength={300}
            autoComplete="url"
            disabled={submitting}
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder={websitePlaceholder}
            className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor={`audit-spend-${compact ? "m" : "s"}`}
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
          >
            {contextLabel}
          </label>
          <select
            id={`audit-spend-${compact ? "m" : "s"}`}
            disabled={submitting}
            value={spend}
            onChange={(e) => setSpend(e.target.value)}
            className="w-full rounded-md border border-white/12 bg-[#111216] px-3.5 py-2.5 text-sm text-white focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
          >
            {contextOptions.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={`audit-goal-${compact ? "m" : "s"}`}
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
        >
          {goalLabel}
        </label>
        <textarea
          id={`audit-goal-${compact ? "m" : "s"}`}
          rows={compact ? 2 : 3}
          maxLength={1500}
          disabled={submitting}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder={goalPlaceholder}
          className="w-full resize-none rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-[#dca59e]/40 bg-[#9c4a42]/12 px-3.5 py-3 text-xs leading-relaxed text-[#f0d3cf]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]" aria-hidden="true" />
          <span>
            {errorMsg}{" "}
            {!errorMsg.includes(SITE.email) && (
              <a
                href={`mailto:${SITE.email}`}
                className="font-medium underline underline-offset-4 hover:text-white"
              >
                Email {SITE.email}
              </a>
            )}
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending request...</span>
          </>
        ) : (
          <span>{ctaLabel}</span>
        )}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-stone-400">
        <ShieldCheck className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
        <span>{confidentialNote}</span>
      </p>
    </form>
  );
}

interface AuditModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  formProps?: Omit<AuditFormProps, "compact" | "onSubmitted">;
}

export function AuditModal({
  open,
  onClose,
  title = "Request an Account Review",
  subtitle = "Share your site and monthly spend range. We respond within one business day.",
  formProps,
}: AuditModalProps) {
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
            <h2 id="audit-modal-title" className="font-display text-2xl font-semibold text-white">
              {title}
            </h2>
            <p className="mt-1 text-xs text-stone-400">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/12 bg-white/5 text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <AuditForm compact {...formProps} />
      </div>
    </dialog>
  );
}
