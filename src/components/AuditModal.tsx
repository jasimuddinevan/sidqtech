"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe2,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { SITE } from "@/lib/site-config";

const SPEND_TIERS = [
  "Under $10k / mo",
  "$10k – $15k / mo",
  "$15k – $50k / mo",
  "$50k – $150k / mo",
  "$150k+ / mo",
] as const;

const MEETING_TIME_SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "1:30 PM",
  "3:00 PM",
  "4:30 PM",
  "6:00 PM",
] as const;

interface WeekdayOption {
  id: string;
  weekday: string;
  dateLabel: string;
  fullLabel: string;
}

const subscribeNoop = () => () => {};

function getClientDateAndTzSnapshot(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return `${yyyy}-${mm}-${dd}|${tz}`;
}

function getServerDateAndTzSnapshot(): string {
  return "1970-01-01|UTC";
}

function buildUpcomingWeekdays(dateKey: string): WeekdayOption[] {
  const [yStr, mStr, dStr] = dateKey.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!y || !m || !d || y === 1970) {
    return [
      { id: "slot-1", weekday: "Mon", dateLabel: "Next", fullLabel: "Next Business Day" },
      { id: "slot-2", weekday: "Tue", dateLabel: "+1d", fullLabel: "Business Day 2" },
      { id: "slot-3", weekday: "Wed", dateLabel: "+2d", fullLabel: "Business Day 3" },
      { id: "slot-4", weekday: "Thu", dateLabel: "+3d", fullLabel: "Business Day 4" },
    ];
  }

  const options: WeekdayOption[] = [];
  const cursor = new Date(y, m - 1, d, 12, 0, 0);
  const weekdayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

  let guard = 0;
  while (options.length < 4 && guard < 14) {
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    const weekday = weekdayFmt.format(cursor);
    const dateLabel = dateFmt.format(cursor);
    options.push({
      id: `${cursor.getFullYear()}-${cursor.getMonth() + 1}-${cursor.getDate()}`,
      weekday,
      dateLabel,
      fullLabel: `${weekday}, ${dateLabel}`,
    });
  }
  return options;
}

function buildCalendlyHref(baseUrl: string | undefined, name: string, email: string): string | null {
  const trimmed = baseUrl?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (name.trim()) parsed.searchParams.set("name", name.trim());
    if (email.trim()) parsed.searchParams.set("email", email.trim());
    return parsed.toString();
  } catch {
    return null;
  }
}

interface AuditFormProps {
  compact?: boolean;
  enableScheduling?: boolean;
  onSubmitted?: () => void;
  onStepChange?: (step: "details" | "schedule" | "confirmed") => void;
  onCompleted?: () => void;
  onCloseModal?: () => void;
  ctaLabel?: string;
  websiteLabel?: string;
  websitePlaceholder?: string;
  contextLabel?: string;
  contextOptions?: readonly string[];
  goalLabel?: string;
  goalPlaceholder?: string;
  confidentialNote?: string;
  initialWebsite?: string;
  initialGoal?: string;
}

export function AuditForm({
  compact = false,
  enableScheduling = false,
  onSubmitted,
  onStepChange,
  onCompleted,
  onCloseModal,
  ctaLabel = "Get free review",
  websiteLabel = "Website URL",
  websitePlaceholder = "https://yourbrand.com",
  contextLabel = "Monthly Meta Spend",
  contextOptions = SPEND_TIERS,
  goalLabel = "Biggest Growth Bottleneck",
  goalPlaceholder = "Rising CPA, creative fatigue, tracking loss, or post-click conversion drop-off",
  confidentialNote = "Confidential review delivered within one business day.",
  initialWebsite = "",
  initialGoal = "",
}: AuditFormProps) {
  const reducedMotion = useReducedMotion();
  const dateAndTzSnapshot = useSyncExternalStore(
    subscribeNoop,
    getClientDateAndTzSnapshot,
    getServerDateAndTzSnapshot
  );
  const [dateKey, detectedTimezone] = dateAndTzSnapshot.split("|");
  const weekdayOptions = useMemo(() => buildUpcomingWeekdays(dateKey), [dateKey]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(initialWebsite);
  const [spend, setSpend] = useState<string>(contextOptions[2] ?? contextOptions[0] ?? "$15k – $50k / mo");
  const [goal, setGoal] = useState(initialGoal);
  const [companyFax, setCompanyFax] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [step, setStep] = useState<"details" | "schedule" | "confirmed">("details");
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedTime, setSelectedTime] = useState<string>(MEETING_TIME_SLOTS[1]);
  const [bookedSlot, setBookedSlot] = useState<string | null>(null);

  const goToStep = (next: "details" | "schedule" | "confirmed") => {
    setStep(next);
    onStepChange?.(next);
  };

  const scheduleHeadingRef = useRef<HTMLHeadingElement>(null);
  const calendlyHref = buildCalendlyHref(process.env.NEXT_PUBLIC_CALENDLY_URL, name, email);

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

      onSubmitted?.();
      if (enableScheduling) {
        setBookingError(null);
        setBookedSlot(null);
        goToStep("schedule");
      } else {
        goToStep("confirmed");
        onCompleted?.();
      }
    } catch {
      setErrorMsg(
        `Network error while sending your request. Please check your connection or email ${SITE.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmMeeting = async () => {
    const day = weekdayOptions[selectedDayIndex] ?? weekdayOptions[0];
    const slotLabel = `${day.fullLabel} at ${selectedTime}`;
    setBookingError(null);
    setBookingSubmitting(true);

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
          meetingSlot: slotLabel,
          meetingTimezone: detectedTimezone,
          source: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setBookingError(
          payload.error ??
            `Could not confirm that slot right now. Your inquiry is saved—feel free to skip or email ${SITE.email}.`
        );
        return;
      }

      setBookedSlot(slotLabel);
      goToStep("confirmed");
      onCompleted?.();
    } catch {
      setBookingError(
        `Connection interrupted while booking your slot. Your details are already captured—you can retry or skip below.`
      );
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleSkipMeeting = () => {
    setBookedSlot(null);
    goToStep("confirmed");
    onCompleted?.();
  };

  const handleReset = () => {
    goToStep("details");
    setErrorMsg(null);
    setBookingError(null);
    setBookedSlot(null);
    setGoal("");
  };

  const stageMotion = reducedMotion
    ? {
        initial: { opacity: 0.99 },
        animate: { opacity: 1 },
        exit: { opacity: 0.99 },
        transition: { duration: 0.08 },
      }
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === "schedule" && (
        <motion.div
          key="schedule-step"
          {...stageMotion}
          onAnimationComplete={() => scheduleHeadingRef.current?.focus({ preventScroll: true })}
          className="space-y-5"
        >
          <div role="status" aria-live="polite" className="sr-only">
            Details received. You can optionally pick a 20-minute walkthrough time or skip below.
          </div>

          <div className="space-y-4 rounded-xl border border-white/12 bg-white/[0.03] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#f3d587]" aria-hidden="true" />
                <h3
                  ref={scheduleHeadingRef}
                  tabIndex={-1}
                  className="font-display text-base font-semibold text-white focus:outline-none"
                >
                  Select an Optional Meeting Time
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-stone-300">
                <Globe2 className="h-3 w-3 text-[#f3d587]" aria-hidden="true" />
                <span>{detectedTimezone}</span>
              </span>
            </div>

            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-stone-400">
                Upcoming Business Day
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {weekdayOptions.map((day, idx) => {
                  const selected = idx === selectedDayIndex;
                  return (
                    <button
                      key={day.id}
                      type="button"
                      disabled={bookingSubmitting}
                      aria-pressed={selected}
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`flex flex-col items-start rounded-md border px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-60 ${
                        selected
                          ? "preserve-light border-amber-300 bg-white text-[#050508] shadow-sm"
                          : "border-white/12 bg-white/[0.04] text-stone-300 hover:border-white/25 hover:bg-white/[0.08]"
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider ${
                          selected ? "text-[#050508]/70" : "text-stone-400"
                        }`}
                      >
                        {day.weekday}
                      </span>
                      <span className="mt-0.5 text-sm font-semibold">{day.dateLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-stone-400">
                20-Minute Briefing Slot
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MEETING_TIME_SLOTS.map((slot) => {
                  const selected = slot === selectedTime;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={bookingSubmitting}
                      aria-pressed={selected}
                      onClick={() => setSelectedTime(slot)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-60 ${
                        selected
                          ? "preserve-light border-amber-300 bg-white text-[#050508] shadow-sm"
                          : "border-white/12 bg-white/[0.04] text-stone-300 hover:border-white/25 hover:bg-white/[0.08]"
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{slot}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {calendlyHref && (
              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="text-stone-400">Prefer your own calendar view?</span>
                <a
                  href={calendlyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#f3d587] underline underline-offset-4 hover:text-white"
                >
                  <span>Open Calendly</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {bookingError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-[#dca59e]/40 bg-[#9c4a42]/12 px-3.5 py-3 text-xs leading-relaxed text-[#f0d3cf]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]" aria-hidden="true" />
              <span>{bookingError}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={bookingSubmitting}
              onClick={handleSkipMeeting}
              className="inline-flex items-center justify-center rounded-md border border-white/12 bg-white/[0.04] px-5 py-3 text-xs font-medium text-stone-300 transition hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-60"
            >
              Skip meeting for now
            </button>
            <button
              type="button"
              disabled={bookingSubmitting}
              onClick={handleConfirmMeeting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#050508] transition hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {bookingSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Reserving slot...</span>
                </>
              ) : (
                <span>Confirm Meeting Time</span>
              )}
            </button>
          </div>
        </motion.div>
      )}

      {step === "confirmed" && (
        <motion.div
          key="confirmed-step"
          {...stageMotion}
          className="rounded-xl border border-amber-300/35 bg-amber-300/10 p-6 text-center sm:p-8"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/15 text-[#f3d587]">
            {bookedSlot ? (
              <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h3 className="mt-4 font-display text-xl font-semibold text-white">
            {bookedSlot ? "Review & Walkthrough Requested" : "Request Received"}
          </h3>
          {bookedSlot ? (
            <div className="mx-auto mt-3 max-w-md space-y-2 text-sm leading-relaxed text-[#dbd9d1]">
              <p>
                Thanks, <span className="font-medium text-white">{name || "there"}</span>. Your
                requested time slot is recorded:
              </p>
              <p className="inline-flex items-center gap-2 rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2 font-mono text-xs text-[#f3d587]">
                <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {bookedSlot} ({detectedTimezone})
                </span>
              </p>
              <p className="text-xs text-stone-300">
                Calendar confirmation and prep notes will be sent to{" "}
                <span className="font-medium text-white">{email}</span>.
              </p>
            </div>
          ) : (
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#dbd9d1]">
              Thanks, <span className="font-medium text-white">{name || "there"}</span>. We will review
              your account details and follow up at{" "}
              <span className="font-medium text-white">{email}</span> within one business day.
            </p>
          )}
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {onCloseModal && (
              <button
                type="button"
                onClick={onCloseModal}
                className="inline-flex items-center justify-center rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#050508] transition hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                Done
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-[#d8d6ce] underline underline-offset-4 hover:text-white"
            >
              Submit another request
            </button>
          </div>
        </motion.div>
      )}

      {step === "details" && (
        <motion.form
          key="details-step"
          {...stageMotion}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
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
                autoFocus={compact}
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
        </motion.form>
      )}
    </AnimatePresence>
  );
}

interface AuditModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  formProps?: Omit<
    AuditFormProps,
    "compact" | "onSubmitted" | "onStepChange" | "onCompleted" | "onCloseModal"
  >;
}

export function AuditModal({
  open,
  onClose,
  title = "Request an Account Review",
  subtitle = "Share your site and monthly spend range. We respond within one business day.",
  formProps,
}: AuditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const completedRef = useRef(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [activeStep, setActiveStep] = useState<"details" | "schedule" | "confirmed">("details");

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
        if (completedRef.current) {
          completedRef.current = false;
          setSessionKey((k) => k + 1);
          setActiveStep("details");
        }
        onClose();
      }}
      className="case-modal"
      style={{ width: "min(94dvw, 41rem)" }}
    >
      <div className="p-6 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="audit-modal-title" className="font-display text-2xl font-semibold text-white">
              {title}
            </h2>
            {activeStep === "details" && subtitle && (
              <p className="mt-1 text-xs text-stone-400">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <AuditForm
          key={sessionKey}
          compact
          enableScheduling
          onStepChange={setActiveStep}
          onCompleted={() => {
            completedRef.current = true;
          }}
          onCloseModal={() => dialogRef.current?.close()}
          {...formProps}
        />
      </div>
    </dialog>
  );
}
