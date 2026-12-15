import type { Metadata } from "next";
import { PreferencesView } from "./view";

export const metadata: Metadata = { title: "Preferencias", robots: { index: false } };

export default function PreferencesPage() {
  return <PreferencesView />;
}
