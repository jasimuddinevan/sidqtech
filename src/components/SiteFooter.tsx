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

  return (
    <footer className="border-t border-white/10 bg-[#050507]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href={homeHref} className="inline-flex items-center gap-2.5 text-white">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-amber-300 to-orange-500"
                aria-hidden="true"
              >
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#050507]" />
              </span>
              <span className="font-display text-base font-semibold tracking-[0.12em]">
                {SITE.name}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Paid social management, server-side attribution, and conversion-focused web
              engineering for brands scaling past seven figures.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                Practice
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href={metaHref} className="transition hover:text-white">
                    Meta Ads
                  </Link>
                </li>
                <li>
                  <a href={`${homeHref}#web-design`} className="transition hover:text-white">
                    Web Engineering
                  </a>
                </li>
                <li>
                  <a href={`${metaHref}#case-studies`} className="transition hover:text-white">
                    Client Work
                  </a>
                </li>
                <li>
                  <a href={`${metaHref}#calculator`} className="transition hover:text-white">
                    Margin Model
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                Markets
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/us" className="transition hover:text-white">
                    United States
                  </Link>
                </li>
                <li>
                  <Link href="/bd" className="transition hover:text-white">
                    Bangladesh
                  </Link>
                </li>
                <li>
                  <Link href="/us/meta-ads" className="transition hover:text-white">
                    Meta Ads Practice
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                Contact
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="inline-flex items-center gap-1 transition hover:text-white"
                  >
                    {SITE.email}
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href="#book-audit" className="transition hover:text-white">
                    Request Account Review
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/8 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {SITE.copyrightYear} {SITE.name}. All rights reserved.</p>
          <p className="text-slate-500">{SITE.email}</p>
        </div>
      </div>
    </footer>
  );
}
