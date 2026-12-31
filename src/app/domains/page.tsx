import type { Metadata } from "next";
import { DomainRegistrationPage } from "@/components/DomainRegistrationPage";

export const metadata: Metadata = {
  title: "Domain Registration & Sovereign Custody",
  description:
    "Search live domain availability and register your brand domain under sovereign custody—paired with web server hosting, private cloud computing, and Anycast edge DNS.",
  alternates: {
    canonical: "/us/domains",
    languages: {
      "en-US": "/us/domains",
      "en-BD": "/us/domains",
      "x-default": "/us/domains",
    },
  },
};

export default function RootDomainsPage() {
  return <DomainRegistrationPage region="us" />;
}
