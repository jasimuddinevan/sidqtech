import { permanentRedirect } from "next/navigation";

export default function LegacySingularDomainPage() {
  permanentRedirect("/us/domains");
}
