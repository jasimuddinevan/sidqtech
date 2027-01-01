import type { Metadata } from "next";
import { buildWhoisDomainMetadata, WhoisDomainRouteShell } from "@/lib/whois-route-helpers";

export function generateStaticParams() {
  return [{ domain: "sidqtech.com" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const { domain } = await params;
  return buildWhoisDomainMetadata(domain);
}

export default function ShortcutWhoisDomainPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  return <WhoisDomainRouteShell params={params} region="us" />;
}
