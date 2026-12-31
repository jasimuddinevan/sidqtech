import { permanentRedirect } from "next/navigation";

export default function LegacySingularDomainWhoisPage() {
  permanentRedirect("/us/domains/whois");
}
