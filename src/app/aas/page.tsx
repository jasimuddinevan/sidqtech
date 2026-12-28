import { AasPage } from "@/components/AasPage";
import { AAS_PAGE_METADATA } from "@/lib/aas-config";

export const metadata = AAS_PAGE_METADATA;

export default function RootAasPage() {
  return <AasPage region="us" />;
}
