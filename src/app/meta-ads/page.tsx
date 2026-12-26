import type { Metadata } from "next";
import { MetaAdsPage } from "@/components/MetaAdsPage";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Meta Ads Scaling Architecture",
  description:
    "Turn Meta Ads into a predictable profit engine with weekly creative testing sprints, server-side CAPI attribution, and high-speed conversion funnels.",
  alternates: {
    canonical: "/us/meta-ads",
    languages: {
      "en-US": "/us/meta-ads",
      "en-BD": "/us/meta-ads",
      "x-default": "/us/meta-ads",
    },
  },
  openGraph: {
    title: `Meta Ads Scaling Architecture | ${SITE.name}`,
    description:
      "Weekly creative testing sprints, server-side CAPI attribution, and high-speed conversion funnels built to scale Meta Ads profitably.",
  },
};

export default function RootMetaAdsPage() {
  return <MetaAdsPage region="us" />;
}
