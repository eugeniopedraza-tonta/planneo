"use client";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { PROVIDERS, type Provider, type Review } from "./data/providers";
import { todayISO } from "./date";
import { useStore, type ProviderOverride, type State } from "./store";
import { ZONES, type Zone } from "./data/catalog";

type MergeState = Pick<State, "overrides" | "extraReviews" | "replies" | "lang" | "addedTestimonials" | "hiddenTestimonials">;

export function mergeProvider(p: Provider, s: MergeState): Provider {
  const o: ProviderOverride = s.overrides[p.id] ?? {};
  const reviews: Review[] = [...(s.extraReviews[p.id] ?? []), ...p.reviews].map((r) =>
    s.replies[r.id] ? { ...r, reply: s.replies[r.id] } : r
  );
  return {
    ...p,
    name: o.name ?? p.name,
    description: !o.description ? p.description : typeof o.description === "string" ? { ...p.description, [s.lang]: o.description } : o.description,
    sub: o.sub ?? p.sub,
    since: o.since ?? p.since,
    eventTypes: o.eventTypes ?? p.eventTypes,
    services: o.services ?? p.services,
    zones: o.zones ?? p.zones,
    address: o.address ?? p.address,
    capacity: o.capacity === undefined ? p.capacity : (o.capacity ?? undefined),
    facebook: o.facebook ?? p.facebook,
    tiktok: o.tiktok ?? p.tiktok,
    website: o.website ?? p.website,
    faqs: o.faqs ?? p.faqs,
    waMessage: o.waMessage ?? p.waMessage,
    hours: o.hours ?? p.hours,
    responseTime: o.responseTime ?? p.responseTime,
    whatsapp: o.whatsapp ?? p.whatsapp,
    instagram: o.instagram ?? p.instagram,
    zone: (o.zone as Zone) ?? p.zone,
    tier: o.tier ?? p.tier,
    photos: o.photos ?? p.photos,
    packages: o.packages ?? p.packages,
    audio: o.audio ?? p.audio,
    reviews,
    testimonials: [
      ...p.testimonials.filter((_, i) => !s.hiddenTestimonials.includes(`${p.id}-t${i}`)),
      ...s.addedTestimonials.filter((x) => x.providerId === p.id && !s.hiddenTestimonials.includes(x.id)),
    ],
  };
}

/** Lo guardado en este navegador que cambia cómo se ve un proveedor. */
function useMergeState(): MergeState {
  const overrides = useStore((s) => s.overrides);
  const extraReviews = useStore((s) => s.extraReviews);
  const replies = useStore((s) => s.replies);
  const lang = useStore((s) => s.lang);
  const addedTestimonials = useStore((s) => s.addedTestimonials);
  const hiddenTestimonials = useStore((s) => s.hiddenTestimonials);
  return useMemo(() => ({ overrides, extraReviews, replies, lang, addedTestimonials, hiddenTestimonials }), [overrides, extraReviews, replies, lang, addedTestimonials, hiddenTestimonials]);
}

export function useProviders(): Provider[] {
  const merge = useMergeState();
  const status = useStore((s) => s.providerStatus);
  return useMemo(() => PROVIDERS.filter((p) => (status[p.id] ?? "published") === "published").map((p) => mergeProvider(p, merge)), [merge, status]);
}

export function useProvider(id: string, base: Provider): Provider {
  const merge = useMergeState();
  return useMemo(() => mergeProvider(base, merge), [base, merge]);
}

/** Zonas vigentes: las de siempre menos las ocultas, más las que agregó admin. */
export function useZones(): Zone[] {
  const z = useStore((s) => s.zones);
  return useMemo(() => [...ZONES.filter((x) => !z.hidden.includes(x)), ...(z.added as Zone[])], [z]);
}

// tailwind-merge resuelve conflictos (p. ej. max-w del Container vs. el de la página). "display" es tamaño de texto propio.
const twMerge = extendTailwindMerge({ extend: { theme: { text: ["display"] } } });
export const cn = (...c: ClassValue[]) => twMerge(clsx(c));

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Los 10 dígitos de un celular mexicano, sin lada de país (52 o el antiguo 521). */
export function phoneDigits(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("521")) return d.slice(3);
  if (d.length === 12 && d.startsWith("52")) return d.slice(2);
  return d;
}

/** 8112345601 → 81 1234 5601 */
export function formatPhone(raw: string) {
  const d = phoneDigits(raw);
  return d.length === 10 ? `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}` : raw;
}

/** Aviso breve que se quita solo. */
export function useFlash(ms = 3200) {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), ms);
    return () => clearTimeout(id);
  }, [msg, ms]);
  return [msg, useCallback((m: string | null) => setMsg(m), [])] as const;
}

const noSubscribe = () => () => {};
/**
 * Hoy en Monterrey, o null mientras se sirve el HTML. Las páginas son estáticas: calcular la fecha en el render
 * dejaba fijo el día en que se publicó el sitio.
 */
export const useToday = () => useSyncExternalStore<string | null>(noSubscribe, () => todayISO(), () => null);
