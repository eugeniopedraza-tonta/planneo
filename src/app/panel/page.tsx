"use client";
import NextLink from "next/link";
import { ratingOf } from "@/lib/data/providers";
import { REVIEWS } from "@/lib/flags";
import { formatDate, useT } from "@/lib/i18n";
import { pctChange, weekly as weeklyFor } from "@/lib/metrics";
import { cn } from "@/lib/hooks";
import { BarChart, PageHead, StatCard } from "@/components/dashboard";
import { Card, Stars } from "@/components/ui";
import { ArrowRight, Check } from "@/components/icons";
import { useDemoProvider } from "./use-demo-provider";

export default function PanelHome() {
  const { t, l, lang } = useT();
  const { p, clickLog } = useDemoProvider();
  const r = ratingOf(p.reviews);
  const weekly = weeklyFor([p.id], clickLog, lang);
  const last = weekly[weekly.length - 1];
  const prev = weekly[weekly.length - 2];
  const pendingReplies = p.reviews.filter((rv) => !rv.reply).length;
  const hasFaqs = !!p.faqs?.length;
  const completeness = Math.min(100, 55 + Math.min(p.photos.length, 8) * 4 + (hasFaqs ? 13 : 0));

  return (
    <>
      <PageHead title={t("panel.hello", { name: p.name })} lead={t("panel.helloLead")} />
      <div className={cn("grid grid-cols-2 gap-4", REVIEWS ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
        <StatCard label={t("panel.views")} value={last.views} note={t("panel.last7")} delta={pctChange(last.views, prev.views)} />
        <StatCard label={t("panel.clicks")} value={last.clicks} note={t("panel.last7")} delta={pctChange(last.clicks, prev.clicks)} />
        {REVIEWS && <StatCard label={t("panel.rating")} value={r.avg.toFixed(1)} note={t("card.reviews", { n: r.count })} />}
        <StatCard label={t("panel.favorites")} value={38} note={lang === "es" ? "en los últimos 30 días" : "in the last 30 days"} />
      </div>

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-5">{t("panel.weekly")}</h2>
          <BarChart data={weekly} valueKey="clicks" label={t("panel.weekly")} />
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold">{t("panel.completeness", { n: completeness })}</h2>
          <div className="mt-3 h-2.5 rounded-full bg-crema-hundido overflow-hidden">
            <div className="h-full bg-cian rounded-full" style={{ width: `${completeness}%` }} />
          </div>
          <p className="mt-5 text-[13px] font-semibold text-tinta-suave">{t("panel.todo")}</p>
          <ul className="mt-2 flex flex-col">
            {[
              { href: "/panel/fotos", label: t("panel.todo1"), done: p.photos.length >= 8 },
              { href: "/panel/disponibilidad", label: t("panel.todo2"), done: false },
              ...(REVIEWS ? [{ href: "/panel/resenas", label: t("panel.todo3"), done: pendingReplies === 0 }] : []),
              { href: "/panel/perfil#faqs", label: t("panel.todo4"), done: hasFaqs },
            ].map((x) => (
              <li key={x.href}>
                <NextLink href={x.href} className="flex items-center gap-3 min-h-11 text-[15px] text-tinta hover:text-cian-profundo">
                  <span className={x.done ? "size-5 rounded-full bg-cian grid place-items-center" : "size-5 rounded-full border-2 border-borde-input"}>{x.done && <Check size={12} strokeWidth={3} />}</span>
                  <span className={x.done ? "line-through text-tinta-suave" : ""}>{x.label}</span>
                  <ArrowRight size={16} className="ml-auto text-tinta-suave" />
                </NextLink>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {!REVIEWS && (
        <Card className="mt-6 p-6">
          <h2 className="text-lg font-semibold">{t("panel.testimonials")}</h2>
          <p className="mt-1 text-sm text-tinta-suave">{t("panel.testimonialsLead")}</p>
          {p.testimonials.map((tm, i) => (
            <figure key={i} className="border-t border-borde-card mt-4 pt-4">
              <blockquote className="text-[15px] leading-relaxed" lang="es">“{tm.quote}”</blockquote>
              <figcaption className="mt-1.5 text-[13px] text-tinta-suave">{tm.author} · {l(tm.event)}</figcaption>
            </figure>
          ))}
        </Card>
      )}
      {REVIEWS && <Card className="mt-6 p-6">
        <div className="flex items-center justify-between gap-4 mb-2">
          <h2 className="text-lg font-semibold">{t("panel.latestReviews")}</h2>
          <NextLink href="/panel/resenas" className="text-sm font-semibold text-cian-profundo hover:text-tinta min-h-11 inline-flex items-center">{t("panel.reviews")}</NextLink>
        </div>
        {p.reviews.slice(0, 3).map((rv) => (
          <div key={rv.id} className="border-t border-borde-card py-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[15px] font-semibold">{rv.author}</span>
              <Stars value={rv.rating} size={13} />
              <span className="text-[13px] text-tinta-suave">{l(rv.event)} · {formatDate(lang, rv.date)}</span>
            </div>
            <p className="mt-1.5 text-sm text-tinta-suave line-clamp-2" lang="es">{rv.text}</p>
          </div>
        ))}
      </Card>}
    </>
  );
}
