"use client";
import { useT } from "@/lib/i18n";
import { PageHead, SettingsTabs } from "@/components/dashboard";

const BASE = "/admin/configuracion";

export default function AdminSettingsLayout({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const tabs = [
    { href: BASE, label: t("adm.tab.approval") },
    { href: `${BASE}/testimonios`, label: t("adm.tab.testimonials") },
    { href: `${BASE}/sitio`, label: t("adm.tab.site") },
    { href: `${BASE}/equipo`, label: t("adm.tab.team") },
    { href: `${BASE}/sistema`, label: t("adm.tab.system") },
  ];
  return (
    <>
      <PageHead title={t("cfg.title")} lead={t("adm.lead")} />
      <SettingsTabs label={t("cfg.title")} tabs={tabs} />
      {children}
    </>
  );
}
