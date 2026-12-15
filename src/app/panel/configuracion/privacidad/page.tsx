"use client";
import { useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { SettingsCard } from "@/components/settings";
import { Button, ButtonLink } from "@/components/ui";
import { useDemoProvider } from "../../use-demo-provider";

export default function PrivacySettings() {
  const { t } = useT();
  const { p, override, clickLog } = useDemoProvider();
  const account = useStore((s) => s.accounts[p.id]);
  const email = useStore((s) => s.session?.email);

  const download = () => {
    const { reviews: _reviews, ...profile } = p;
    void _reviews;
    const data = { perfil: profile, disponibilidad: override.days ?? {}, cuenta: { ...account, email }, clicksWhatsApp: clickLog.filter((c) => c.id === p.id).map((c) => ({ fecha: new Date(c.at).toISOString(), pagina: c.from })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `planneo-${p.slug}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <SettingsCard title={t("cfg.publicData")}>
        <p className="mt-3 text-[15px] leading-relaxed">{t("cfg.publicDataYes")}</p>
        <p className="mt-3 text-[15px] leading-relaxed">{t("cfg.publicDataNo")}</p>
      </SettingsCard>
      <SettingsCard title={t("cfg.download")} lead={t("cfg.downloadText")}>
        <Button variant="secondary" className="mt-5" onClick={download}>{t("cfg.download")}</Button>
      </SettingsCard>
      <SettingsCard title={t("cfg.docs")}>
        <div className="mt-4 flex flex-wrap gap-2">
          <ButtonLink href="/privacidad" variant="secondary">{t("footer.privacy")}</ButtonLink>
          <ButtonLink href="/terminos" variant="secondary">{t("footer.terms")}</ButtonLink>
        </div>
      </SettingsCard>
    </div>
  );
}
