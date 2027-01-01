import { permanentRedirect } from "next/navigation";

export default function LegacyDomainWhoisRedirectPage() {
  permanentRedirect("/domains/whois");
}
