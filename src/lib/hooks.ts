"use client";
import { useMemo } from "react";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { PROVIDERS, type Provider, type Review } from "./data/providers";
import { useStore, type ProviderOverride, type State } from "./store";
import type { Zone } from "./data/catalog";

export function mergeProvider(p: Provider, s: Pick<State, "overrides" | "extraReviews" | "replies" | "lang">): Provider {
  const o: ProviderOverride = s.overrides[p.id] ?? {};
  const reviews: Review[] = [...(s.extraReviews[p.id] ?? []), ...p.reviews].map((r) =>
    s.replies[r.id] ? { ...r, reply: s.replies[r.id] } : r
  );
  return {
    ...p,
    name: o.name ?? p.name,
    description: o.description ? { ...p.description, [s.lang]: o.description } : p.description,
    whatsapp: o.whatsapp ?? p.whatsapp,
    instagram: o.instagram ?? p.instagram,
    zone: (o.zone as Zone) ?? p.zone,
    tier: o.tier ?? p.tier,
    photos: o.photos ?? p.photos,
    packages: o.packages ?? p.packages,
    audio: o.audio ?? p.audio,
    reviews,
  };
}

export function useProviders(): Provider[] {
  const overrides = useStore((s) => s.overrides);
  const extraReviews = useStore((s) => s.extraReviews);
  const replies = useStore((s) => s.replies);
  const lang = useStore((s) => s.lang);
  const status = useStore((s) => s.providerStatus);
  return useMemo(
    () =>
      PROVIDERS.filter((p) => (status[p.id] ?? "published") === "published").map((p) =>
        mergeProvider(p, { overrides, extraReviews, replies, lang })
      ),
    [overrides, extraReviews, replies, lang, status]
  );
}

export function useProvider(id: string, base: Provider): Provider {
  const overrides = useStore((s) => s.overrides);
  const extraReviews = useStore((s) => s.extraReviews);
  const replies = useStore((s) => s.replies);
  const lang = useStore((s) => s.lang);
  return useMemo(() => mergeProvider(base, { overrides, extraReviews, replies, lang }), [base, overrides, extraReviews, replies, lang]);
}

// tailwind-merge resuelve conflictos (p. ej. max-w del Container vs. el de la página). "display" es tamaño de texto propio.
const twMerge = extendTailwindMerge({ extend: { theme: { text: ["display"] } } });
export const cn = (...c: ClassValue[]) => twMerge(clsx(c));

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function toISO(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
