"use client";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import { getCategory } from "@/lib/data/catalog";
import { PROVIDERS } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { setProviderStatus, useStore, type ProviderStatus } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { Button, Card, Toast, VerifiedBadge, inputClass } from "@/components/ui";
import { Link as LinkIcon, Upload } from "@/components/icons";
import { baseClicks } from "../mock";

const STATUSES: ProviderStatus[] = ["published", "pending", "draft", "paused"];
const DOT: Record<ProviderStatus, string> = { published: "bg-cian", pending: "bg-borde-input", draft: "bg-crema-hundido border border-borde-input", paused: "bg-tinta-suave" };

export default function AdminProviders() {
  const { t, l } = useT();
  const status = useStore((s) => s.providerStatus);
  const clicks = useStore((s) => s.clicks);
  const overrides = useStore((s) => s.overrides);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<ProviderStatus | "">("");
  const [toast, setToast] = useState<string | null>(null);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2800); };

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return PROVIDERS.filter((p) => {
      const st = status[p.id] ?? "published";
      if (filter && st !== filter) return false;
      const name = overrides[p.id]?.name ?? p.name;
      return !n || `${name} ${p.zone} ${p.category}`.toLowerCase().includes(n);
    });
  }, [q, filter, status, overrides]);

  return (
    <>
      <PageHead
        title={t("admin.providers")}
        action={<Button variant="secondary" onClick={() => flash(t("admin.importDone"))}><Upload size={18} /> {t("admin.importCsv")}</Button>}
      />
      <div className="flex flex-wrap gap-3 mb-5">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("admin.search")} aria-label={t("admin.search")} className={cn(inputClass, "max-w-[320px]")} />
        <select value={filter} onChange={(e) => setFilter(e.target.value as ProviderStatus | "")} aria-label={t("admin.status")} className={cn(inputClass, "max-w-[200px]")}>
          <option value="">{t("admin.status")}: —</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`admin.status.${s}`)}</option>)}
        </select>
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[13px] text-tinta-suave">
            <tr>
              <th className="px-5 py-3.5 font-semibold">{t("admin.providers")}</th>
              <th className="px-3 py-3.5 font-semibold">{t("favs.category")}</th>
              <th className="px-3 py-3.5 font-semibold">{t("favs.zone")}</th>
              <th className="px-3 py-3.5 font-semibold text-right">{t("admin.clicks")}</th>
              <th className="px-3 py-3.5 font-semibold">{t("admin.status")}</th>
              <th className="px-5 py-3.5 font-semibold text-right">{t("admin.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const st = status[p.id] ?? "published";
              return (
                <tr key={p.id} className="border-t border-borde-card">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.photos[0]} alt="" className="size-10 rounded-[10px] object-cover shrink-0" />
                      <div className="min-w-0">
                        <NextLink href={`/${p.category}/${p.slug}`} target="_blank" className="font-semibold text-tinta hover:text-cian-profundo">{overrides[p.id]?.name ?? p.name}</NextLink>
                        {p.verified && <div className="mt-0.5"><VerifiedBadge small /></div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-tinta-suave">{l(getCategory(p.category)!.short)}</td>
                  <td className="px-3 py-3 text-tinta-suave">{p.zone}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{baseClicks(p.id) + (clicks[p.id] ?? 0)}</td>
                  <td className="px-3 py-3">
                    <label className="inline-flex items-center gap-2">
                      <span className={cn("size-2.5 rounded-full", DOT[st])} aria-hidden="true" />
                      <select value={st} onChange={(e) => setProviderStatus(p.id, e.target.value as ProviderStatus)} aria-label={`${t("admin.status")} · ${p.name}`} className="bg-transparent border border-borde-card rounded-[8px] px-2 min-h-9 text-sm cursor-pointer">
                        {STATUSES.map((s) => <option key={s} value={s}>{t(`admin.status.${s}`)}</option>)}
                      </select>
                    </label>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`https://planneo.com.mx/reclamar/${p.slug}-${p.id}`).catch(() => {});
                        flash(t("admin.copied"));
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-cian-profundo hover:text-tinta min-h-10 cursor-pointer"
                    >
                      <LinkIcon size={15} /> {t("admin.claimLink")}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      {toast && <Toast>{toast}</Toast>}
    </>
  );
}
