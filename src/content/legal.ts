// Textos legales del sitio. Para publicar la versión final: pegar el texto en `sections`, poner la fecha en
// `updated` y cambiar `draft` a false. El contenido lo deciden Gus y Pedraza (idealmente con abogado).
export type LegalDoc = { title: string; updated: string; draft: boolean; sections: { heading?: string; body: string[] }[] };

export const TERMS: LegalDoc = {
  title: "Términos y condiciones",
  updated: "diciembre 2026",
  draft: true,
  sections: [
    {
      body: [
        "Planneo es un directorio de proveedores para eventos en Monterrey. Planneo no cobra, no intermedia pagos y no ejecuta los eventos: el acuerdo de servicio es directamente entre el organizador y el proveedor.",
        "Los proveedores son responsables de que la información de su perfil (fotos, paquetes, rangos de precio y disponibilidad) sea veraz y esté actualizada. Planneo puede pausar perfiles que incumplan estas reglas.",
        // Pendiente: este párrafo habla de reseñas, que ya no existen en el sitio. Se cambia junto con el texto legal final.
        "Las reseñas deben reflejar experiencias reales. Planneo puede retirar reseñas ofensivas, falsas o que incluyan datos personales de terceros.",
        "Este texto es un borrador de demostración y no constituye un documento legal vigente.",
      ],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  title: "Aviso de privacidad",
  updated: "diciembre 2026",
  draft: true,
  sections: [
    {
      body: [
        "Los organizadores pueden navegar Planneo sin crear cuenta. Cuando tocas el botón de WhatsApp, registramos el click de forma anónima para medir qué perfiles generan contacto.",
        "De los proveedores guardamos los datos de su negocio y el correo con el que entran a su panel. No compartimos estos datos con terceros.",
        "En esta demo, tus favoritos, reseñas y cambios se guardan solo en tu navegador.",
      ],
    },
  ],
};
