import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.legalName} handles inquiries, account review submissions, and website telemetry.`,
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "Information We Collect",
    body: `When you request a free account review through ${SITE.name}, we collect the contact and business details you submit: your full name, work email address, website URL, approximate monthly Meta ad spend range, and any bottleneck notes you choose to share.`,
  },
  {
    title: "How We Use Your Information",
    body: "We use submitted information strictly to prepare your requested account review, reply to your inquiry, and communicate about potential or active client engagements. We do not sell, rent, or trade your personal or business contact details to third parties.",
  },
  {
    title: "Storage, Processing & Security",
    body: "Review requests are transmitted over encrypted HTTPS connections to our internal lead intake workflow. Access is restricted to senior operators reviewing your request. Because no internet transmission is completely immune to risk, please avoid submitting passwords, payment details, or sensitive customer data through our web forms.",
  },
  {
    title: "Preferences & Local Storage",
    body: `We store minimal browser preferences locally—such as your selected light or dark display mode and regional routing preference—to deliver a consistent experience across visits. These values do not track you across third-party websites.`,
  },
  {
    title: "Your Rights & Requests",
    body: `You may request access to, correction of, or deletion of any contact details you have shared with us at any time by emailing ${SITE.email}. We respond to privacy requests within five business days.`,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <SiteHeader region="us" />

      <main className="mx-auto max-w-3xl px-5 pt-32 pb-24 sm:px-6 lg:px-8">
        <Link
          href="/us"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f3d587] transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a8a69e]">
          Effective 2026 · {SITE.legalName}
        </p>

        <p className="mt-6 text-base leading-[1.72] text-[#dbd9d1]">
          {SITE.legalName} ({SITE.name}) respects the confidentiality of every brand that reaches
          out to us. This policy explains what we collect when you use {SITE.domain} and how that
          information is handled.
        </p>

        <div className="mt-10 space-y-6">
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="liquid-glass-card rounded-xl p-6 sm:p-7"
            >
              <h2 className="font-display text-xl font-semibold text-white">
                {section.title}
              </h2>
              <p className="mt-3 text-sm leading-[1.72] text-[#dbd9d1] sm:text-[15px]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <p className="mt-10 border-t border-white/10 pt-6 text-sm text-[#b5b2a8]">
          Questions about this policy? Write directly to{" "}
          <a
            href={`mailto:${SITE.email}`}
            className="text-[#f3d587] underline underline-offset-4 hover:text-white"
          >
            {SITE.email}
          </a>
          .
        </p>
      </main>

      <SiteFooter region="us" />
    </div>
  );
}
