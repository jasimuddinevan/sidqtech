import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import { SITE } from "@/lib/site-config";

interface SiteFooterProps {
  region: RegionCode;
}

export function SiteFooter({ region }: SiteFooterProps) {
  const homeHref = localizedPath(region, "/");
  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-design");

  return (
    <footer className="border-t border-white/10 bg-[#070709]">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-6 md:pb-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href={homeHref} className="inline-flex items-center gap-2.5 text-white">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-amber-300 to-orange-500"
                aria-hidden="true"
              >
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#070709]" />
              </span>
              <span className="font-display text-base font-semibold tracking-[-0.01em]">
                {SITE.name}
              </span>
            </Link>
            <p className="mt-3 text-sm font-medium text-[#f3d587]">
              {SITE.shortTagline}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-[1.68] text-[#b5b2a8]">
              {SITE.legalName} manages Meta Ads acquisition, server-side attribution, and
              conversion-focused web engineering for brands measured on net profit.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a8a69e]">
                Practice
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#dbd9d1]">
                <li>
                  <Link href={metaHref} className="transition hover:text-white">
                    Meta Ads
                  </Link>
                </li>
                <li>
                  <Link href={webHref} className="transition hover:text-white">
                    Web Engineering
                  </Link>
                </li>
                <li>
                  <a href={`${homeHref}#process`} className="transition hover:text-white">
                    How We Work
                  </a>
                </li>
                <li>
                  <a href={`${homeHref}#case-studies`} className="transition hover:text-white">
                    Client Work
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a8a69e]">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#dbd9d1]">
                <li>
                  <a href={`${homeHref}#what-we-do`} className="transition hover:text-white">
                    Approach
                  </a>
                </li>
                <li>
                  <a href={`${homeHref}#industries`} className="transition hover:text-white">
                    Who We Help
                  </a>
                </li>
                <li>
                  <a href={`${homeHref}#why-us`} className="transition hover:text-white">
                    Reporting Standard
                  </a>
                </li>
                <li>
                  <a href={`${homeHref}#faq`} className="transition hover:text-white">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a8a69e]">
                Contact
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#dbd9d1]">
                <li>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="inline-flex items-center gap-1 transition hover:text-white"
                  >
                    {SITE.email}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#a8a69e]" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href="#book-audit" className="transition hover:text-white">
                    Get free review
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-[#a8a69e] sm:flex-row sm:items-center">
          <p>© {SITE.copyrightYear} {SITE.legalName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="transition hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms of Service
            </Link>
            <span className="hidden text-[#a8a69e]/70 lg:inline">{SITE.shortTagline}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
