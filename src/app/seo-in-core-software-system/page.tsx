import { SeoSystemPage } from "@/components/SeoSystemPage";
import { SEO_PAGE_METADATA } from "@/lib/seo-config";

export const metadata = SEO_PAGE_METADATA;

export default function RootSeoInCoreSoftwareSystemPage() {
  return <SeoSystemPage region="us" />;
}
