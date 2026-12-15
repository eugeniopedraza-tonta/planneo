"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Provider } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { recordClick, useStore } from "@/lib/store";
import { EVENT_ONE, whatsappUrl } from "@/lib/whatsapp";

/** Único botón de contacto: registra el click y abre wa.me. Con números de ejemplo solo avisa (`onSample`). */
export function WhatsAppButton({ p, date, onSample, className, children }: { p: Provider; date?: string; onSample: () => void; className: string; children: ReactNode }) {
  const { lang } = useT();
  const from = usePathname();
  // Si ya contó de su evento en Preferencias, el mensaje sale completo.
  const my = useStore((s) => s.myEvent);
  const url = whatsappUrl(p, { lang, date: date || my.date, event: my.event ? EVENT_ONE[my.event][lang] : undefined });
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
