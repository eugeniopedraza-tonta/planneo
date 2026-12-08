"use client";
import type { ReactNode } from "react";
import { cn } from "@/lib/hooks";
import { Container } from "./ui";
import { Check } from "./icons";

/**
 * Pantallas de acceso y alta de proveedores: formulario a un lado y, al otro, una foto de evento grande
 * con una tarjeta de lo que obtienen. Mantiene el tono fotográfico del resto del sitio.
 */
export function AuthShell({ photo, title, points, children, formWidth = 480 }: { photo: string; title: string; points: string[]; children: ReactNode; formWidth?: number }) {
  return (
    <section className="py-8 lg:py-12">
      <Container className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-8 lg:gap-16 items-stretch">
        <div className="lg:py-6 flex flex-col justify-center">
          {/* Móvil: la foto se vuelve una franja arriba del formulario. */}
          <div className="lg:hidden relative mb-7 h-[150px] rounded-[24px] overflow-hidden bg-crema-hundido">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={photo} src={photo} alt="" className="auth-photo absolute inset-0 w-full h-full object-cover" />
          </div>
          <div className="w-full mx-auto lg:mx-0" style={{ maxWidth: formWidth }}>
            {children}
          </div>
        </div>
        <aside className="hidden lg:block relative min-h-[620px] rounded-[28px] overflow-hidden bg-crema-hundido">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={photo} src={photo} alt="" className="auth-photo absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-tinta/55 to-transparent" aria-hidden="true" />
          <div className="absolute inset-x-6 bottom-6 bg-superficie/92 backdrop-blur-md border border-white/60 rounded-[20px] p-6 shadow-card">
            <p className="text-lg font-semibold tracking-[-0.01em] leading-snug">{title}</p>
            <ul className="mt-4 flex flex-col gap-3">
              {points.map((pt) => (
                <li key={pt} className="flex gap-3 items-start text-[15px] text-tinta">
                  <span className={cn("mt-0.5 shrink-0 size-5 rounded-full bg-cian-tinte text-cian-profundo grid place-items-center")}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </Container>
    </section>
  );
}
