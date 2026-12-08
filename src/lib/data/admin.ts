// Datos del panel de admin (mock).
import type { CategorySlug, Zone } from "./catalog";

export type RequestStatus = "pending" | "approved" | "rejected";
export type SignupRequest = {
  id: string;
  business: string;
  contact: string;
  email: string;
  whatsapp: string;
  category: CategorySlug;
  zone: Zone;
  submitted: string;
  note: string;
  photo: string;
};

export const SIGNUP_REQUESTS: SignupRequest[] = [
  { id: "s1", business: "Terraza Mirador Cumbres", contact: "Alejandra Ruiz", email: "alejandra@miradorcumbres.mx", whatsapp: "81 1234 7781", category: "lugares", zone: "Cumbres", submitted: "2026-12-06", note: "Roof garden para 120 personas, vista a la Huasteca.", photo: "/photos/jardin-banquete.jpg" },
  { id: "s2", business: "Parrilladas Don Chuy", contact: "Jesús Cantú", email: "donchuy@gmail.com", whatsapp: "81 2233 9012", category: "banquete", zone: "Escobedo", submitted: "2026-12-05", note: "Parrillada a domicilio, cabrito y cortes.", photo: "/photos/tacos-plato.jpg" },
  { id: "s3", business: "Sonido Galáctico", contact: "Kevin Salinas", email: "kevin@sonidogalactico.mx", whatsapp: "81 3344 1290", category: "musica", zone: "Guadalupe", submitted: "2026-12-05", note: "DJ y robot LED para XV años.", photo: "/photos/dj-mezcladora.jpg" },
  { id: "s4", business: "Momentos Foto", contact: "Regina Flores", email: "hola@momentosfoto.mx", whatsapp: "81 4455 6677", category: "foto-video", zone: "San Nicolás", submitted: "2026-12-04", note: "Fotografía de XV y graduaciones.", photo: "/photos/xv-jardin.jpg" },
  { id: "s5", business: "Bloom Floral Studio", contact: "Fernanda Lozano", email: "fer@bloomfloral.mx", whatsapp: "81 5566 2211", category: "decoracion", zone: "San Pedro", submitted: "2026-12-03", note: "Arreglos florales y arcos de ceremonia.", photo: "/photos/arreglo-floral.jpg" },
];

/** Últimas 8 semanas: clicks a WhatsApp y visitas a perfil en todo el directorio. */
export const WEEKLY_METRICS = [
  { week: "13 oct", clicks: 18, views: 410, newProviders: 6 },
  { week: "20 oct", clicks: 24, views: 520, newProviders: 9 },
  { week: "27 oct", clicks: 31, views: 610, newProviders: 7 },
  { week: "3 nov", clicks: 29, views: 640, newProviders: 11 },
  { week: "10 nov", clicks: 42, views: 820, newProviders: 8 },
  { week: "17 nov", clicks: 47, views: 905, newProviders: 12 },
  { week: "24 nov", clicks: 55, views: 1040, newProviders: 10 },
  { week: "1 dic", clicks: 63, views: 1210, newProviders: 14 },
];

/** Métricas del proveedor en sesión (demo: Salón Los Encinos). */
export const PROVIDER_WEEKLY = [
  { week: "13 oct", clicks: 3, views: 48 },
  { week: "20 oct", clicks: 4, views: 61 },
  { week: "27 oct", clicks: 6, views: 70 },
  { week: "3 nov", clicks: 5, views: 66 },
  { week: "10 nov", clicks: 8, views: 92 },
  { week: "17 nov", clicks: 7, views: 101 },
  { week: "24 nov", clicks: 11, views: 118 },
  { week: "1 dic", clicks: 12, views: 134 },
];

/** Proveedor que usa el panel en la demo. */
export const DEMO_PROVIDER_ID = "p01";
