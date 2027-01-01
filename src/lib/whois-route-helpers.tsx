import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { RegionCode } from "@/lib/geo";
import {
  getCachedWhoisDossier,
  isWhoisDossierIndexable,
  parseWhoisPathSegment,
} from "@/lib/whois-service";
import { DomainsLookupPage } from "@/components/DomainsLookupPage";

export async function buildWhoisDomainMetadata(
  rawDomainParam: string
): Promise<Metadata> {
  const parsed = parseWhoisPathSegment(rawDomainParam);
  if (!parsed) {
    return {
      title: "Invalid Domain | Live WHOIS & RDAP Lookup",
      robots: { index: false, follow: false },
    };
  }

  const dossier = await getCachedWhoisDossier(parsed.domain, parsed.baseName, parsed.tld);
  const { primary } = dossier;
  const indexable = isWhoisDossierIndexable(primary);

  const canonicalPath = `/domains/whois/${parsed.domain}`;
  const statusLabel =
    primary.status === "registered"
      ? `Registered${primary.registrar ? ` via ${primary.registrar}` : ""}`
      : primary.status === "available"
        ? "Available for Registration"
        : "Registry Check";

  const descriptionParts = [
    `Live WHOIS, RDAP & DNS lookup for ${parsed.domain}: ${statusLabel}.`,
    primary.createdAt ? `Registered ${primary.createdAt.slice(0, 10)}.` : null,
    primary.expiresAt ? `Expires ${primary.expiresAt.slice(0, 10)}.` : null,
    primary.nameservers.length > 0
      ? `Nameservers: ${primary.nameservers.slice(0, 2).join(", ")}.`
      : null,
  ].filter(Boolean);

  return {
    title: `${parsed.domain} WHOIS, Registrar & Live DNS Lookup`,
    description: descriptionParts.join(" "),
    alternates: {
      canonical: canonicalPath,
    },
    robots: {
      index: indexable,
      follow: true,
    },
  };
}

async function ResolvedWhoisView({
  params,
  region,
}: {
  params: Promise<{ domain: string }>;
  region: RegionCode;
}) {
  const { domain: rawParam } = await params;
  const parsed = parseWhoisPathSegment(rawParam);
  if (!parsed) {
    notFound();
  }

  const dossier = await getCachedWhoisDossier(parsed.domain, parsed.baseName, parsed.tld);

  return (
    <DomainsLookupPage
      key={dossier.primary.domain}
      region={region}
      initialDomain={dossier.primary.domain}
      initialPrimary={dossier.primary}
      initialSuggestions={dossier.suggestions}
    />
  );
}

export function WhoisDomainRouteShell({
  params,
  region,
}: {
  params: Promise<{ domain: string }>;
  region: RegionCode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#09090b] px-5 pt-32 pb-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl animate-pulse space-y-6">
            <div className="h-6 w-48 rounded bg-white/10" />
            <div className="h-14 max-w-2xl rounded bg-white/10" />
            <div className="h-72 rounded-2xl border border-white/10 bg-[#111216]" />
          </div>
        </div>
      }
    >
      <ResolvedWhoisView params={params} region={region} />
    </Suspense>
  );
}
