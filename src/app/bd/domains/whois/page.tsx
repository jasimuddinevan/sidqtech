import type { Metadata } from "next";
import { DomainsLookupPage } from "@/components/DomainsLookupPage";

export const metadata: Metadata = {
  title: "Live Domain WHOIS & RDAP Lookup · Bangladesh",
  description:
    "Check live domain availability and inspect authoritative ICANN RDAP / WHOIS records, registrar details, expiration dates, EPP codes, DNSSEC, and nameservers.",
  alternates: {
    canonical: "/bd/domains/whois",
    languages: {
      "en-US": "/us/domains/whois",
      "en-BD": "/bd/domains/whois",
      "x-default": "/us/domains/whois",
    },
  },
};

export default function BdDomainsWhoisPage() {
  return <DomainsLookupPage region="bd" />;
}
