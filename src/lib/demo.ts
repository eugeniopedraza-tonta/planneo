// Acceso de demostración. Mientras no haya autenticación real, se entra a los paneles con un correo de ejemplo y el código.
// NEXT_PUBLIC_DEMO_ACCESS=off lo cierra; =on además muestra las cuentas y el código en el login (en `pnpm dev` siempre se muestran).
// Ojo: esto cierra la puerta de la interfaz, no es seguridad. La sesión sigue siendo simulada en el navegador.
import type { Role, State } from "./store";

export const DEMO_ACCESS = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEMO_ACCESS !== "off";
/** Muestra las cuentas de ejemplo en pantalla. En el sitio publicado no: solo entra quien ya sabe el correo y el código. */
export const DEMO_HINTS = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEMO_ACCESS === "on";

/** Código correcto de la demo. Cualquier otro muestra el estado de error. */
export const DEMO_CODE = "123456";

export type DemoAccount = { email: string; role: Role; providerId?: string; label: string };

const ACCOUNTS: DemoAccount[] = [
  { email: "hola@salonlosencinos.mx", role: "provider", providerId: "p01", label: "Salón Los Encinos" },
  { email: "booking@djnachobeats.mx", role: "provider", providerId: "p08", label: "DJ Nacho Beats" },
  { email: "gus@planneo.com.mx", role: "admin", label: "Admin" },
];

/** Cuentas de ejemplo con el correo vigente (el proveedor lo puede cambiar en Configuración). */
export function demoAccounts(s: Pick<State, "accounts" | "registered" | "team">): DemoAccount[] {
  const list = ACCOUNTS.map((a) => ({ ...a, email: (a.providerId && s.accounts[a.providerId]?.email) || a.email }));
  for (const m of s.team) if (!list.some((a) => a.email === m.email)) list.push({ email: m.email, role: "admin", label: "Admin" });
  if (s.registered) list.push({ email: s.registered.email, role: "provider", label: s.registered.business });
  return list;
}
