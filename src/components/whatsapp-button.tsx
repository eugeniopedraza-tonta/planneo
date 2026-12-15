"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Provider } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { recordClick } from "@/lib/store";
import { whatsappUrl } from "@/lib/whatsapp";

/** Único botón de contacto: registra el click y abre wa.me. Con números de ejemplo solo avisa (`onSample`). */
export function WhatsAppButton({ p, date, onSample, className, children }: { p: Provider; date?: string; onSample: () => void; className: string; children: ReactNode }) {
  const { lang } = useT();
  const from = usePathname();
  const url = whatsappUrl(p, { lang, date });
  if (url) {
    return <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => recordClick(p.id, from)} className={className}>{children}</a>;
  }
  return (
    <button
      type="button"
      onClick={() => {
        recordClick(p.id, from);
        onSample();
      }}
      className={className}
    >
      {children}
    </button>
  );
}
