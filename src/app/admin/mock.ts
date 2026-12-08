import { PROVIDERS } from "@/lib/data/providers";

/** Clicks base (mock) por proveedor en la última semana, deterministas por id. */
export const baseClicks = (id: string) => ((parseInt(id.slice(1), 10) * 7) % 11) + 1;

/** Perfiles totales en el directorio real de la demo (incluye borradores importados). */
export const TOTAL_PROFILES = 64;
export const GOAL = 100;
export const providerCount = PROVIDERS.length;
