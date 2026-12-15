"use client";
import { useT } from "@/lib/i18n";
import { updateAccount, useStore, type Notice } from "@/lib/store";
import { SettingsCard } from "@/components/settings";
import { useDemoProvider } from "../../use-demo-provider";

const NOTICES: Notice[] = ["status", "weekly", "calendar", "news"];
/** Lo necesario viene encendido; las novedades solo si la persona las pide. */
const DEFAULTS: Record<Notice, boolean> = { status: true, weekly: true, calendar: true, news: false };

export default function NoticeSettings() {
  const { t } = useT();
  const { p } = useDemoProvider();
  const email = useStore((s) => s.session?.email) ?? "";
  const saved = useStore((s) => s.accounts[p.id]?.notices);
  const value = { ...DEFAULTS, ...saved };
  return (
    <div className="max-w-[720px]">
      <SettingsCard title={t("cfg.notices")} lead={t("cfg.noticesLead", { email })}>
        <ul className="mt-4">
          {NOTICES.map((n) => (
            <li key={n} className="border-t border-borde-card">
              <label className="flex items-center justify-between gap-6 py-4 cursor-pointer">
                <span>
                  <span className="block text-[15px] font-medium">{t(`cfg.notice.${n}`)}</span>
                  <span className="block mt-0.5 text-sm text-tinta-suave">{t(`cfg.notice.${n}Text`)}</span>
                </span>
                <input type="checkbox" role="switch" checked={value[n]} onChange={(e) => updateAccount(p.id, { notices: { ...saved, [n]: e.target.checked } })} className="peer sr-only" />
                <span aria-hidden="true" className="shrink-0 w-12 h-7 rounded-full bg-borde-input p-0.5 transition-colors peer-checked:bg-cian-profundo peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cian-profundo after:block after:size-6 after:rounded-full after:bg-superficie after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </li>
          ))}
        </ul>
        <p className="pt-4 border-t border-borde-card text-[13px] text-tinta-suave">{t("cfg.noticesNote")}</p>
      </SettingsCard>
    </div>
  );
}
