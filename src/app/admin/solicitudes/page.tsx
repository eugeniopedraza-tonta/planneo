"use client";
import { CATEGORIES } from "@/lib/data/catalog";
import { SIGNUP_REQUESTS } from "@/lib/data/admin";
import { formatDate, useT } from "@/lib/i18n";
import { setRequestStatus, useStore } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { Button, Card } from "@/components/ui";
import { Check, X } from "@/components/icons";

export default function AdminRequests() {
  const { t, l, lang } = useT();
  const decided = useStore((s) => s.requests);
  const registered = useStore((s) => s.registered);
  return (
    <>
      <PageHead title={t("admin.requests")} />
      <div className="flex flex-col gap-4 max-w-[900px]">
        {registered && (
          <Card className="p-5 rounded-[20px] border-cian">
            <p className="text-[15px] font-semibold">{registered.business}</p>
            <p className="text-sm text-tinta-suave">{registered.email} · {t("admin.status.pending")}</p>
          </Card>
        )}
        {SIGNUP_REQUESTS.map((r) => {
          const st = decided[r.id] ?? "pending";
          const cat = CATEGORIES.find((c) => c.slug === r.category)!;
          return (
            <Card key={r.id} className="p-5 rounded-[20px] flex flex-wrap gap-5 items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.photo} alt="" className="size-20 rounded-[14px] object-cover shrink-0" />
              <div className="flex-1 min-w-[220px]">
                <p className="text-base font-semibold">{r.business}</p>
                <p className="mt-0.5 text-sm text-tinta-suave">{l(cat.short)} · {r.zone} · {r.contact}</p>
                <p className="mt-1.5 text-sm text-tinta" lang="es">{r.note}</p>
                <p className="mt-1 text-xs text-tinta-suave">{t("admin.submitted", { d: formatDate(lang, r.submitted) })} · {r.email} · {r.whatsapp}</p>
              </div>
              {st === "pending" ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setRequestStatus(r.id, "approved")}><Check size={16} /> {t("admin.approve")}</Button>
                  <Button size="sm" variant="secondary" onClick={() => setRequestStatus(r.id, "rejected")}><X size={16} /> {t("admin.reject")}</Button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className={st === "approved" ? "text-sm font-semibold text-cian-profundo" : "text-sm font-semibold text-tinta-suave"}>{st === "approved" ? t("admin.approved") : t("admin.rejected")}</span>
                  <Button size="sm" variant="ghost" onClick={() => setRequestStatus(r.id, "pending")}>{t("admin.undo")}</Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
