import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogExplorer } from "@/components/catalog-explorer";

export const metadata: Metadata = { title: "Catálogo de proveedores" };

export default function CatalogPage() {
  return (
    <Suspense>
      <CatalogExplorer />
    </Suspense>
  );
}
