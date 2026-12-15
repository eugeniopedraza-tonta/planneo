"use client";
import NextLink from "next/link";
import { CATEGORIES } from "@/lib/data/catalog";
import { PROVIDERS } from "@/lib/data/providers";
import { SIGNUP_REQUESTS } from "@/lib/data/admin";
import { useT } from "@/lib/i18n";
import { ALL_IDS, pctChange, weekly as weeklyFor } from "@/lib/metrics";
import { useStore } from "@/lib/store";
import { BarChart, PageHead, StatCard } from "@/components/dashboard";
import { Card } from "@/components/ui";
import { ArrowRight } from "@/components/icons";
import { GOAL } from "./mock";

export default function AdminHome() {
  const { t, l, lang } = useT();
  const status = useStore((s) => s.providerStatus);
  const decided = useStore((s) => s.requests);
  const clickLog = useStore((s) => s.clickLog);
  const approved = SIGNUP_REQUESTS.filter((r) => decided[r.id] === "approved").length;
  const pending = SIGNUP_REQUESTS.filter((r) => !decided[r.id] || decided[r.id] === "pending").length;
  const active = PROVIDERS.filter((p) => (status[p.id] ?? "published") === "published").length + approved;
  const weekly = weeklyFor(ALL_IDS, clickLog, lang);
  const last = weekly[weekly.length - 1];
  const prev = weekly[weekly.length - 2];
  const max = Math.max(...CATEGORIES.map((c) => PROVIDERS.filter((p) => p.category === c.slug).length));

  return (
    <>
      <PageHead title={t("admin.title")} lead={t("admin.lead")} />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label={t("admin.weekClicks")} value={last.clicks} note={t("panel.last7")} delta={pctChange(last.clicks, prev.clicks)} />
        <StatCard label={t("admin.weekViews")} value={last.views.toLocaleString()} note={t("panel.last7")} delta={pctChange(last.views, prev.views)} />
        <StatCard label={t("admin.activeProviders")} value={active} />
        <StatCard label={t("admin.pending")} value={pending} />
      </div>

      <Card className="mt-6 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">{t("admin.goal")}</h2>
          <span className="text-[15px] font-semibold tabular-nums">{active} / {GOAL}</span>
        </div>
        <div className="mt-3 h-3 rounded-full bg-crema-hundido overflow-hidden">
          <div className="h-full bg-cian rounded-full" style={{ width: `${Math.min(100, (active / GOAL) * 100)}%` }} />
        </div>
      </Card>

      <div className="mt-6 grid xl:grid-cols-[1.6fr_1fr] gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-semibold">{t("admin.weekClicks")}</h2>
            <NextLink href="/admin/metricas" className="text-sm font-semibold text-cian-profundo hover:text-tinta inline-flex items-center gap-1 min-h-11">{t("admin.metrics")} <ArrowRight size={14} /></NextLink>
          </div>
          <BarChart data={weekly} valueKey="clicks" label={t("admin.weekClicks")} />
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">{t("admin.byCategory")}</h2>
          <ul className="flex flex-col gap-2.5">
            {CATEGORIES.map((c) => {
              const n = PROVIDERS.filter((p) => p.category === c.slug).length;
              return (
                <li key={c.slug} className="grid grid-cols-[110px_1fr_24px] items-center gap-3 text-sm">
                  <span className="truncate text-tinta-suave">{l(c.short)}</span>
                  <span className="h-2 rounded-full bg-crema-hundido overflow-hidden"><span className="block h-full bg-cian rounded-full" style={{ width: `${(n / max) * 100}%` }} /></span>
                  <span className="text-right font-semibold tabular-nums">{n}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
