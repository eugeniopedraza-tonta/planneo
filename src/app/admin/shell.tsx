"use client";
import { useT } from "@/lib/i18n";
import { DashboardShell } from "@/components/dashboard";
import { useRequests } from "./use-requests";
import { Chart, Inbox, Settings, Shield, Users } from "@/components/icons";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const { pending } = useRequests();
  const nav = [
    { href: "/admin", label: t("admin.overview"), icon: <Shield size={18} /> },
    { href: "/admin/proveedores", label: t("admin.providers"), icon: <Users size={18} /> },
    { href: "/admin/solicitudes", label: t("admin.requests"), icon: <Inbox size={18} />, badge: pending },
    { href: "/admin/metricas", label: t("admin.metrics"), icon: <Chart size={18} /> },
    { href: "/admin/configuracion", label: t("cfg.title"), icon: <Settings size={18} /> },
  ];
  return (
    <DashboardShell
      role="admin"
      nav={nav}
    >
      {children}
    </DashboardShell>
  );
}
