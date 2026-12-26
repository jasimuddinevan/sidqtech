import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing the use of ${SITE.domain}, informational estimates, and account review requests.`,
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  {
    title: "Use of This Website",
    body: `This website is operated by ${SITE.legalName} (${SITE.name}) for informational purposes and to allow prospective clients to request an account review or inquire about paid acquisition and web engineering engagements.`,
  },
  {
    title: "Estimates, Case Studies & No Guarantees",
    body: "Performance metrics, case study breakdowns, and interactive calculator projections published on this site reflect historical client work and directional modeling. Paid media results vary by offer, product margins, seasonality, creative quality, and market competition; nothing on this site constitutes a guarantee of future revenue or return on ad spend.",
  },
  {
    title: "Client Engagements",
    body: "Submitting a free review request does not establish an agency-client relationship or obligate either party to an engagement. All paid engagements, deliverables, fees, and confidentiality obligations are governed exclusively by a separate written service agreement signed by both parties.",
  },
  {
    title: "Intellectual Property",
    body: `All original copy, visual design, code, and interactive tools on ${SITE.domain} are the property of ${SITE.legalName} unless otherwise noted. You may not copy, republish, or commercially redistribute site materials without prior written permission.`,
  },
  {
    title: "Contact & Updates",
    body: `We may update these terms as our services evolve. Questions regarding these terms can be sent to ${SITE.email}.`,
  },
];

export default function TermsOfServicePage() {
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
          Terms of Service
        </h1>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a8a69e]">
          Effective 2026 · {SITE.legalName}
        </p>

        <p className="mt-6 text-base leading-[1.72] text-[#dbd9d1]">
          By accessing {SITE.domain} or submitting an account review request, you agree to the
          straightforward terms outlined below.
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
          Need a mutual NDA before sharing account data? Reach out at{" "}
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
