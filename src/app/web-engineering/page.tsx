import { WebEngineeringPage } from "@/components/WebEngineeringPage";
import { WEB_ENGINEERING_METADATA } from "@/lib/web-engineering-config";

export const metadata = WEB_ENGINEERING_METADATA;

export default function RootWebEngineeringPage() {
  return <WebEngineeringPage region="us" />;
}
