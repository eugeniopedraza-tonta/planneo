// Una sola fuente para los clicks a WhatsApp: el panel del proveedor y el admin leen de aquí, con el mismo periodo.
// Mientras no haya base de datos, cada serie es una base de ejemplo (estable por proveedor) más los clicks registrados en este navegador.
import { PROVIDERS } from "./data/providers";
import { formatShortDate, type L10nLang } from "./i18n";
import type { Click } from "./store";

const DAY = 86_400_000;
export const WEEKS = 8;
/** Forma de crecimiento de la serie de ejemplo, de la semana más vieja a la actual. */
const SHAPE = [0.3, 0.4, 0.5, 0.48, 0.67, 0.75, 0.88, 1];

export type Week = { week: string; clicks: number; views: number };

const sampleClicks = (id: string, w: number) => Math.round((((parseInt(id.slice(1), 10) * 7) % 11) + 1) * SHAPE[w]);
const sampleViews = (id: string, w: number) => Math.round(sampleClicks(id, w) * (12 + (parseInt(id.slice(1), 10) % 7))) + 9;

/** Últimos 7 días por semana móvil: la última barra siempre termina hoy. */
export function weekly(ids: string[], log: Click[], lang: L10nLang, now = new Date()): Week[] {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return Array.from({ length: WEEKS }, (_, w) => {
    const to = end - (WEEKS - 1 - w) * 7 * DAY;
    const from = to - 7 * DAY;
    const d = new Date(from + DAY / 2);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const real = log.filter((c) => ids.includes(c.id) && c.at >= from && c.at < to).length;
    return {
      week: formatShortDate(lang, iso),
      clicks: ids.reduce((a, id) => a + sampleClicks(id, w), 0) + real,
      views: ids.reduce((a, id) => a + sampleViews(id, w), 0) + real,
    };
  });
}

/** Clicks de un proveedor en los últimos 7 días. */
export const last7 = (id: string, log: Click[]) => weekly([id], log, "es")[WEEKS - 1].clicks;

export const ALL_IDS = PROVIDERS.map((p) => p.id);
export const pctChange = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);
