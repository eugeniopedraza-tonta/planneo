import type { Metadata } from "next";

export const metadata: Metadata = { title: "Publica tu negocio" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
