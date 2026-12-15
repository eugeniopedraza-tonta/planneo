"use client";
import NextLink from "next/link";
import { REVIEWS } from "@/lib/flags";
import { useT } from "@/lib/i18n";
import { DashboardShell } from "@/components/dashboard";
import { Box, Calendar, Chart, Eye, Image as ImageIcon, Music, Pencil, Settings, Star } from "@/components/icons";
import { useDemoProvider } from "./use-demo-provider";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const { p } = useDemoProvider();
  const nav = [
    { href: "/panel", label: t("panel.dashboard"), icon: <Chart size={18} /> },
    { href: "/panel/perfil", label: t("panel.profile"), icon: <Pencil size={18} /> },
    { href: "/panel/fotos", label: t("panel.photos"), icon: <ImageIcon size={18} /> },
    { href: "/panel/paquetes", label: t("panel.packages"), icon: <Box size={18} /> },
    { href: "/panel/disponibilidad", label: t("panel.availability"), icon: <Calendar size={18} /> },
    ...(REVIEWS ? [{ href: "/panel/resenas", label: t("panel.reviews"), icon: <Star size={18} /> }] : []),
    // Solo proveedores de música tienen muestras de audio.
    ...(p.category === "musica" ? [{ href: "/panel/audio", label: t("panel.audio"), icon: <Music size={18} /> }] : []),
    { href: "/panel/configuracion", label: t("cfg.title"), icon: <Settings size={18} /> },
  ];
  return (
    <DashboardShell
      role="provider"
      nav={nav}
      footer={
        <NextLink href={`/${p.category}/${p.slug}`} target="_blank" className="flex items-center gap-2 text-sm font-semibold text-cian-profundo hover:text-tinta min-h-10">
          <Eye size={18} /> {t("panel.viewPublic")}
        </NextLink>
      }
    >
      {children}
    </DashboardShell>
  );
}
