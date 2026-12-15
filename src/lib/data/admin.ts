// Datos del panel de admin (mock).
import type { CategorySlug, EventTypeSlug, PriceTier } from "./catalog";

export type RequestStatus = "pending" | "approved" | "rejected";
export type SignupRequest = {
  id: string;
  business: string;
  contact: string;
  email: string;
  whatsapp: string;
  category: CategorySlug;
  zone: string;
  submitted: string;
  note: string;
  photo?: string;
  events?: EventTypeSlug[];
  tier?: PriceTier;
  instagram?: string;
};

export const SIGNUP_REQUESTS: SignupRequest[] = [
  { id: "s1", business: "Terraza Mirador Cumbres", contact: "Alejandra Ruiz", email: "alejandra@miradorcumbres.mx", whatsapp: "81 1234 7781", category: "lugares", zone: "Cumbres", submitted: "2026-12-06", note: "Roof garden para 120 personas, vista a la Huasteca.", photo: "/photos/jardin-banquete.jpg" },
  { id: "s2", business: "Parrilladas Don Chuy", contact: "Jesús Cantú", email: "donchuy@gmail.com", whatsapp: "81 2233 9012", category: "banquete", zone: "Escobedo", submitted: "2026-12-05", note: "Parrillada a domicilio, cabrito y cortes.", photo: "/photos/tacos-plato.jpg" },
  { id: "s3", business: "Sonido Galáctico", contact: "Kevin Salinas", email: "kevin@sonidogalactico.mx", whatsapp: "81 3344 1290", category: "musica", zone: "Guadalupe", submitted: "2026-12-05", note: "DJ y robot LED para XV años.", photo: "/photos/dj-mezcladora.jpg" },
  { id: "s4", business: "Momentos Foto", contact: "Regina Flores", email: "hola@momentosfoto.mx", whatsapp: "81 4455 6677", category: "foto-video", zone: "San Nicolás", submitted: "2026-12-04", note: "Fotografía de XV y graduaciones.", photo: "/photos/xv-jardin.jpg" },
  { id: "s5", business: "Bloom Floral Studio", contact: "Fernanda Lozano", email: "fer@bloomfloral.mx", whatsapp: "81 5566 2211", category: "decoracion", zone: "San Pedro", submitted: "2026-12-03", note: "Arreglos florales y arcos de ceremonia.", photo: "/photos/arreglo-floral.jpg" },
];

/** Altas nuevas por semana (ejemplo), de la más vieja a la actual. Los clicks y visitas salen de lib/metrics. */
export const NEW_PROVIDERS = [6, 9, 7, 11, 8, 12, 10, 14];

/** Proveedor que usa el panel en la demo. */
export const DEMO_PROVIDER_ID = "p01";
