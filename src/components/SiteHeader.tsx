"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import { SITE } from "@/lib/site-config";
import { ScrollProgressBar } from "@/components/ScrollReveal";
import { ThemeToggle } from "@/components/ThemeProvider";

interface SiteHeaderProps {
  region: RegionCode;
  activePage?: "home" | "meta-ads" | "web-design";
  onBookAudit?: () => void;
}

export function SiteHeader({ region, activePage, onBookAudit }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const homeHref = localizedPath(region, "/");
  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-design");

  return (
    <>
      <ScrollProgressBar />

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between gap-4 rounded-lg px-4 py-2.5 transition-all duration-300 sm:px-5 ${
              scrolled
                ? "border border-white/12 bg-[#0b0c0f]/86 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl"
                : "border border-white/8 bg-[#0b0c0f]/52 backdrop-blur-md"
            }`}
          >
            {/* Brand Logo */}
            <Link
              href={homeHref}
              className="flex shrink-0 items-center gap-2.5 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
            >
              <span
                className="relative flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-amber-300 to-orange-500"
                aria-hidden="true"
              >
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#050508]" />
              </span>
              <span className="font-display text-base font-semibold tracking-[-0.01em] text-white">
                {SITE.name}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              <Link
                href={homeHref}
                aria-current={activePage === "home" ? "page" : undefined}
                className={`relative rounded-md px-3.5 py-2 text-sm font-medium transition ${
                  activePage === "home"
                    ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Home
              </Link>
              <Link
                href={metaHref}
                aria-current={activePage === "meta-ads" ? "page" : undefined}
                className={`relative rounded-md px-3.5 py-2 text-sm font-medium transition ${
                  activePage === "meta-ads"
                    ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Meta Ads
              </Link>
              <Link
                href={webHref}
                aria-current={activePage === "web-design" ? "page" : undefined}
                className={`relative rounded-md px-3.5 py-2 text-sm font-medium transition ${
                  activePage === "web-design"
                    ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Web Design
              </Link>
              <a
                href={activePage === "meta-ads" ? "#case-studies" : `${homeHref}#case-studies`}
                className="rounded-md px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Work
              </a>
            </nav>

            {/* Right Controls: Theme Toggle + CTA */}
            <div className="hidden items-center gap-2.5 md:flex">
              <ThemeToggle />
              {onBookAudit ? (
                <button
                  type="button"
                  onClick={onBookAudit}
                  className="group inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <span>Get free review</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <a
                  href={activePage ? "#book-audit" : `${homeHref}#book-audit`}
                  className="group inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <span>Get free review</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>

            {/* Mobile Controls: Theme Toggle + Menu Toggle */}
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-panel"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
              >
                {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div
              id="mobile-nav-panel"
              className="mt-2 rounded-lg border border-white/12 bg-[#0b0c0f]/95 p-4 shadow-2xl backdrop-blur-2xl md:hidden"
            >
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                <Link
                  href={homeHref}
                  onClick={() => setMobileOpen(false)}
                  aria-current={activePage === "home" ? "page" : undefined}
                  className={`rounded-md px-3.5 py-2.5 text-sm font-medium ${
                    activePage === "home"
                      ? "bg-amber-300/12 text-white ring-1 ring-amber-300/30"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  Home
                </Link>
                <Link
                  href={metaHref}
                  onClick={() => setMobileOpen(false)}
                  aria-current={activePage === "meta-ads" ? "page" : undefined}
                  className={`rounded-md px-3.5 py-2.5 text-sm font-medium ${
                    activePage === "meta-ads"
                      ? "bg-amber-300/12 text-white ring-1 ring-amber-300/30"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  Meta Ads
                </Link>
                <Link
                  href={webHref}
                  onClick={() => setMobileOpen(false)}
                  aria-current={activePage === "web-design" ? "page" : undefined}
                  className={`rounded-md px-3.5 py-2.5 text-sm font-medium ${
                    activePage === "web-design"
                      ? "bg-amber-300/12 text-white ring-1 ring-amber-300/30"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  Web Design
                </Link>
                <a
                  href={activePage === "meta-ads" ? "#case-studies" : `${homeHref}#case-studies`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
                >
                  Work
                </a>
              </nav>

              <div className="mt-4 border-t border-white/10 pt-4">
                {onBookAudit ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onBookAudit();
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#050508]"
                  >
                    Get free review
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    href={activePage ? "#book-audit" : `${homeHref}#book-audit`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#050508]"
                  >
                    Get free review
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
