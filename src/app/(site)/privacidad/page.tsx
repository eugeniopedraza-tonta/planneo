import { Container } from "@/components/ui";

export const metadata = { title: "Aviso de privacidad" };

export default function PrivacyPage() {
  return (
    <section className="py-16">
      <Container className="max-w-[760px]">
        <h1 className="text-3xl font-bold tracking-[-0.025em]">Aviso de privacidad</h1>
        <p className="mt-2 text-sm text-tinta-suave">Borrador para la demo del MVP · diciembre 2026</p>
        <div className="mt-8 flex flex-col gap-4 text-base leading-relaxed text-tinta-suave">
          <p>Los organizadores pueden navegar Planneo sin crear cuenta. Cuando tocas el botón de WhatsApp, registramos el click de forma anónima para medir qué perfiles generan contacto.</p>
          <p>De los proveedores guardamos los datos de su negocio y el correo con el que entran a su panel. No compartimos estos datos con terceros.</p>
          <p>En esta demo, tus favoritos, reseñas y cambios se guardan solo en tu navegador.</p>
        </div>
      </Container>
    </section>
  );
}
