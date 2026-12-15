"use client";
import { useRef, useState } from "react";
import type { ResponseTime, ServiceHours } from "@/lib/data/providers";
import { DAY_NAMES, formatDate, useT } from "@/lib/i18n";
import { cn, formatPhone, phoneDigits, useFlash, waLink } from "@/lib/hooks";
import { updateOverride } from "@/lib/store";
import { SaveBar } from "@/components/dashboard";
import { Button, Card, Chip, Field, Toast, buttonClass, inputClass } from "@/components/ui";
import { WhatsAppGlyph } from "@/components/icons";
import { useDemoProvider } from "../use-demo-provider";

// Texto provisional: la versión final la decide Gus.
const SUGGESTED = "Hola, {negocio}. Vi tu perfil en Planneo y me interesa cotizar un evento ({tipo_evento}, {fecha}).";
const VARS = [["{negocio}", "cfg.varBusiness"], ["{tipo_evento}", "cfg.varEvent"], ["{fecha}", "cfg.varDate"]] as const;
const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);
const DEFAULT_HOURS: ServiceHours = { days: [0, 1, 2, 3, 4, 5], from: "09:00", to: "19:00" };
const RESPONSES: ResponseTime[] = ["1h", "3h", "sameDay", "24h"];

type Draft = { phone: string; message: string; hours: ServiceHours; response: ResponseTime };

export default function ContactSettings() {
  const { t, lang } = useT();
  const { base, p } = useDemoProvider();
  const saved: Draft = { phone: formatPhone(p.whatsapp), message: p.waMessage ?? SUGGESTED, hours: p.hours ?? DEFAULT_HOURS, response: p.responseTime ?? "sameDay" };
  const [d, setD] = useState<Draft>(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [toast, flash] = useFlash();
  const area = useRef<HTMLTextAreaElement>(null);

  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const set = (patch: Partial<Draft>) => {
    setD((x) => ({ ...x, ...patch }));
    setErrors({});
    setConfirming(false);
  };

  const sampleDate = formatDate(lang, `${new Date().getFullYear() + 1}-03-13`);
  const text = d.message.replaceAll("{negocio}", p.name).replaceAll("{tipo_evento}", t("cfg.sampleEvent")).replaceAll("{fecha}", sampleDate);
  // Los números de ejemplo podrían ser de alguien: el botón de prueba solo abre WhatsApp con un número propio ya guardado.
  const isSample = phoneDigits(p.whatsapp) === phoneDigits(base.whatsapp);
  const canTest = !isSample && !dirty;

  const insert = (token: string) => {
    const el = area.current;
    const a = el?.selectionStart ?? d.message.length;
    const b = el?.selectionEnd ?? a;
    const next = d.message.slice(0, a) + token + d.message.slice(b);
    if (next.length > 300) return;
    set({ message: next });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(a + token.length, a + token.length);
    });
  };

  const commit = () => {
    const n: Draft = { ...d, phone: formatPhone(d.phone), message: d.message.trim() };
    updateOverride(p.id, { whatsapp: `52${phoneDigits(n.phone)}`, waMessage: n.message, hours: n.hours, responseTime: n.response });
    setD(n);
    setConfirming(false);
    flash(t("cfg.saved"));
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (phoneDigits(d.phone).length !== 10) errs.phone = t("reg.invalidPhone");
    if (!d.message.trim()) errs.message = t("reg.required");
    if (!d.hours.days.length) errs.hours = t("cfg.daysError");
    else if (d.hours.to <= d.hours.from) errs.hours = t("cfg.hoursError");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (phoneDigits(d.phone) !== phoneDigits(p.whatsapp)) return setConfirming(true);
    commit();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
      <form onSubmit={save} noValidate className="min-w-0 flex flex-col gap-5">
        <Card className="p-5 sm:p-7 flex flex-col gap-6">
          <div className="sm:max-w-[360px]">
            <Field label={t("cfg.number")} htmlFor="cf-phone" hint={t("cfg.numberHint")} error={errors.phone}>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-[15px] text-tinta-suave pointer-events-none">+52</span>
                <input id="cf-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={d.phone} onChange={(e) => set({ phone: e.target.value })} className={cn(inputClass, "pl-12 tabular-nums")} />
              </div>
            </Field>
          </div>
          <div>
            <Field label={t("cfg.message")} htmlFor="cf-msg" hint={t("cfg.messageHint")} error={errors.message}>
              <textarea ref={area} id="cf-msg" rows={4} maxLength={300} value={d.message} onChange={(e) => set({ message: e.target.value })} className={cn(inputClass, "resize-y")} />
            </Field>
            <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={t("cfg.insert")}>
              <span className="text-[13px] font-semibold text-tinta-suave mr-1">{t("cfg.insert")}</span>
              {VARS.map(([token, key]) => (
                <Button key={token} variant="secondary" size="sm" onClick={() => insert(token)}>{t(key)}</Button>
              ))}
              {d.message !== SUGGESTED && <Button variant="ghost" size="sm" onClick={() => set({ message: SUGGESTED })}>{t("cfg.resetMessage")}</Button>}
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-7 flex flex-col gap-6">
          <fieldset className="min-w-0">
            <legend className="text-lg font-semibold tracking-[-0.01em]">{t("cfg.hours")}</legend>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t("cfg.days")}>
              {DAY_NAMES[lang].map((name, i) => (
                <Chip key={name} active={d.hours.days.includes(i)} onClick={() => set({ hours: { ...d.hours, days: d.hours.days.includes(i) ? d.hours.days.filter((x) => x !== i) : [...d.hours.days, i].sort() } })}>{name}</Chip>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 max-w-[320px]">
              {(["from", "to"] as const).map((k) => (
                <Field key={k} label={t(`cfg.${k}`)} htmlFor={`cf-${k}`}>
                  <select id={`cf-${k}`} value={d.hours[k]} onChange={(e) => set({ hours: { ...d.hours, [k]: e.target.value } })} className={inputClass}>
                    {HOURS.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </Field>
              ))}
            </div>
            {errors.hours && <p role="alert" className="mt-2 text-xs font-semibold text-peligro">{errors.hours}</p>}
          </fieldset>
          <div className="sm:max-w-[320px]">
            <Field label={t("cfg.response")} htmlFor="cf-resp">
              <select id="cf-resp" value={d.response} onChange={(e) => set({ response: e.target.value as ResponseTime })} className={inputClass}>
                {RESPONSES.map((r) => <option key={r} value={r}>{t(`cfg.response.${r}`)}</option>)}
              </select>
            </Field>
          </div>
        </Card>

        {confirming ? (
          <div role="alertdialog" aria-labelledby="cf-ct" aria-describedby="cf-cd" className="ex-pop sticky bottom-4 z-30 rounded-[18px] border border-borde-input bg-superficie p-5 shadow-card">
            <p id="cf-ct" className="text-base font-semibold">{t("cfg.confirmTitle", { n: formatPhone(d.phone) })}</p>
            <p id="cf-cd" className="mt-1 text-sm text-tinta-suave">{t("cfg.confirmText")}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button autoFocus onClick={commit}>{t("cfg.confirmYes")}</Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>{t("profile.cancel")}</Button>
            </div>
          </div>
        ) : (
          <SaveBar
            dirty={dirty}
            error={Object.keys(errors).length ? t("pf.fix") : undefined}
            onDiscard={() => {
              setD(saved);
              setErrors({});
            }}
          />
        )}
      </form>

      <aside className="min-w-0 max-w-[420px] xl:sticky xl:top-10">
        <p className="mb-3 text-[13px] font-semibold text-tinta-suave">{t("cfg.preview")}</p>
        <div className="rounded-[24px] border border-borde-card bg-crema-hundido p-4">
          <p className="w-fit max-w-full rounded-[16px] rounded-tl-[4px] bg-superficie px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words shadow-sm">{text}</p>
        </div>
        {canTest ? (
          <a href={waLink(p.whatsapp, text)} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "md", "mt-4 w-full")}><WhatsAppGlyph size={18} /> {t("cfg.test")}</a>
        ) : (
          <button type="button" disabled className={buttonClass("whatsapp", "md", "mt-4 w-full")}><WhatsAppGlyph size={18} /> {t("cfg.test")}</button>
        )}
        <p className="mt-2 text-[13px] text-tinta-suave">{t(canTest ? "cfg.testHint" : dirty ? "cfg.testDirty" : "cfg.testSample")}</p>
      </aside>
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}
