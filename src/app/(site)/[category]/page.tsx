import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CATEGORY_SLUGS, getCategory } from "@/lib/data/catalog";
import { CatalogExplorer } from "@/components/catalog-explorer";

export function generateStaticParams() {
  return CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  return c ? { title: c.heading.es, description: c.intro.es } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!getCategory(category)) notFound();
  return (
    <Suspense>
      <CatalogExplorer />
    </Suspense>
  );
}
