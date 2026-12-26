"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Globe, Menu, X } from "lucide-react";
import {
  localizedPath,
  persistRegionCookie,
  switchRegionPathname,
  type RegionCode,
} from "@/lib/geo";
import { SITE } from "@/lib/site-config";

interface SiteHeaderProps {
  region: RegionCode;
  activePage: "home" | "meta-ads";
  onBookAudit?: () => void;
}

export function SiteHeader({ region, activePage, onBookAudit }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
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

  const handleSwitchRegion = (target: RegionCode) => {
    persistRegionCookie(target);
    const nextPath = switchRegionPathname(pathname || "/", target);
    setMobileOpen(false);
    router.push(nextPath);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between gap-4 rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-5 ${
            scrolled
              ? "border border-white/12 bg-[#090a12]/80 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.8)] backdrop-blur-xl"
              : "border border-white/8 bg-[#090a12]/45 backdrop-blur-md"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href={homeHref}
            className="flex shrink-0 items-center gap-2.5 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400"
          >
            <span
              className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-[0_0_24px_rgba(99,102,241,0.5)]"
              aria-hidden="true"
            >
              <span className="h-3 w-3 rounded-[4px] bg-[#050508]/90 ring-1 ring-white/40" />
            </span>
            <span className="font-display text-base font-semibold tracking-[0.14em] text-white">
              {SITE.name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            <Link
              href={homeHref}
              aria-current={activePage === "home" ? "page" : undefined}
              className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                activePage === "home"
                  ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-gradient-to-r after:from-indigo-400 after:to-cyan-400"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Home
            </Link>
            <Link
              href={metaHref}
              aria-current={activePage === "meta-ads" ? "page" : undefined}
              className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                activePage === "meta-ads"
                  ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-gradient-to-r after:from-indigo-400 after:to-cyan-400"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Meta Ads
            </Link>
            <a
              href={activePage === "home" ? "#web-design" : `${homeHref}#web-design`}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              AI Web Design
            </a>
            <a
              href={activePage === "meta-ads" ? "#case-studies" : `${homeHref}#case-studies`}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Case Studies
            </a>
          </nav>

          {/* Right Controls: Region Switcher + CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <div
              className="flex items-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.04] p-1"
              role="group"
              aria-label="Select region"
            >
              <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {(["us", "bd"] as const).map((code) => {
                const active = region === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSwitchRegion(code)}
                    aria-pressed={active}
                    className={`rounded-lg px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-wider transition ${
                      active
                        ? "bg-white/14 text-white shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {onBookAudit ? (
              <button
                type="button"
                onClick={onBookAudit}
                className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#050508] transition hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <span>Book Audit</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <a
                href="#book-audit"
                className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#050508] transition hover:bg-indigo-100"
              >
                <span>Book Audit</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            id="mobile-nav-panel"
            className="mt-2 rounded-2xl border border-white/12 bg-[#090a12]/95 p-4 shadow-2xl backdrop-blur-2xl md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              <Link
                href={homeHref}
                onClick={() => setMobileOpen(false)}
                aria-current={activePage === "home" ? "page" : undefined}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  activePage === "home"
                    ? "bg-indigo-500/15 text-white ring-1 ring-indigo-400/30"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                Home
              </Link>
              <Link
                href={metaHref}
                onClick={() => setMobileOpen(false)}
                aria-current={activePage === "meta-ads" ? "page" : undefined}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  activePage === "meta-ads"
                    ? "bg-indigo-500/15 text-white ring-1 ring-indigo-400/30"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                Meta Ads
              </Link>
              <a
                href={activePage === "home" ? "#web-design" : `${homeHref}#web-design`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
              >
                AI Web Design
              </a>
              <a
                href={activePage === "meta-ads" ? "#case-studies" : `${homeHref}#case-studies`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
              >
                Case Studies
              </a>
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1">
                <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {(["us", "bd"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSwitchRegion(code)}
                    aria-pressed={region === code}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs uppercase ${
                      region === code ? "bg-white/15 text-white" : "text-slate-400"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  if (onBookAudit) {
                    onBookAudit();
                  } else {
                    document.getElementById("book-audit")?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#050508]"
              >
                Book Audit
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
