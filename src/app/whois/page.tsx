import { permanentRedirect } from "next/navigation";

export default function WhoisShortcutRedirectPage() {
  permanentRedirect("/domains/whois");
}
