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
  activePage?: "home" | "meta-ads" | "web-design" | "docs";
  onBookAudit?: () => void;
}

interface MegaLinkItem {
  label: string;
  href: string;
}

interface MegaColumn {
  heading: string;
  rowOneTitle: string;
  rowOne: readonly MegaLinkItem[];
  rowTwoTitle?: string;
  rowTwo: readonly MegaLinkItem[];
}

type MegaMenuKind = "product" | "domains" | "docs";

export function SiteHeader({ region, activePage, onBookAudit }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);
  const [mobileDomainsOpen, setMobileDomainsOpen] = useState(false);
  const [mobileDocsOpen, setMobileDocsOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MegaMenuKind | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openMenu]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const showMenu = (menu: MegaMenuKind) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenMenu(menu);
  };

  const scheduleCloseMenus = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 130);
  };

  const homeHref = localizedPath(region, "/");
  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-design");

  const productColumns: readonly MegaColumn[] = [
    {
      heading: "Menu",
      rowOneTitle: "Pages",
      rowOne: [
        { label: "Home", href: homeHref },
        { label: "Meta Ads", href: metaHref },
        { label: "Web Design", href: webHref },
      ],
      rowTwoTitle: "Company",
      rowTwo: [
        { label: "Client Work", href: `${homeHref}#case-studies` },
        { label: "About Operators", href: `${homeHref}#leadership` },
        { label: "Why Sidq Tech", href: `${homeHref}#why-us` },
      ],
    },
    {
      heading: "Products",
      rowOneTitle: "All Products",
      rowOne: [
        { label: "Meta Ads", href: metaHref },
        { label: "Architectural SEO", href: `${homeHref}#software-seo` },
        { label: "Web Engineering", href: webHref },
        { label: "AAS - AI-Proof Application Security", href: `${homeHref}#book-audit` },
      ],
      rowTwo: [],
    },
    {
      heading: "Resources",
      rowOneTitle: "Diagnostics",
      rowOne: [
        { label: "ROI Calculator", href: `${metaHref}#calculator` },
        { label: "Before / After Leaks", href: `${homeHref}#problems` },
        { label: "First 90 Days", href: `${metaHref}#process` },
      ],
      rowTwoTitle: "Playbooks",
      rowTwo: [
        { label: "Creative Funnel", href: `${metaHref}#creative-funnel` },
        { label: "Industries", href: `${homeHref}#industries` },
      ],
    },
    {
      heading: "Docs (Blog)",
      rowOneTitle: "Architecture",
      rowOne: [
        { label: "All Docs & Articles", href: "/docs" },
        { label: "MER vs. Platform ROAS", href: "/docs/mer-vs-platform-roas" },
        { label: "Server-Side CAPI", href: "/docs/server-side-capi-emq" },
      ],
      rowTwoTitle: "Engineering & Security",
      rowTwo: [
        { label: "Core Web Vitals CI Gates", href: "/docs/core-web-vitals-ci-gates" },
        { label: "Clean Geo-IP & SEO", href: "/docs/architectural-seo-geo-routing" },
        { label: "AI-Proof Security Notes", href: "/docs/ai-proof-application-security-aas" },
      ],
    },
  ];

  const domainsColumns: readonly MegaColumn[] = [
    {
      heading: "Domain Custody",
      rowOneTitle: "Ownership & Minting",
      rowOne: [
        { label: "Domain Registry Minting", href: `${homeHref}#book-audit` },
        { label: "Custodial Domain Transfer", href: `${homeHref}#book-audit` },
      ],
      rowTwoTitle: "Title & Protection",
      rowTwo: [
        { label: "Sovereign WHOIS & Lock", href: `${homeHref}#book-audit` },
        { label: "Stealth Asset Acquisition", href: `${homeHref}#book-audit` },
      ],
    },
    {
      heading: "Web Servers",
      rowOneTitle: "Hosted Compute",
      rowOne: [
        { label: "Managed Origin Servers", href: `${webHref}#book-audit` },
        { label: "Anycast Edge Runtime", href: `${webHref}` },
      ],
      rowTwoTitle: "Application Stack",
      rowTwo: [
        { label: "Isolated App Clusters", href: `${homeHref}#book-audit` },
        { label: "Sub-Second SSR Compute", href: "/docs/core-web-vitals-ci-gates" },
      ],
    },
    {
      heading: "Signal & DNS",
      rowOneTitle: "Resolution Plane",
      rowOne: [
        { label: "Authoritative Edge DNS", href: `${homeHref}#software-seo` },
        { label: "Geo-Split Traffic Routing", href: "/docs/architectural-seo-geo-routing" },
      ],
      rowTwoTitle: "Trust & Delivery",
      rowTwo: [
        { label: "Zero-Bounce Mail Fabric", href: `${homeHref}#book-audit` },
        { label: "Strict TLS & Certificate Mesh", href: `${homeHref}#book-audit` },
      ],
    },
    {
      heading: "Server Shield",
      rowOneTitle: "Continuity & Defense",
      rowOne: [
        { label: "WAF & Layer-7 Shield", href: "/docs/ai-proof-application-security-aas" },
        { label: "Point-in-Time Snapshots", href: `${homeHref}#book-audit` },
      ],
      rowTwoTitle: "Technical Specs",
      rowTwo: [
        { label: "Clean Geo-IP & SEO", href: "/docs/architectural-seo-geo-routing" },
        { label: "Request Provisioning", href: `${homeHref}#book-audit` },
      ],
    },
  ];

  const docsColumns: readonly MegaColumn[] = [
    {
      heading: "Field Notes",
      rowOneTitle: "Paid Acquisition",
      rowOne: [
        { label: "All Docs & Articles", href: "/docs" },
        { label: "MER vs. Platform ROAS", href: "/docs/mer-vs-platform-roas" },
      ],
      rowTwoTitle: "Signal & Funnel",
      rowTwo: [
        { label: "Server-Side CAPI & EMQ", href: "/docs/server-side-capi-emq" },
        { label: "Creative Funnel Benchmarks", href: `${metaHref}#creative-funnel` },
      ],
    },
    {
      heading: "Architecture",
      rowOneTitle: "Web & Search",
      rowOne: [
        { label: "Core Web Vitals CI Gates", href: "/docs/core-web-vitals-ci-gates" },
        { label: "Clean Geo-IP & SEO", href: "/docs/architectural-seo-geo-routing" },
      ],
      rowTwoTitle: "Application Security",
      rowTwo: [
        { label: "Adversarial Sandbox (AAS)", href: "/docs/ai-proof-application-security-aas" },
        { label: "Operator FAQ", href: `${homeHref}#faq` },
      ],
    },
    {
      heading: "Playbooks",
      rowOneTitle: "Interactive Tools",
      rowOne: [
        { label: "ROI & Margin Calculator", href: `${metaHref}#calculator` },
        { label: "Leak → Margin Diagnostic", href: `${homeHref}#problems` },
      ],
      rowTwoTitle: "Execution",
      rowTwo: [
        { label: "First 90 Days Plan", href: `${metaHref}#process` },
        { label: "Operating System", href: `${homeHref}#what-we-do` },
      ],
    },
    {
      heading: "Reference",
      rowOneTitle: "Standards",
      rowOne: [
        { label: "P&L Reporting Ledger", href: `${homeHref}#why-us` },
        { label: "Client Case Outcomes", href: `${homeHref}#case-studies` },
      ],
      rowTwoTitle: "Governance",
      rowTwo: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  const megaMenuConfigs: Record<
    MegaMenuKind,
    { id: string; label: string; columns: readonly MegaColumn[] }
  > = {
    product: {
      id: "product-mega-menu",
      label: "Product, resources, and documentation navigation",
      columns: productColumns,
    },
    domains: {
      id: "domains-mega-menu",
      label: "Domain ownership, web servers, and edge routing",
      columns: domainsColumns,
    },
    docs: {
      id: "docs-mega-menu",
      label: "Docs, playbooks, and engineering documentation",
      columns: docsColumns,
    },
  };

  const activeMegaMenu = openMenu ? megaMenuConfigs[openMenu] : null;

  return (
    <>
      <ScrollProgressBar />

      <header
        onMouseLeave={scheduleCloseMenus}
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

            {/* Desktop Navigation: Home · Product · Domains · Docs · About · Work */}
            <nav aria-label="Primary" className="font-nav hidden items-center gap-1 md:flex">
              <Link
                href={homeHref}
                aria-current={activePage === "home" ? "page" : undefined}
                onMouseEnter={() => setOpenMenu(null)}
                className={`relative rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition ${
                  activePage === "home"
                    ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Home
              </Link>

              {/* Product Hover Mega-Menu Trigger */}
              <div onMouseEnter={() => showMenu("product")} className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === "product"}
                  aria-controls="product-mega-menu"
                  onClick={() =>
                    setOpenMenu((prev) => (prev === "product" ? null : "product"))
                  }
                  onFocus={() => showMenu("product")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    openMenu === "product"
                      ? "bg-white/8 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>Product</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openMenu === "product" ? "rotate-180 text-[#f3d587]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Domains Hover Mega-Menu Trigger */}
              <div onMouseEnter={() => showMenu("domains")} className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === "domains"}
                  aria-controls="domains-mega-menu"
                  onClick={() =>
                    setOpenMenu((prev) => (prev === "domains" ? null : "domains"))
                  }
                  onFocus={() => showMenu("domains")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    openMenu === "domains"
                      ? "bg-white/8 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>Domains</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openMenu === "domains" ? "rotate-180 text-[#f3d587]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Docs Hover Mega-Menu Trigger + Direct Route Link */}
              <div onMouseEnter={() => showMenu("docs")} className="relative">
                <Link
                  href="/docs"
                  aria-current={activePage === "docs" ? "page" : undefined}
                  aria-expanded={openMenu === "docs"}
                  aria-controls="docs-mega-menu"
                  onFocus={() => showMenu("docs")}
                  onClick={() => setOpenMenu(null)}
                  className={`relative inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    activePage === "docs"
                      ? "text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-px after:bg-amber-300"
                      : openMenu === "docs"
                        ? "bg-white/8 text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>Docs</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openMenu === "docs" ? "rotate-180 text-[#f3d587]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <a
                href={`${homeHref}#leadership`}
                onMouseEnter={() => setOpenMenu(null)}
                className="rounded-md px-3.5 py-2 text-[13.5px] font-medium tracking-[0.014em] text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                About
              </a>

              <a
                href={activePage === "meta-ads" ? "#case-studies" : `${homeHref}#case-studies`}
                onMouseEnter={() => setOpenMenu(null)}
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
                <Link
                  href={
                    activePage && activePage !== "docs"
                      ? "#book-audit"
                      : `${homeHref}#book-audit`
                  }
                  className="font-nav inline-flex items-center rounded-md bg-white px-4 py-2 text-[13.5px] font-semibold tracking-[0.01em] text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Get free review
                </Link>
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

          {/* Desktop Shared Mega Menu (Product, Domains, or Docs — Raleway, Zero Subtext, Glossy Links) */}
          <AnimatePresence mode="wait">
            {openMenu && activeMegaMenu && (
              <motion.div
                key={openMenu}
                id={activeMegaMenu.id}
                role="region"
                aria-label={activeMegaMenu.label}
                onMouseEnter={() => showMenu(openMenu)}
                onMouseLeave={scheduleCloseMenus}
                initial={{ opacity: 0, y: -6, scale: 0.994 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.996 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="hidden pt-2 md:block"
              >
                <div className="mega-menu-panel font-mega rounded-xl border border-white/10 bg-[#0a0b0e]/96 px-8 py-9 backdrop-blur-2xl lg:px-11 lg:py-10">
                  {/* Column Titles */}
                  <div className="grid grid-cols-4 gap-8">
                    {activeMegaMenu.columns.map((col) => (
                      <p
                        key={col.heading}
                        className="mega-col-title text-[11px] font-semibold uppercase tracking-[0.12em] text-white/95"
                      >
                        {col.heading}
                      </p>
                    ))}
                  </div>

                  {/* Row 1 across all 4 columns */}
                  <div className="mega-divider mt-5 grid grid-cols-4 gap-8 border-b border-white/[0.07] pb-8">
                    {activeMegaMenu.columns.map((col) => (
                      <div key={`${col.heading}-r1`}>
                        <p className="mega-row-label text-[11px] font-medium text-[#7e7d78]">
                          {col.rowOneTitle}
                        </p>
                        <ul className="mt-3 space-y-1">
                          {col.rowOne.map((item) => (
                            <li key={item.label}>
                              <Link
                                href={item.href}
                                onClick={() => setOpenMenu(null)}
                                className="mega-link block -mx-2.5 rounded-md px-2.5 py-2 text-[12.5px] font-medium leading-[1.35] tracking-[0.005em] text-[#d8d6cf] hover:text-white"
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Row 2 across all 4 columns */}
                  <div className="grid grid-cols-4 gap-8 pt-8">
                    {activeMegaMenu.columns.map((col) => (
                      <div key={`${col.heading}-r2`}>
                        {col.rowTwoTitle && col.rowTwo.length > 0 && (
                          <>
                            <p className="mega-row-label text-[11px] font-medium text-[#7e7d78]">
                              {col.rowTwoTitle}
                            </p>
                            <ul className="mt-3 space-y-1">
                              {col.rowTwo.map((item) => (
                                <li key={item.label}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setOpenMenu(null)}
                                    className="mega-link block -mx-2.5 rounded-md px-2.5 py-2 text-[12.5px] font-medium leading-[1.35] tracking-[0.005em] text-[#d8d6cf] hover:text-white"
                                  >
                                    {item.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Subtle architectural bottom hairline */}
                  <div className="mega-divider mt-9 flex items-center justify-between border-t border-white/[0.07] pt-5 text-[11.5px]">
                    <span className="mega-muted text-[#8a8880]">
                      {SITE.legalName} · Direct Operator Architecture
                    </span>
                    <a
                      href={`mailto:${SITE.email}`}
                      onClick={() => setOpenMenu(null)}
                      className="mega-link -mx-2 rounded-md px-2 py-1 text-[#c8c5bc] hover:text-white"
                    >
                      {SITE.email}
                    </a>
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
                      {productColumns.slice(1).map((col) => (
                        <div key={col.heading}>
                          <p className="font-display text-[11px] font-medium uppercase tracking-[0.08em] text-[#f3d587]">
                            {col.heading}
                          </p>
                          <div className="mt-1.5 flex flex-col gap-1">
                            {[...col.rowOne, ...col.rowTwo].map((item) => (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded px-2 py-1.5 text-xs text-slate-200 hover:bg-white/5"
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

                {/* Mobile Domains Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileDomainsOpen}
                    onClick={() => setMobileDomainsOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-md px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-white/5"
                  >
                    <span>Domains</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileDomainsOpen ? "rotate-180 text-[#f3d587]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {mobileDomainsOpen && (
                    <div className="mt-1 space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      {domainsColumns.slice(0, 2).map((col) => (
                        <div key={col.heading}>
                          <p className="font-display text-[11px] font-medium uppercase tracking-[0.08em] text-[#f3d587]">
                            {col.heading}
                          </p>
                          <div className="mt-1.5 flex flex-col gap-1">
                            {[...col.rowOne, ...col.rowTwo].map((item) => (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded px-2 py-1.5 text-xs text-slate-200 hover:bg-white/5"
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

                {/* Mobile Docs Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileDocsOpen}
                    onClick={() => setMobileDocsOpen((prev) => !prev)}
                    className={`flex w-full items-center justify-between rounded-md px-3.5 py-2.5 text-left text-sm font-medium ${
                      activePage === "docs"
                        ? "bg-amber-300/12 text-white ring-1 ring-amber-300/30"
                        : "text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    <span>Docs</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileDocsOpen ? "rotate-180 text-[#f3d587]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {mobileDocsOpen && (
                    <div className="mt-1 space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      {docsColumns.slice(0, 2).map((col) => (
                        <div key={col.heading}>
                          <p className="font-display text-[11px] font-medium uppercase tracking-[0.08em] text-[#f3d587]">
                            {col.heading}
                          </p>
                          <div className="mt-1.5 flex flex-col gap-1">
                            {[...col.rowOne, ...col.rowTwo].map((item) => (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded px-2 py-1.5 text-xs text-slate-200 hover:bg-white/5"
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

                <a
                  href={`${homeHref}#leadership`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
                >
                  About
                </a>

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
                    href={
                      activePage && activePage !== "docs"
                        ? "#book-audit"
                        : `${homeHref}#book-audit`
                    }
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
