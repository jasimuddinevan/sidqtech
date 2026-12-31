import Link from "next/link";
import { localizedPath, type RegionCode } from "@/lib/geo";
import { SITE } from "@/lib/site-config";
import { BrandLogo } from "@/components/BrandLogo";

interface SiteFooterProps {
  region: RegionCode;
}

export function SiteFooter({ region }: SiteFooterProps) {
  const homeHref = localizedPath(region, "/");
  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-engineering");
  const aasHref = localizedPath(region, "/post-ai-application-security");
  const seoHref = localizedPath(region, "/seo-in-core-software-system");

  return (
    <footer className="border-t border-white/10 bg-[#070709]">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-6 md:pb-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href={homeHref}
              aria-label={SITE.name}
              className="inline-flex items-center transition-opacity hover:opacity-90"
            >
              <BrandLogo className="h-[25px] w-auto sm:h-[27px]" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-[1.68] text-[#b5b2a8]">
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
                  <Link href={seoHref} className="transition hover:text-white">
                    Architectural SEO
                  </Link>
                </li>
                <li>
                  <Link href={webHref} className="transition hover:text-white">
                    Web Engineering
                  </Link>
                </li>
                <li>
                  <Link href={aasHref} className="transition hover:text-white">
                    AI-Proof Security (AAS)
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
                    className="transition hover:text-white"
                  >
                    {SITE.email}
                  </a>
                </li>
                <li>
                  <Link href={`${homeHref}#book-audit`} className="transition hover:text-white">
                    Get free review
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-[#a8a69e] sm:flex-row sm:items-center">
          <p>© {SITE.copyrightYear} • Engineered by {SITE.legalName}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="transition hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
