import type { Metadata } from "next";
import { WebDesignPage } from "@/components/WebDesignPage";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Web Design & Engineering",
  description:
    "High-speed conversion websites and paid-traffic landing systems engineered by Sidq Tech with sub-second mobile LCP and server-side tracking.",
  alternates: {
    canonical: "/us/web-design",
    languages: {
      "en-US": "/us/web-design",
      "en-BD": "/us/web-design",
      "x-default": "/us/web-design",
    },
  },
  openGraph: {
    title: `Web Design & Engineering | ${SITE.name}`,
    description:
      "Fast Next.js marketing websites and landing systems built to convert cold paid traffic.",
  },
};

export default function RootWebDesignPage() {
  return <WebDesignPage region="us" />;
}
