/**
 * Interruptores de producto. Apagado por defecto; se prende con el valor exacto `on` y un build nuevo.
 * Reseñas: decisión de Gus y Pedraza (ago 2026), el MVP solo lleva testimonios cargados por admin.
 * El código se conserva por si se retoma en otra fase.
 */
export const REVIEWS = process.env.NEXT_PUBLIC_FEATURE_REVIEWS === "on";
