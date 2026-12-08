import { Container } from "@/components/ui";

export const metadata = { title: "Términos y condiciones" };

export default function TermsPage() {
  return (
    <section className="py-16">
      <Container className="max-w-[760px]">
        <h1 className="text-3xl font-bold tracking-[-0.025em]">Términos y condiciones</h1>
        <p className="mt-2 text-sm text-tinta-suave">Borrador para la demo del MVP · diciembre 2026</p>
        <div className="mt-8 flex flex-col gap-4 text-base leading-relaxed text-tinta-suave">
          <p>Planneo es un directorio de proveedores para eventos en Monterrey. Planneo no cobra, no intermedia pagos y no ejecuta los eventos: el acuerdo de servicio es directamente entre el organizador y el proveedor.</p>
          <p>Los proveedores son responsables de que la información de su perfil (fotos, paquetes, rangos de precio y disponibilidad) sea veraz y esté actualizada. Planneo puede pausar perfiles que incumplan estas reglas.</p>
          <p>Las reseñas deben reflejar experiencias reales. Planneo puede retirar reseñas ofensivas, falsas o que incluyan datos personales de terceros.</p>
          <p>Este texto es un borrador de demostración y no constituye un documento legal vigente.</p>
        </div>
      </Container>
    </section>
  );
}
