import type { Metadata } from "next";
import { DomainsLookupPage } from "@/components/DomainsLookupPage";

export const metadata: Metadata = {
  title: "Live Domain WHOIS & RDAP Lookup",
  description:
    "Check live domain availability and inspect authoritative ICANN RDAP / WHOIS records, registrar details, expiration dates, EPP codes, DNSSEC, and nameservers.",
  alternates: {
    canonical: "/us/domains/whois",
    languages: {
      "en-US": "/us/domains/whois",
      "en-BD": "/us/domains/whois",
      "x-default": "/us/domains/whois",
    },
  },
};

export default function RootDomainsWhoisPage() {
  return <DomainsLookupPage region="us" />;
}
