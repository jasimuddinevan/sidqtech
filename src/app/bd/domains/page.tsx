import type { Metadata } from "next";
import { DomainRegistrationPage } from "@/components/DomainRegistrationPage";

export const metadata: Metadata = {
  title: "Domain Registration & Sovereign Custody · Bangladesh",
  description:
    "Search live domain availability, pricing, and register or transfer your brand domain from Bangladesh under sovereign custody—paired with web server hosting, private cloud computing, and Anycast DNS.",
  alternates: {
    canonical: "/bd/domains",
    languages: {
      "en-US": "/us/domains",
      "en-BD": "/bd/domains",
      "x-default": "/us/domains",
    },
  },
};

export default function BdDomainsPage() {
  return <DomainRegistrationPage region="bd" />;
}
