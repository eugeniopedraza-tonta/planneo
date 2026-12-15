"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, EVENT_TYPES, PRICE_LABEL, type CategorySlug, type EventTypeSlug, type PriceTier } from "@/lib/data/catalog";
import { DEMO_ACCESS } from "@/lib/demo";
import { useT } from "@/lib/i18n";
import { todayISO } from "@/lib/date";
import { cn, useZones } from "@/lib/hooks";
import { login, setRegistered } from "@/lib/store";
import { Button, ButtonLink, Card, Container, Field, inputClass } from "@/components/ui";
import { AuthShell } from "@/components/auth-shell";

// Una foto por paso: negocio, servicio, fotos.
const STEP_PHOTOS = ["/photos/salon-elegante.jpg", "/photos/dj-consola.jpg", "/photos/fotografo-camara.jpg"];
import { Check, Trash, Upload } from "@/components/icons";

type Form = {
  business: string;
  contact: string;
  email: string;
  whatsapp: string;
  category: string;
  zone: string;
  events: string[];
  tier: PriceTier;
  description: string;
  instagram: string;
  terms: boolean;
};

export default function RegisterPage() {
  const { t, l } = useT();
  const router = useRouter();
  const zones = useZones();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [f, setF] = useState<Form>({ business: "", contact: "", email: "", whatsapp: "", category: "", zone: "San Pedro", events: [], tier: 2, description: "", instagram: "", terms: false });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => () => photos.forEach((u) => URL.revokeObjectURL(u)), [photos]);

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!f.business.trim()) e.business = t("reg.required");
      if (!f.contact.trim()) e.contact = t("reg.required");
      if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = t("reg.invalidEmail");
      if (f.whatsapp.replace(/\D/g, "").length !== 10) e.whatsapp = t("reg.invalidPhone");
    }
    if (s === 2) {
      if (!f.category) e.category = t("reg.required");
      if (!f.events.length) e.events = t("reg.pickEvent");
      if (!f.description.trim()) e.description = t("reg.required");
    }
    if (s === 3) {
      if (!f.terms) e.terms = t("reg.required");
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validate(step) && setStep((s) => s + 1);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) return next();
    if (!validate(3)) return;
    setRegistered({
      business: f.business.trim(),
      contact: f.contact.trim(),
      email: f.email.trim(),
      whatsapp: f.whatsapp,
      category: f.category as CategorySlug,
      zone: f.zone,
      submitted: todayISO(),
      note: f.description.trim(),
      events: f.events as EventTypeSlug[],
      tier: f.tier,
      instagram: f.instagram.trim(),
    });
    setDone(true);
    window.scrollTo({ top: 0 });
  };

  if (done) {
    return (
      <section className="py-20">
        <Container className="max-w-[640px]">
          <Card className="p-8 sm:p-10 text-center">
            <span className="mx-auto inline-grid place-items-center size-14 rounded-full bg-cian-tinte text-cian-profundo"><Check size={28} /></span>
            <h1 className="mt-5 text-2xl font-bold tracking-[-0.02em]">{t("reg.doneTitle")}</h1>
            <p className="mt-3 text-base text-tinta-suave leading-relaxed">{t("reg.doneLead", { email: f.email })}</p>
            <div className="mt-7 flex flex-wrap gap-3 justify-center">
              {DEMO_ACCESS && <Button
                onClick={() => {
                  login(f.email, "provider");
                  router.push("/panel");
                }}
              >
                {t("reg.goPanel")}
              </Button>}
              <ButtonLink href="/" variant="secondary">{t("reg.goHome")}</ButtonLink>
            </div>
          </Card>
        </Container>
      </section>
    );
  }

  const steps = [t("reg.s1"), t("reg.s2"), t("reg.s3")];
  return (
    <AuthShell photo={STEP_PHOTOS[step - 1]} title={t("prov.title")} points={[t("prov.b1.t"), t("prov.b2.t"), t("prov.b3.t")]} formWidth={600}>
      <div>
        <h1 className="text-[32px] sm:text-3xl font-bold tracking-[-0.025em]">{t("reg.title")}</h1>
        <p className="mt-3 text-base sm:text-[17px] text-tinta-suave">{t("reg.lead")}</p>

        <ol className="mt-8 flex gap-2" aria-label={t("reg.step", { n: step })}>
          {steps.map((s, i) => (
            <li key={s} className="flex-1">
              <span className={cn("block h-1.5 rounded-full", i + 1 <= step ? "bg-cian" : "bg-crema-hundido")} />
              <span className={cn("mt-2 block text-[13px]", i + 1 === step ? "font-semibold text-tinta" : "text-tinta-suave")}>{s}</span>
            </li>
          ))}
        </ol>

        <Card className="mt-6 p-6 sm:p-8">
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <p className="text-[13px] font-semibold text-tinta-suave">{t("reg.step", { n: step })}</p>
            {step === 1 && (
              <>
                <Field label={t("reg.business")} htmlFor="r-business" error={errors.business}>
                  <input id="r-business" value={f.business} onChange={(e) => set("business", e.target.value)} className={inputClass} autoComplete="organization" />
                </Field>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={t("reg.contact")} htmlFor="r-contact" error={errors.contact}>
                    <input id="r-contact" value={f.contact} onChange={(e) => set("contact", e.target.value)} className={inputClass} autoComplete="name" />
                  </Field>
                  <Field label={t("reg.whatsapp")} htmlFor="r-wa" error={errors.whatsapp}>
                    <input id="r-wa" inputMode="tel" placeholder="81 1234 5678" value={f.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className={inputClass} autoComplete="tel" />
                  </Field>
                </div>
                <Field label={t("reg.email")} htmlFor="r-email" error={errors.email}>
                  <input id="r-email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={inputClass} autoComplete="email" />
                </Field>
              </>
            )}
            {step === 2 && (
              <>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={t("reg.category")} htmlFor="r-cat" error={errors.category}>
                    <select id="r-cat" value={f.category} onChange={(e) => set("category", e.target.value)} className={inputClass}>
                      <option value="">{t("reg.chooseCategory")}</option>
                      {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{l(c.name)}</option>)}
                    </select>
                  </Field>
                  <Field label={t("reg.zone")} htmlFor="r-zone">
                    <select id="r-zone" value={f.zone} onChange={(e) => set("zone", e.target.value)} className={inputClass}>
                      {zones.map((z) => <option key={z}>{z}</option>)}
                    </select>
                  </Field>
                </div>
                <fieldset>
                  <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("reg.events")}</legend>
                  <div className="flex flex-wrap gap-2">
                    {EVENT_TYPES.map((e) => {
                      const on = f.events.includes(e.slug);
                      return (
                        <button key={e.slug} type="button" aria-pressed={on} onClick={() => set("events", on ? f.events.filter((x) => x !== e.slug) : [...f.events, e.slug])} className={cn("min-h-11 px-4 rounded-full border text-sm cursor-pointer", on ? "bg-cian-tinte border-cian font-semibold" : "bg-superficie border-borde-card text-tinta-suave")}>
                          {l(e.name)}
                        </button>
                      );
                    })}
                  </div>
                  {errors.events && <p className="mt-1.5 text-xs font-semibold text-peligro">{errors.events}</p>}
                </fieldset>
                <fieldset>
                  <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("reg.price")}</legend>
                  <div className="flex flex-wrap gap-2">
                    {([1, 2, 3] as PriceTier[]).map((tier) => (
                      <button key={tier} type="button" aria-pressed={f.tier === tier} onClick={() => set("tier", tier)} className={cn("min-h-11 px-4 rounded-full border text-sm cursor-pointer", f.tier === tier ? "bg-cian-tinte border-cian font-semibold" : "bg-superficie border-borde-card text-tinta-suave")}>
                        {l(PRICE_LABEL[tier])}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <Field label={t("reg.description")} htmlFor="r-desc" error={errors.description} hint={t("reg.descriptionHint")}>
                  <textarea id="r-desc" rows={4} maxLength={600} value={f.description} onChange={(e) => set("description", e.target.value)} className={cn(inputClass, "resize-y")} />
                </Field>
              </>
            )}
            {step === 3 && (
              <>
                <div>
                  <p className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("reg.photos")}</p>
                  <p className="text-xs text-tinta-suave mb-3">{t("reg.photosHint")}</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {photos.map((u, i) => (
                      <div key={u} className="relative aspect-square rounded-[14px] overflow-hidden bg-crema-hundido">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} className="absolute top-1.5 right-1.5 size-8 grid place-items-center rounded-full bg-superficie/95 cursor-pointer" aria-label={t("panel.delete")}>
                          <Trash size={14} />
                        </button>
                      </div>
                    ))}
                    {photos.length < 10 && (
                      <button type="button" onClick={() => fileRef.current?.click()} className="aspect-square rounded-[14px] border-2 border-dashed border-borde-input text-tinta-suave flex flex-col items-center justify-center gap-1.5 text-xs font-semibold hover:bg-crema-hundido cursor-pointer">
                        <Upload size={20} />
                        {t("reg.addPhotos")}
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []).slice(0, 10 - photos.length);
                      setPhotos((ps) => [...ps, ...files.map((file) => URL.createObjectURL(file))]);
                      e.target.value = "";
                    }}
                  />
                </div>
                <Field label={t("reg.instagram")} htmlFor="r-ig">
                  <input id="r-ig" placeholder="@tunegocio" value={f.instagram} onChange={(e) => set("instagram", e.target.value)} className={inputClass} />
                </Field>
                <label className="flex items-start gap-3 text-[15px] cursor-pointer">
                  <input type="checkbox" checked={f.terms} onChange={(e) => set("terms", e.target.checked)} className="mt-0.5 size-[18px] accent-[#0B6E7F]" />
                  {t("reg.terms")}
                </label>
                {errors.terms && <p className="-mt-3 text-xs font-semibold text-peligro">{errors.terms}</p>}
              </>
            )}
            <div className="flex gap-3 justify-between pt-2">
              {step > 1 ? <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>{t("reg.back")}</Button> : <span />}
              <Button type="submit" variant={step === 3 ? "signal" : "primary"}>{step === 3 ? t("reg.submit") : t("reg.next")}</Button>
            </div>
          </form>
        </Card>
      </div>
    </AuthShell>
  );
}
