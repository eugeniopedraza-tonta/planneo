"use client";
import { useState } from "react";
import { EVENT_TYPES } from "@/lib/data/catalog";
import { PROVIDERS } from "@/lib/data/providers";
import { todayISO } from "@/lib/date";
import { cn, useFlash } from "@/lib/hooks";
import { formatDate, useT } from "@/lib/i18n";
import { patchState, useStore } from "@/lib/store";
import { SettingsCard } from "@/components/settings";
import { Button, Field, Toast, inputClass } from "@/components/ui";

const EMPTY = { providerId: "", quote: "", author: "", event: "", consent: false };

export default function TestimonialSettings() {
  const { t, l, lang } = useT();
  const added = useStore((s) => s.addedTestimonials);
  const hidden = useStore((s) => s.hiddenTestimonials);
  const overrides = useStore((s) => s.overrides);
  const [d, setD] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof EMPTY, string>>>({});
  const [toast, flash] = useFlash();
  const nameOf = (id: string) => overrides[id]?.name ?? PROVIDERS.find((p) => p.id === id)?.name ?? "";
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => {
    setD({ ...d, [k]: v });
    setErrors({ ...errors, [k]: undefined });
  };

  const list = [
    ...added.map((x) => ({ ...x, sample: false })),
    ...PROVIDERS.flatMap((p) => p.testimonials.map((x, i) => ({ ...x, id: `${p.id}-t${i}`, providerId: p.id, consentAt: "", sample: true }))),
  ];

  const publish = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!d.providerId) errs.providerId = t("reg.required");
    if (!d.quote.trim()) errs.quote = t("reg.required");
    if (!d.author.trim()) errs.author = t("reg.required");
    if (!d.event) errs.event = t("reg.required");
    if (!d.consent) errs.consent = t("adm.t.consentError");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    patchState({
      addedTestimonials: [
        { id: `t${Date.now()}`, providerId: d.providerId, quote: d.quote.trim().replace(/^["“]|["”]$/g, ""), author: d.author.trim(), event: EVENT_TYPES.find((x) => x.slug === d.event)!.name, consentAt: todayISO() },
        ...added,
      ],
    });
    flash(t("adm.t.published", { x: nameOf(d.providerId) }));
    setD(EMPTY);
  };
  const toggle = (id: string) => patchState({ hiddenTestimonials: hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id] });

  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <SettingsCard title={t("adm.t.new")} lead={t("adm.t.lead")}>
        <form onSubmit={publish} noValidate className="mt-5 flex flex-col gap-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label={t("adm.t.provider")} htmlFor="ts-p" error={errors.providerId}>
              <select id="ts-p" value={d.providerId} onChange={(e) => set("providerId", e.target.value)} className={inputClass}>
                <option value="">{t("adm.t.pick")}</option>
                {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{nameOf(p.id)}</option>)}
              </select>
            </Field>
            <Field label={t("search.event")} htmlFor="ts-e" error={errors.event}>
              <select id="ts-e" value={d.event} onChange={(e) => set("event", e.target.value)} className={inputClass}>
                <option value="">—</option>
                {EVENT_TYPES.map((x) => <option key={x.slug} value={x.slug}>{l(x.name)}</option>)}
              </select>
            </Field>
          </div>
          <Field label={t("adm.t.quote")} htmlFor="ts-q" error={errors.quote}>
            <textarea id="ts-q" rows={3} maxLength={400} value={d.quote} onChange={(e) => set("quote", e.target.value)} className={cn(inputClass, "resize-y leading-relaxed")} />
          </Field>
          <Field label={t("adm.t.author")} htmlFor="ts-a" error={errors.author} hint={t("adm.t.authorHint")}>
            <input id="ts-a" maxLength={80} value={d.author} onChange={(e) => set("author", e.target.value)} className={inputClass} />
          </Field>
          <div>
            <label className="flex items-start gap-3 text-[15px] cursor-pointer">
              <input type="checkbox" checked={d.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent} className="mt-0.5 size-[18px] shrink-0 accent-[#0B6E7F]" />
              {t("adm.t.consent")}
            </label>
            {errors.consent && <p role="alert" className="mt-1.5 text-xs font-semibold text-peligro">{errors.consent}</p>}
          </div>
          <div><Button type="submit">{t("adm.t.publish")}</Button></div>
        </form>
      </SettingsCard>

      <SettingsCard title={t("adm.t.list", { n: list.length })}>
        <ul className="mt-3">
          {list.map((x) => {
            const off = hidden.includes(x.id);
            return (
              <li key={x.id} className="flex items-start justify-between gap-4 py-4 border-t border-borde-card first:border-t-0">
                <div className={cn("min-w-0", off && "opacity-60")}>
                  <p className="text-[15px] leading-relaxed" lang="es">“{x.quote}”</p>
                  <p className="mt-1 text-[13px] text-tinta-suave">{x.author} · {l(x.event)} · {nameOf(x.providerId)}</p>
                  <p className="mt-0.5 text-[13px] text-tinta-suave">{off && <strong className="font-semibold text-tinta">{t("adm.t.hidden")} · </strong>}{x.sample ? t("adm.t.sample") : t("adm.t.consentOn", { d: formatDate(lang, x.consentAt) })}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => toggle(x.id)}>{off ? t("adm.t.show") : t("adm.t.hide")}</Button>
              </li>
            );
          })}
        </ul>
      </SettingsCard>
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}
