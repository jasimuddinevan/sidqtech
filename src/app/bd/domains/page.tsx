import type { Metadata } from "next";
import { DomainRegistrationPage } from "@/components/DomainRegistrationPage";

export const metadata: Metadata = {
  title: "বাংলাদেশে Domain Registration, Web Hosting ও Transfer",
  description:
    "তাৎক্ষণিক Domain Availability আর বাংলাদেশি টাকায় (BDT) দাম দেখে নিন—ফুল Ownership, WHOIS Privacy ও হাই-স্পিড Hosting-সহ Domain রেজিস্টার বা Transfer করুন।",
  alternates: {
    canonical: "/bd/domains",
    languages: {
      "en-US": "/us/domains",
      "bn-BD": "/bd/domains",
      "x-default": "/us/domains",
    },
  },
};

export default function BdDomainsPage() {
  return <DomainRegistrationPage region="bd" />;
}
