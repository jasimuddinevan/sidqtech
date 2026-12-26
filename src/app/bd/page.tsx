import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `${SITE.name} BD — Revenue-Engineered Meta Ads & AI Web Systems`,
  description: SITE.description,
  alternates: {
    canonical: "/bd",
    languages: {
      "en-US": "/us",
      "en-BD": "/bd",
      "x-default": "/us",
    },
  },
};

export default function BdHomePage() {
  return <HomePage region="bd" />;
}
