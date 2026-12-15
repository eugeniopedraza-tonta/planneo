"use client";
import { DEMO_ACCESS } from "@/lib/demo";
import { useT } from "@/lib/i18n";
import { resetDemo } from "@/lib/store";
import { ConfirmButton, SettingsCard } from "@/components/settings";

export default function SystemSettings() {
  const { t } = useT();
  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <SettingsCard title={t("adm.demoAccess")} lead={t(DEMO_ACCESS ? "adm.demoOn" : "adm.demoOff")}>
        <p className="mt-3 text-[13px] text-tinta-suave">{t("adm.demoHow")}</p>
      </SettingsCard>
      {DEMO_ACCESS && (
        <SettingsCard title={t("admin.resetDemo")} lead={t("adm.resetText")}>
          <div className="mt-5">
            <ConfirmButton label={t("admin.resetDemo")} ask={t("adm.resetConfirm")} yes={t("adm.resetYes")} onConfirm={() => { resetDemo(); window.location.href = "/"; }} />
          </div>
        </SettingsCard>
      )}
    </div>
  );
}
