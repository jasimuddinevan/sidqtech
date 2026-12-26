import type { Metadata } from "next";
import { MetaAdsPage } from "@/components/MetaAdsPage";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Meta Ads Scaling Architecture (US)",
  description:
    "Turn Meta Ads into a predictable profit engine for your US brand with creative testing sprints, CAPI attribution, and high-speed conversion funnels.",
  alternates: {
    canonical: "/us/meta-ads",
    languages: {
      "en-US": "/us/meta-ads",
      "en-BD": "/us/meta-ads",
      "x-default": "/us/meta-ads",
    },
  },
  openGraph: {
    title: `Meta Ads Scaling Architecture (US) | ${SITE.name}`,
    description:
      "Scale US paid social revenue with creative science, server-side attribution, and conversion-focused landing systems.",
  },
};

export default function UsMetaAdsPage() {
  return <MetaAdsPage region="us" />;
}
