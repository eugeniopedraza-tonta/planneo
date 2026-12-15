import type { EventTypeSlug } from "./data/catalog";
import { getProviderById, type Provider } from "./data/providers";
import { formatDate, type L10nLang } from "./i18n";
import { phoneDigits, waLink } from "./hooks";

/** Texto sugerido. Provisional: la versión final la decide Gus. */
export const SUGGESTED_MESSAGE = "Hola, {negocio}. Vi tu perfil en Planneo y me interesa cotizar un evento ({tipo_evento}, {fecha}).";

/** Llena las variables. Si el cliente no eligió fecha o tipo de evento, quita esa parte sin dejar huecos. */
export function fillMessage(template: string, v: { business: string; event?: string; date?: string }) {
  return template
    .replaceAll("{negocio}", v.business)
    .replaceAll("{tipo_evento}", v.event ?? "\u0000")
    .replaceAll("{fecha}", v.date ?? "\u0000")
    .replace(/\s*(?:\b(?:para|el|del|de|un|una)\s+)*\u0000/g, "\u0000")
    .replace(/\u0000\s*,\s*/g, "\u0000")
    .replace(/\s*,\s*\u0000/g, "")
    .replace(/\(\s*\u0000*\s*/g, "(")
    .replace(/\u0000/g, "")
    .replace(/\s*\(\s*\)/g, "")
    .replace(/ {2,}/g, " ")
    .replace(/ +([.,!?)])/g, "$1")
    .trim();
}

/** Tipo de evento en singular, para que el mensaje se lea natural ("una boda"). */
export const EVENT_ONE: Record<EventTypeSlug, { es: string; en: string }> = {
  boda: { es: "boda", en: "wedding" },
  xv: { es: "XV años", en: "quinceañera" },
  corporativo: { es: "evento corporativo", en: "corporate event" },
  graduacion: { es: "graduación", en: "graduation" },
  cumpleanos: { es: "cumpleaños", en: "birthday" },
  bautizo: { es: "bautizo", en: "baptism" },
  posada: { es: "posada", en: "holiday party" },
  babyshower: { es: "baby shower", en: "baby shower" },
};

/** Los teléfonos de los proveedores ficticios podrían ser de alguien: nunca se abre WhatsApp con ellos. */
export function isSampleNumber(p: Provider) {
  const base = getProviderById(p.id);
  return !!base && phoneDigits(base.whatsapp) === phoneDigits(p.whatsapp);
}

/** Enlace wa.me con el mensaje escrito, o null si el número es de ejemplo o no es válido. */
export function whatsappUrl(p: Provider, opts: { lang: L10nLang; date?: string; event?: string }) {
  const d = phoneDigits(p.whatsapp);
  if (d.length !== 10 || isSampleNumber(p)) return null;
  return waLink(`52${d}`, fillMessage(p.waMessage ?? SUGGESTED_MESSAGE, { business: p.name, event: opts.event, date: opts.date && formatDate(opts.lang, opts.date) }));
}
