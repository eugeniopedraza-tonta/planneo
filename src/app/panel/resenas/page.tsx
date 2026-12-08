"use client";
import { useState } from "react";
import { ratingOf } from "@/lib/data/providers";
import { formatDate, useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { setReply } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { Button, Card, Stars, inputClass } from "@/components/ui";
import { useDemoProvider } from "../use-demo-provider";

export default function PanelReviews() {
  const { t, l, lang } = useT();
  const { p } = useDemoProvider();
  const r = ratingOf(p.reviews);
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState("");

  return (
    <>
      <PageHead title={t("panel.reviews")} lead={t("panel.reviewsLead")} action={<Stars value={r.avg} size={18} showValue count={r.count} />} />
      <div className="flex flex-col gap-4 max-w-[820px]">
        {p.reviews.map((rv) => (
          <Card key={rv.id} className="p-5 rounded-[20px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[15px] font-semibold">{rv.author}</span>
              <Stars value={rv.rating} size={14} />
              <span className="text-[13px] text-tinta-suave">{l(rv.event)} · {formatDate(lang, rv.date)}</span>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-tinta-suave" lang="es">{rv.text}</p>
            {rv.reply && open !== rv.id && (
              <div className="mt-3 pl-4 border-l-2 border-cian">
                <p className="text-[13px] font-semibold">{t("profile.providerReply")}</p>
                <p className="mt-1 text-sm text-tinta-suave">{rv.reply}</p>
              </div>
            )}
            {open === rv.id ? (
              <form
                className="mt-4 flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!text.trim()) return;
                  setReply(rv.id, text.trim());
                  setOpen(null);
                }}
              >
                <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("panel.replyPh")} aria-label={t("panel.reply")} className={cn(inputClass, "resize-y")} autoFocus />
                <div className="flex gap-2">
                  <Button type="submit" size="sm">{t("panel.publishReply")}</Button>
                  <Button variant="ghost" size="sm" onClick={() => setOpen(null)}>{t("profile.cancel")}</Button>
                </div>
              </form>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setOpen(rv.id);
                  setText(rv.reply ?? "");
                }}
              >
                {rv.reply ? t("panel.editReply") : t("panel.reply")}
              </Button>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
