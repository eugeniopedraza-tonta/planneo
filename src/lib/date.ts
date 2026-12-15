/** Hoy en Monterrey (AAAA-MM-DD), sin importar la zona horaria del navegador o del servidor. */
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Monterrey", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function addDays(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** 2027-03-13 → 13/03/2027 */
export const toDMY = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");

/** 13/03/2027 → 2027-03-13, o null si la fecha no existe. */
export function fromDMY(text: string) {
  const m = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null;
}
