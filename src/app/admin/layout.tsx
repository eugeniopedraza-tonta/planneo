"use client";
import { SIGNUP_REQUESTS } from "@/lib/data/admin";
import { DEMO_ACCESS } from "@/lib/demo";
import { useT } from "@/lib/i18n";
import { resetDemo, useStore } from "@/lib/store";
import { DashboardShell } from "@/components/dashboard";
import { Chart, Inbox, Shield, Users } from "@/components/icons";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const decided = useStore((s) => s.requests);
  const pending = SIGNUP_REQUESTS.filter((r) => !decided[r.id] || decided[r.id] === "pending").length;
  const nav = [
    { href: "/admin", label: t("admin.overview"), icon: <Shield size={18} /> },
    { href: "/admin/proveedores", label: t("admin.providers"), icon: <Users size={18} /> },
    { href: "/admin/solicitudes", label: t("admin.requests"), icon: <Inbox size={18} />, badge: pending },
    { href: "/admin/metricas", label: t("admin.metrics"), icon: <Chart size={18} /> },
  ];
  return (
    <DashboardShell
      role="admin"
      nav={nav}
      footer={DEMO_ACCESS &&
        <button type="button" onClick={() => { resetDemo(); window.location.href = "/"; }} className="self-start text-sm font-medium text-tinta-suave hover:text-tinta min-h-10 cursor-pointer">
          {t("admin.resetDemo")}
        </button>
      }
    >
      {children}
    </DashboardShell>
  );
}
