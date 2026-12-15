import { TERMS } from "@/content/legal";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: TERMS.title };

export default function TermsPage() {
  return <LegalPage doc={TERMS} />;
}
