import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PROVIDERS, getProvider } from "@/lib/data/providers";
import { ProfileView } from "./view";

export function generateStaticParams() {
  return PROVIDERS.map((p) => ({ category: p.category, slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProvider(slug);
  return p ? { title: `${p.name} · ${p.zone}`, description: p.description.es } : {};
}

export default async function ProviderPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const p = getProvider(slug);
  if (!p || p.category !== category) notFound();
  return <ProfileView base={p} />;
}
