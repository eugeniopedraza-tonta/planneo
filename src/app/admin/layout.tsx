import type { Metadata } from "next";
import { AdminShell } from "./shell";

// Privado: nunca se indexa, aunque el resto del sitio se abra a Google. El título de cada sección lo pone DashboardShell.
export const metadata: Metadata = { title: "Panel de Planneo", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
