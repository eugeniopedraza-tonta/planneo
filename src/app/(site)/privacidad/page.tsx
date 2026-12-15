import { PRIVACY } from "@/content/legal";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: PRIVACY.title };

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} />;
}
