"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { SITE } from "@/lib/site-config";

const SPEND_TIERS = [
  "Under $10k / mo",
  "$10k – $15k / mo",
  "$15k – $50k / mo",
  "$50k – $150k / mo",
  "$150k+ / mo",
] as const;

const TIMELINE_24H = [
  {
    step: "01",
    title: "Signal & Spend Audit",
    detail: "Senior leads review your funnel speed, tracking surface, and visible ad waste.",
  },
  {
    step: "02",
    title: "Priority Fix Memo",
    detail: "You get a crisp diagnostic outlining the top 3 constraints and realistic headroom.",
  },
  {
    step: "03",
    title: "Optional 20-Min Walkthrough",
    detail: "No hard pitch—discuss execution only if the numbers make commercial sense.",
  },
] as const;

/**
 * 2-Step Guided Conversational Review Form:
 * Cuts form friction by asking low-effort qualifiers (URL + spend chips) first,
 * then contact details — posts to the exact existing POST /api/review webhook route.
 */
export function GuidedReviewForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [website, setWebsite] = useState("");
  const [spend, setSpend] = useState<string>("$15k – $50k / mo");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState("");
  const [companyFax, setCompanyFax] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!website.trim()) {
      setErrorMsg("Please enter your website URL to continue.");
      return;
    }
    setStep(2);
  };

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
            `Unable to send your request right now. Please email ${SITE.email}.`
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg(
        `Network error while sending. Please check your connection or email ${SITE.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left: 24-Hour Next-Steps Rail */}
      <div className="lg:col-span-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
          What Happens Next
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
          Ready to see where real margin is hiding?
        </h2>

        <div className="mt-9 space-y-6 border-l border-white/12 pl-6">
          {TIMELINE_24H.map((item) => (
            <div key={item.step} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#f3d587] bg-[#0b0c0f]"
              />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                Step {item.step}
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-white">{item.title}</p>
              <p className="mt-1 text-sm leading-[1.6] text-[#c8c5bc]">{item.detail}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs text-[#b5b2a8]">
          Prefer email directly?{" "}
          <a
            href={`mailto:${SITE.email}`}
            className="font-medium text-[#f3d587] underline underline-offset-4 hover:text-white"
          >
            {SITE.email}
          </a>
        </p>
      </div>

      {/* Right: 2-Step Guided Form Stage */}
      <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#101116] p-6 sm:p-8 lg:col-span-7">
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-amber-300/35 bg-amber-300/10 p-6 text-center sm:p-8"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/15 text-[#f3d587]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-semibold text-white">
              Request Received
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#dbd9d1]">
              Thanks, <span className="font-medium text-white">{name || "there"}</span>. We will
              review <span className="font-medium text-white">{website}</span> and reply to{" "}
              <span className="font-medium text-white">{email}</span> within one business day.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setStep(1);
                setGoal("");
                setErrorMsg(null);
              }}
              className="mt-5 text-xs font-medium text-[#d8d6ce] underline underline-offset-4 hover:text-white"
            >
              Submit another brand
            </button>
          </motion.div>
        ) : (
          <div>
            {/* Progress Bar */}
            <div className="mb-6 flex items-center justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                Step 0{step} / 02 · {step === 1 ? "Your Brand" : "Where to Send"}
              </span>
              <div className="h-[3px] w-28 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  animate={{ width: step === 1 ? "50%" : "100%" }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[#f3d587]"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.form
                  key="step-1"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleNext}
                  className="space-y-6"
                >
                  <div>
                    <label
                      htmlFor="guided-website"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
                    >
                      Website URL
                    </label>
                    <input
                      id="guided-website"
                      type="url"
                      required
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourbrand.com"
                      className="w-full rounded-md border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20"
                    />
                  </div>

                  <div>
                    <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-stone-300">
                      Current Monthly Meta Spend
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {SPEND_TIERS.map((tier) => {
                        const active = spend === tier;
                        return (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => setSpend(tier)}
                            className={`rounded-md border px-4 py-2.5 text-left text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                              active
                                ? "preserve-light border-[#f3d587]/65 bg-[#f3d587]/15 text-[#f3d587]"
                                : "border-white/12 bg-white/[0.03] text-stone-300 hover:border-white/25 hover:text-white"
                            }`}
                          >
                            {tier}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-md border border-[#dca59e]/40 bg-[#9c4a42]/12 px-3.5 py-3 text-xs text-[#f0d3cf]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="group flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>Continue to details</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="step-2"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 14 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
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

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs text-stone-300">
                    <span className="truncate font-mono text-[11px]">
                      {website} · {spend}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#f3d587] hover:text-white"
                    >
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="guided-name"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
                      >
                        Full Name
                      </label>
                      <input
                        id="guided-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        disabled={submitting}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Carter"
                        className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="guided-email"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
                      >
                        Work Email
                      </label>
                      <input
                        id="guided-email"
                        type="email"
                        required
                        maxLength={200}
                        disabled={submitting}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@brand.com"
                        className="w-full rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="guided-goal"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-stone-300"
                    >
                      Biggest Bottleneck (Optional)
                    </label>
                    <textarea
                      id="guided-goal"
                      rows={3}
                      maxLength={1500}
                      disabled={submitting}
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder="Rising CPA, signal loss, technical SEO, or landing page conversion"
                      className="w-full resize-none rounded-md border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20 disabled:opacity-60"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-md border border-[#dca59e]/40 bg-[#9c4a42]/12 px-3.5 py-3 text-xs text-[#f0d3cf]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending request...</span>
                      </>
                    ) : (
                      <>
                        <span>Get free review</span>
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-stone-400">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Confidential review delivered within one business day.</span>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
