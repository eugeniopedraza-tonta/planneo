"use client";
import { PROVIDERS } from "@/lib/data/providers";
import { NEW_PROVIDERS } from "@/lib/data/admin";
import { useT } from "@/lib/i18n";
import { ALL_IDS, last7, weekly as weeklyFor } from "@/lib/metrics";
import { useStore } from "@/lib/store";
import { BarChart, PageHead, StatCard } from "@/components/dashboard";
import { Card } from "@/components/ui";

export default function AdminMetrics() {
  const { t, lang } = useT();
  const clickLog = useStore((s) => s.clickLog);
  const weekly = weeklyFor(ALL_IDS, clickLog, lang).map((w, i) => ({ ...w, newProviders: NEW_PROVIDERS[i] }));
  const last = weekly[weekly.length - 1];
  const conv = ((last.clicks / last.views) * 100).toFixed(1);
  const top = [...PROVIDERS].map((p) => ({ p, c: last7(p.id, clickLog) })).sort((a, b) => b.c - a.c).slice(0, 6);
  const maxTop = top[0].c;
  return (
    <>
      <PageHead title={t("admin.metrics")} lead={t("admin.lead")} />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label={t("admin.clicks")} value={last.clicks} note={t("panel.last7")} />
        <StatCard label={t("admin.views")} value={last.views.toLocaleString()} note={t("panel.last7")} />
        <StatCard label={t("admin.conversion")} value={`${conv}%`} note={t("panel.last7")} />
        <StatCard label={t("admin.newProviders")} value={last.newProviders} note={t("panel.last7")} />
      </div>
      <div className="mt-6 grid xl:grid-cols-2 gap-6">
        <Card className="p-6"><h2 className="text-lg font-semibold mb-5">{t("admin.clicks")}</h2><BarChart data={weekly} valueKey="clicks" label={t("admin.clicks")} /></Card>
        <Card className="p-6"><h2 className="text-lg font-semibold mb-5">{t("admin.views")}</h2><BarChart data={weekly} valueKey="views" label={t("admin.views")} /></Card>
        <Card className="p-6"><h2 className="text-lg font-semibold mb-5">{t("admin.newProviders")}</h2><BarChart data={weekly} valueKey="newProviders" label={t("admin.newProviders")} /></Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">{t("admin.topProviders")}</h2>
          <ul className="flex flex-col gap-3">
            {top.map(({ p, c }) => (
              <li key={p.id} className="grid grid-cols-[minmax(0,160px)_1fr_28px] items-center gap-3 text-sm">
                <span className="truncate">{p.name}</span>
                <span className="h-2 rounded-full bg-crema-hundido overflow-hidden"><span className="block h-full bg-cian rounded-full" style={{ width: `${(c / maxTop) * 100}%` }} /></span>
                <span className="text-right font-semibold tabular-nums">{c}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
