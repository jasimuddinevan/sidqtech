import { permanentRedirect } from "next/navigation";

export default function BdDomainsWhoisRedirectPage() {
  permanentRedirect("/domains/whois");
}
