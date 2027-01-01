import { permanentRedirect } from "next/navigation";

export default function UsDomainsWhoisRedirectPage() {
  permanentRedirect("/domains/whois");
}
