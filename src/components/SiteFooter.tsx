import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import { REGION_PROFILES, SITE } from "@/lib/site-config";

interface SiteFooterProps {
  region: RegionCode;
}

export function SiteFooter({ region }: SiteFooterProps) {
  const profile = REGION_PROFILES[region];
  const homeHref = localizedPath(region, "/");
  const metaHref = localizedPath(region, "/meta-ads");

  return (
    <footer className="border-t border-white/8 bg-[#040407]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href={homeHref} className="inline-flex items-center gap-2.5 text-white">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400"
                aria-hidden="true"
              >
                <span className="h-3 w-3 rounded-[3px] bg-[#050508]/90 ring-1 ring-white/40" />
              </span>
              <span className="font-display text-base font-semibold tracking-[0.14em]">
                {SITE.name}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Revenue-engineered Meta Ads systems and AI-powered web experiences built for brands
              that care about contribution margin—not vanity metrics.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300">
              <Globe className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>
                Region: <strong className="font-medium text-white">{profile.label}</strong> (/{region})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href={metaHref} className="transition hover:text-white">
                    Meta Ads Scaling
                  </Link>
                </li>
                <li>
                  <a href={`${homeHref}#web-design`} className="transition hover:text-white">
                    AI Web Design (Next)
                  </a>
                </li>
                <li>
                  <a href={`${metaHref}#case-studies`} className="transition hover:text-white">
                    Video Case Studies
                  </a>
                </li>
                <li>
                  <a href={`${metaHref}#calculator`} className="transition hover:text-white">
                    ROAS Calculator
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                Regions
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/us" className="transition hover:text-white">
                    United States (/us)
                  </Link>
                </li>
                <li>
                  <Link href="/us/meta-ads" className="transition hover:text-white">
                    US Meta Ads
                  </Link>
                </li>
                <li>
                  <Link href="/bd" className="transition hover:text-white">
                    Bangladesh (/bd)
                  </Link>
                </li>
                <li>
                  <Link href="/us/meta-ads" className="transition hover:text-white">
                    BD Meta Ads (→ US)
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                Connect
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
                    Book Strategy Call
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {SITE.copyrightYear} {SITE.name}. All rights reserved.</p>
          <p className="font-mono text-[11px] tracking-wider text-slate-500">
            VERCEL EDGE GEO-ROUTING ENABLED · US / BD
          </p>
        </div>
      </div>
    </footer>
  );
}
