"use client";
import { dayStatus, type DayStatus } from "@/lib/data/providers";
import { formatDate, useT } from "@/lib/i18n";
import { cn, toISO } from "@/lib/hooks";
import { updateOverride } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { MonthCalendar } from "@/components/catalog";
import { Card } from "@/components/ui";
import { useDemoProvider } from "../use-demo-provider";

const CYCLE: Record<DayStatus, DayStatus> = { available: "tentative", tentative: "booked", booked: "available" };

export default function PanelAvailability() {
  const { t, lang } = useT();
  const { p, override } = useDemoProvider();
  const days = override.days ?? {};
  const statusOf = (iso: string) => days[iso] ?? dayStatus(p.id, iso);
  const setDay = (iso: string, st: DayStatus) => updateOverride(p.id, { days: { ...days, [iso]: st } });

  // Próximos 60 días: fechas apartadas o por confirmar, y conteos.
  const today = new Date();
  const next = Array.from({ length: 60 }, (_, i) => toISO(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)));
  const committed = next.filter((iso) => statusOf(iso) !== "available");
  const counts = { available: next.length - committed.length, tentative: committed.filter((d) => statusOf(d) === "tentative").length, booked: committed.filter((d) => statusOf(d) === "booked").length };

  return (
    <>
      <PageHead title={t("panel.availability")} lead={t("panel.availabilityLead")} />
      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <Card className="p-6">
          <MonthCalendar months={2} statusOf={statusOf} onToggle={(iso) => setDay(iso, CYCLE[statusOf(iso)])} />
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold">{t("panel.upcoming")}</h2>
          <p className="mt-1 text-[13px] text-tinta-suave">{t("panel.next60")}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {([["available", "bg-cian-tinte"], ["tentative", "bg-superficie border border-dashed border-borde-input"], ["booked", "bg-crema-hundido"]] as const).map(([k, cls]) => (
              <div key={k} className={cn("rounded-[12px] py-2.5", cls)}>
                <p className="text-xl font-bold tabular-nums">{counts[k]}</p>
                <p className="text-xs text-tinta-suave">{t(k === "available" ? "profile.available" : k === "booked" ? "profile.booked" : "profile.tentative")}</p>
              </div>
            ))}
          </div>
          <ul className="mt-4 flex flex-col">
            {committed.length === 0 && <li className="text-sm text-tinta-suave py-3">{t("panel.upcomingEmpty")}</li>}
            {committed.slice(0, 8).map((iso) => {
              const st = statusOf(iso);
              return (
                <li key={iso} className="flex items-center gap-3 py-3 border-t border-borde-card">
                  <span className={cn("size-2.5 rounded-full shrink-0", st === "booked" ? "bg-tinta-suave" : "border border-dashed border-tinta-suave")} aria-hidden="true" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-medium first-letter:uppercase">{formatDate(lang, iso)}</span>
                    <span className="block text-xs text-tinta-suave">{t(st === "booked" ? "profile.booked" : "profile.tentative")}</span>
                  </span>
                  {st === "tentative" ? (
                    <button type="button" onClick={() => setDay(iso, "booked")} className="text-sm font-semibold text-cian-profundo hover:text-tinta min-h-10 px-2 cursor-pointer">{t("panel.confirm")}</button>
                  ) : (
                    <button type="button" onClick={() => setDay(iso, "available")} className="text-sm font-medium text-tinta-suave hover:text-tinta min-h-10 px-2 cursor-pointer">{t("panel.free")}</button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
