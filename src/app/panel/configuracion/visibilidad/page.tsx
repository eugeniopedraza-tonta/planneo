"use client";
import NextLink from "next/link";
import { useState } from "react";
import { formatDate, useT } from "@/lib/i18n";
import { toISO, useFlash } from "@/lib/hooks";
import { pauseProvider, resumeProvider, useStore, type PauseReason } from "@/lib/store";
import { Button, Card, Chip, Field, Toast, buttonClass, inputClass } from "@/components/ui";
import { Clock, Eye, Pause } from "@/components/icons";
import { useDemoProvider } from "../../use-demo-provider";

const REASONS: PauseReason[] = ["vacation", "full", "other"];

export default function VisibilitySettings() {
  const { t, lang } = useT();
  const { p } = useDemoProvider();
  const status = useStore((s) => s.providerStatus[p.id]) ?? "published";
  const pause = useStore((s) => s.pauses[p.id]);
  const [reason, setReason] = useState<PauseReason>("vacation");
  const [onDate, setOnDate] = useState(false);
  const [until, setUntil] = useState("");
  const [error, setError] = useState("");
  const [toast, flash] = useFlash();

  const now = new Date();
  const tomorrow = toISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const paused = status === "paused";
  const live = status === "published";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onDate && (!until || until < tomorrow)) return setError(t("cfg.untilError"));
    pauseProvider(p.id, { reason, until: onDate ? until : "" });
    flash(t("cfg.pausedDone"));
  };

  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <Card className="p-5 sm:p-7 flex flex-wrap items-center gap-4">
        <span className={`size-12 shrink-0 grid place-items-center rounded-full ${live ? "bg-cian-tinte text-cian-profundo" : "bg-crema-hundido text-tinta"}`}>
          {live ? <Eye size={22} /> : paused ? <Pause size={22} /> : <Clock size={22} />}
        </span>
        <div className="flex-[1_1_260px] min-w-0" aria-live="polite">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{t(live ? "cfg.live" : paused ? "cfg.paused" : "cfg.review")}</h2>
          <p className="mt-1 text-[15px] text-tinta-suave">
            {paused && pause?.until ? t("cfg.pausedUntil", { d: formatDate(lang, pause.until) }) : t(live ? "cfg.liveText" : paused ? "cfg.pausedText" : "cfg.reviewText")}
          </p>
          {paused && pause && <p className="mt-1 text-[13px] text-tinta-suave">{t("cfg.reason")}: {t(`cfg.reason.${pause.reason}`)}</p>}
        </div>
        {paused ? (
          <Button
            variant="signal"
            onClick={() => {
              resumeProvider(p.id);
              flash(t("cfg.resumed"));
            }}
          >
            {t("cfg.resume")}
          </Button>
        ) : (
          live && <NextLink href={`/${p.category}/${p.slug}`} target="_blank" className={buttonClass("secondary", "md")}>{t("panel.viewPublic")}</NextLink>
        )}
      </Card>

      {live && (
        <Card className="p-5 sm:p-7">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{t("cfg.pauseTitle")}</h2>
          <p className="mt-1 text-[15px] text-tinta-suave">{t("cfg.pauseLead")}</p>
          <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-6">
            <fieldset className="min-w-0">
              <legend className="text-[13px] font-semibold text-tinta-suave mb-2">{t("cfg.reason")}</legend>
              <div className="flex flex-wrap gap-2">
                {REASONS.map((r) => <Chip key={r} active={reason === r} onClick={() => setReason(r)}>{t(`cfg.reason.${r}`)}</Chip>)}
              </div>
              <p className="mt-2 text-xs text-tinta-suave">{t("cfg.reasonHint")}</p>
            </fieldset>
            <fieldset className="min-w-0">
              <legend className="text-[13px] font-semibold text-tinta-suave mb-2">{t("cfg.until")}</legend>
              <div className="flex flex-wrap gap-2">
                <Chip active={!onDate} onClick={() => { setOnDate(false); setError(""); }}>{t("cfg.untilOpen")}</Chip>
                <Chip active={onDate} onClick={() => setOnDate(true)}>{t("cfg.untilDate")}</Chip>
              </div>
              {onDate && (
                <div className="mt-4 max-w-[240px]">
                  <Field label={t("cfg.untilLabel")} htmlFor="vs-until" error={error}>
                    <input id="vs-until" type="date" min={tomorrow} value={until} onChange={(e) => { setUntil(e.target.value); setError(""); }} className={inputClass} />
                  </Field>
                </div>
              )}
            </fieldset>
            <div><Button type="submit" variant="secondary">{t("cfg.pause")}</Button></div>
          </form>
        </Card>
      )}
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}
