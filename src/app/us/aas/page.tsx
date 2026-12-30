import { permanentRedirect } from "next/navigation";

export default function LegacyUsAasRedirectPage() {
  permanentRedirect("/us/post-ai-application-security");
}
