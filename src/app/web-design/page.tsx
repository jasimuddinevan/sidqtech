import { permanentRedirect } from "next/navigation";

export default function LegacyWebDesignRedirectPage() {
  permanentRedirect("/us/web-engineering");
}
