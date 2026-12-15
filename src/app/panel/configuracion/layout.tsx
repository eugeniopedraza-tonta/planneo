"use client";
import { useT } from "@/lib/i18n";
import { PageHead, SettingsTabs } from "@/components/dashboard";

const BASE = "/panel/configuracion";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const tabs = [
    { href: BASE, label: t("cfg.contact") },
    { href: `${BASE}/visibilidad`, label: t("cfg.visibility") },
    { href: `${BASE}/cuenta`, label: t("cfg.account") },
    { href: `${BASE}/avisos`, label: t("cfg.notices") },
    { href: `${BASE}/privacidad`, label: t("cfg.privacy") },
  ];
  return (
    <>
      <PageHead title={t("cfg.title")} lead={t("cfg.lead")} />
      <SettingsTabs label={t("cfg.title")} tabs={tabs} />
      {children}
    </>
  );
}
