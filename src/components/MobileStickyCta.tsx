"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/site-config";

interface MobileStickyCtaProps {
  onBookAudit: () => void;
  label?: string;
}

/**
 * Unobtrusive mobile-only bottom CTA bar that appears once the visitor scrolls past the hero.
 */
export function MobileStickyCta({
  onBookAudit,
  label = "Meta Ads Practice",
}: MobileStickyCtaProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="mobile-cta-bar fixed inset-x-0 bottom-0 z-30 md:hidden"
      style={{ paddingBottom: "max(0.7rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex items-center justify-between gap-3 px-4 pt-2.5">
        <div className="min-w-0">
          <p className="truncate font-display text-xs font-semibold leading-tight">
            {SITE.name}
          </p>
          <p className="truncate text-[11px] text-[#b5b2a8]">{label}</p>
        </div>

        <button
          type="button"
          onClick={onBookAudit}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white px-4 py-2 text-xs font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          <span>Get free review</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
