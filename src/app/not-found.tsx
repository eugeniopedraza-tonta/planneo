import type { Metadata } from "next";
import { NotFoundView } from "@/components/not-found-view";
import { Footer, Header } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Página no encontrada" };

// Rutas que no existen en ningún segmento: no pasan por el layout de (site), así que aquí van encabezado y pie.
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1"><NotFoundView /></main>
      <Footer />
    </>
  );
}
