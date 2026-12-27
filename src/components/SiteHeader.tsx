"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import { SITE } from "@/lib/site-config";
import { ScrollProgressBar } from "@/components/ScrollReveal";
import { ThemeToggle } from "@/components/ThemeProvider";

interface SiteHeaderProps {
  region: RegionCode;
  activePage?: "home" | "meta-ads" | "web-design";
  onBookAudit?: () => void;
}

interface MegaLinkItem {
  label: string;
  desc: string;
  href: string;
  badge?: string;
}

interface MegaColumn {
  heading: string;
  rowOneTitle: string;
  rowOne: readonly MegaLinkItem[];
  rowTwoTitle: string;
  rowTwo: readonly MegaLinkItem[];
}

export function SiteHeader({ region, activePage, onBookAudit }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!productOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProductOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [productOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const openMegaMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setProductOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setProductOpen(false);
    }, 130);
  };

  const homeHref = localizedPath(region, "/");
  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-design");

  const megaColumns: readonly MegaColumn[] = [
    {
      heading: "Menu",
      rowOneTitle: "Core Pages",
      rowOne: [
        {
          label: "Home Overview",
          desc: "Growth architecture & live P&L thesis",
          href: homeHref,
        },
        {
          label: "Meta Ads Practice",
          desc: "Creative sprints & CAPI attribution",
          href: metaHref,
        },
      ],
      rowTwoTitle: "Explore",
      rowTwo: [
        {
          label: "Web Design & Engineering",
          desc: "Sub-second Next.js landing systems",
          href: webHref,
        },
        {
          label: "Client Case Studies",
          desc: "Verified revenue & nCAC outcomes",
          href: `${homeHref}#case-studies`,
        },
      ],
    },
    {
      heading: "Products",
      rowOneTitle: "Acquisition & Search",
      rowOne: [
        {
          label: "Meta Ads",
          desc: "Margin-governed paid social systems",
          href: metaHref,
          badge: "Active",
        },
        {
          label: "Architectural SEO",
          desc: "SSR crawl budgets & JSON-LD graphs",
          href: `${homeHref}#software-seo`,
        },
      ],
      rowTwoTitle: "Engineering & Security",
      rowTwo: [
        {
          label: "Web Engineering",
          desc: "Sub-second Next.js landing systems",
          href: webHref,
        },
        {
          label: "AAS - AI-Proof Application Security",
          desc: "Adversarial sandbox & live hardening",
          href: `${homeHref}#book-audit`,
          badge: "Next",
        },
      ],
    },
    {
      heading: "Resources",
      rowOneTitle: "Interactive Tools",
      rowOne: [
        {
          label: "ROI & Margin Calculator",
          desc: "Model allowable CAC & MER targets",
          href: `${metaHref}#calculator`,
        },
        {
          label: "Leak → Margin Diagnostic",
          desc: "Compare common bottlenecks side by side",
          href: `${homeHref}#problems`,
        },
      ],
      rowTwoTitle: "Execution Playbooks",
      rowTwo: [
        {
          label: "Creative Funnel Telemetry",
          desc: "Hook, hold & post-click benchmarks",
          href: `${metaHref}#creative-funnel`,
        },
        {
          label: "First 90 Days Roadmap",
          desc: "Week-by-week audit through scale",
          href: `${metaHref}#process`,
        },
      ],
    },
    {
      heading: "Docs (Blog)",
      rowOneTitle: "Architecture Notes",
      rowOne: [
        {
          label: "MER vs. Platform ROAS",
          desc: "Reconciling spend against real profit",
          href: `${homeHref}#why-us`,
        },
        {
          label: "Server-Side CAPI & EMQ 9.0+",
          desc: "Recovering missed checkout events",
          href: `${metaHref}#engine`,
        },
      ],
      rowTwoTitle: "Guides & Answers",
      rowTwo: [
        {
          label: "Core Web Vitals CI Gates",
          desc: "Automated LCP & CLS deploy checks",
          href: `${homeHref}#services`,
        },
        {
          label: "Operator FAQ",
          desc: "Engagement terms, timelines & scope",
          href: `${homeHref}#faq`,
        },
      ],
    },
  ];

  return (
    <>
      <ScrollProgressBar />

      <header
        onMouseLeave={scheduleCloseMegaMenu}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <nav aria-label="Primary" className="font-nav hidden items-center gap-1 md:flex">
              <Link
                href={homeHref}
                aria-current={activePage === "home" ? "page" : undefined}
                onMouseEnter={() => setProductOpen(false)}
                className={`relative rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition ${
                  activePage === "home"
                    ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Home
              </Link>

              {/* Product Hover Mega-Menu Trigger */}
              <div
                onMouseEnter={openMegaMenu}
                className="relative"
              >
                <button
                  type="button"
                  aria-expanded={productOpen}
                  aria-controls="product-mega-menu"
                  onClick={() => setProductOpen((prev) => !prev)}
                  onFocus={openMegaMenu}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    productOpen
                      ? "bg-white/8 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>Product</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      productOpen ? "rotate-180 text-[#f3d587]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <Link
                href={metaHref}
                aria-current={activePage === "meta-ads" ? "page" : undefined}
                onMouseEnter={() => setProductOpen(false)}
                className={`relative rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition ${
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
                onMouseEnter={() => setProductOpen(false)}
                className={`relative rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition ${
                  activePage === "web-design"
                    ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Web Design
              </Link>
              <a
                href={activePage === "meta-ads" ? "#case-studies" : `${homeHref}#case-studies`}
                onMouseEnter={() => setProductOpen(false)}
                className="rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] text-slate-300 transition hover:bg-white/5 hover:text-white"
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
                  className="font-nav inline-flex items-center rounded-md bg-white px-4 py-2 text-[13.5px] font-semibold tracking-[0.01em] text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Get free review
                </button>
              ) : (
                <a
                  href={activePage ? "#book-audit" : `${homeHref}#book-audit`}
                  className="font-nav inline-flex items-center rounded-md bg-white px-4 py-2 text-[13.5px] font-semibold tracking-[0.01em] text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Get free review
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

          {/* Desktop Product Hover Mega Menu (4 Columns x 2 Rows) */}
          <AnimatePresence>
            {productOpen && (
              <motion.div
                id="product-mega-menu"
                role="region"
                aria-label="Product, resources, and documentation navigation"
                onMouseEnter={openMegaMenu}
                onMouseLeave={scheduleCloseMegaMenu}
                initial={{ opacity: 0, y: -6, scale: 0.992 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.995 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="hidden pt-2 md:block"
              >
                <div className="mega-menu-panel rounded-xl border border-white/12 bg-[#0b0c10]/96 p-6 shadow-[0_28px_72px_-20px_rgba(0,0,0,0.88)] backdrop-blur-2xl">
                  <div className="grid grid-cols-4 gap-6 divide-x divide-white/8">
                    {megaColumns.map((col, colIdx) => (
                      <div
                        key={col.heading}
                        className={colIdx > 0 ? "pl-6" : ""}
                      >
                        <p className="font-display text-[13px] font-semibold tracking-[-0.01em] text-[#f3d587]">
                          {col.heading}
                        </p>

                        {/* Row 1 */}
                        <div className="mt-3.5">
                          <p className="mega-desc px-2 font-sans text-[11px] font-medium tracking-[0.02em] text-[#a8a69e]">
                            {col.rowOneTitle}
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {col.rowOne.map((item) => (
                              <li key={item.label}>
                                <Link
                                  href={item.href}
                                  onClick={() => setProductOpen(false)}
                                  className="mega-item block rounded-lg px-2 py-2 transition hover:bg-white/[0.06]"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="font-nav text-[13.5px] font-medium leading-[1.3] tracking-[-0.01em] text-white">
                                      {item.label}
                                    </span>
                                    {item.badge && (
                                      <span className="mega-badge shrink-0 rounded-full border border-amber-300/35 bg-amber-300/12 px-2 py-[1px] font-sans text-[10.5px] font-medium leading-[1.2] text-[#f3d587]">
                                        {item.badge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mega-desc mt-0.5 font-sans text-[11.5px] leading-[1.45] text-[#b5b2a8]">
                                    {item.desc}
                                  </p>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Row 2 */}
                        <div className="mega-divider mt-4 border-t border-white/8 pt-3.5">
                          <p className="mega-desc px-2 font-sans text-[11px] font-medium tracking-[0.02em] text-[#a8a69e]">
                            {col.rowTwoTitle}
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {col.rowTwo.map((item) => (
                              <li key={item.label}>
                                <Link
                                  href={item.href}
                                  onClick={() => setProductOpen(false)}
                                  className="mega-item block rounded-lg px-2 py-2 transition hover:bg-white/[0.06]"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="font-nav text-[13.5px] font-medium leading-[1.3] tracking-[-0.01em] text-white">
                                      {item.label}
                                    </span>
                                    {item.badge && (
                                      <span className="mega-badge shrink-0 rounded-full border border-amber-300/35 bg-amber-300/12 px-2 py-[1px] font-sans text-[10.5px] font-medium leading-[1.2] text-[#f3d587]">
                                        {item.badge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mega-desc mt-0.5 font-sans text-[11.5px] leading-[1.45] text-[#b5b2a8]">
                                    {item.desc}
                                  </p>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div
              id="mobile-nav-panel"
              className="mt-2 rounded-lg border border-white/12 bg-[#0b0c0f]/95 p-4 shadow-2xl backdrop-blur-2xl md:hidden"
            >
              <nav aria-label="Mobile" className="font-nav flex flex-col gap-1">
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

                {/* Mobile Product Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileProductOpen}
                    onClick={() => setMobileProductOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-md px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-white/5"
                  >
                    <span>Product</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileProductOpen ? "rotate-180 text-[#f3d587]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {mobileProductOpen && (
                    <div className="mt-1 space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      {megaColumns.slice(1).map((col) => (
                        <div key={col.heading}>
                          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-[#f3d587]">
                            {col.heading}
                          </p>
                          <div className="mt-1.5 flex flex-col gap-1">
                            {[...col.rowOne, ...col.rowTwo].map((item) => (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/5"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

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
                    className="font-nav inline-flex w-full items-center justify-center rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#050508]"
                  >
                    Get free review
                  </button>
                ) : (
                  <Link
                    href={activePage ? "#book-audit" : `${homeHref}#book-audit`}
                    onClick={() => setMobileOpen(false)}
                    className="font-nav inline-flex w-full items-center justify-center rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#050508]"
                  >
                    Get free review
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
