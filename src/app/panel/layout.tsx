import type { Metadata } from "next";
import { PanelShell } from "./shell";

// Privado: nunca se indexa, aunque el resto del sitio se abra a Google. El título de cada sección lo pone DashboardShell.
export const metadata: Metadata = { title: "Mi panel", robots: { index: false, follow: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell>{children}</PanelShell>;
}
