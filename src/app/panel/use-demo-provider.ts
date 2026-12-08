"use client";
import { getProviderById } from "@/lib/data/providers";
import { DEMO_PROVIDER_ID } from "@/lib/data/admin";
import { useProvider } from "@/lib/hooks";
import { useStore } from "@/lib/store";

/** Proveedor en sesión para la demo (por defecto Salón Los Encinos; el acceso de músico usa DJ Nacho Beats), con sus ediciones aplicadas. */
export function useDemoProvider() {
  const id = useStore((s) => s.session?.providerId) ?? DEMO_PROVIDER_ID;
  const base = getProviderById(id) ?? getProviderById(DEMO_PROVIDER_ID)!;
  const p = useProvider(base.id, base);
  const override = useStore((s) => s.overrides[base.id] ?? {});
  const clicks = useStore((s) => s.clicks[base.id] ?? 0);
  return { base, p, override, clicks };
}
