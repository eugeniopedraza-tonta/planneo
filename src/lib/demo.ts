// Acceso de demostración. Mientras no haya autenticación real, solo se puede entrar a los paneles
// en local (`pnpm dev`) o en un entorno de pruebas con NEXT_PUBLIC_DEMO_ACCESS=on. En producción queda cerrado.
// Ojo: esto cierra la puerta de la interfaz, no es seguridad. La sesión sigue siendo simulada en el navegador.
import type { Role, State } from "./store";

export const DEMO_ACCESS = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEMO_ACCESS === "on";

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
