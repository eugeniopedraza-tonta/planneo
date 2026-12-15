"use client";
import NextLink from "next/link";
import { useState, type ReactNode } from "react";
import { EVENT_TYPES, PRICE_LABEL, getCategory, type EventTypeSlug, type L, type PriceTier, type Zone } from "@/lib/data/catalog";
import type { Faq, Provider } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { cn, useFlash, useZones } from "@/lib/hooks";
import { updateOverride, type Lang } from "@/lib/store";
import { PageHead, SaveBar } from "@/components/dashboard";
import { ProviderCard } from "@/components/catalog";
import { Button, Card, Chip, Field, Toast, inputClass } from "@/components/ui";
import { ArrowRight, Plus, Trash, X } from "@/components/icons";
import { useDemoProvider } from "../use-demo-provider";

const MAX_FAQS = 6;
const SECTIONS = ["business", "services", "area", "price", "social", "faqs"] as const;

type Draft = {
  name: string;
  description: L;
  since: string;
  sub: string;
  eventTypes: EventTypeSlug[];
  services: L[];
  zone: Zone;
  zones: Zone[];
  address: string;
  capacity: string;
  tier: PriceTier;
  instagram: string;
  facebook: string;
  tiktok: string;
  website: string;
  faqs: Faq[];
};

const inOrder = (xs: EventTypeSlug[]) => EVENT_TYPES.map((e) => e.slug).filter((s) => xs.includes(s));

function toDraft(p: Provider): Draft {
  return {
    name: p.name,
    description: p.description,
    since: String(p.since),
    sub: p.sub,
    eventTypes: inOrder(p.eventTypes),
    services: p.services,
    zone: p.zone,
    zones: p.zones ?? [],
    address: p.address ?? "",
    capacity: p.capacity ? String(p.capacity) : "",
    tier: p.tier,
    instagram: p.instagram,
    facebook: p.facebook ?? "",
    tiktok: p.tiktok ?? "",
    website: p.website ?? "",
    faqs: p.faqs ?? [],
  };
}

/** Acepta "@usuario", "usuario" o la dirección completa de la red. */
const handle = (v: string) => v.trim().replace(/^(https?:\/\/)?(www\.)?(instagram|facebook|tiktok)\.com\//i, "").replace(/[?#].*$/, "").replace(/^@|\/$/g, "").replace(/^@/, "");
const site = (v: string) => v.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
/** Si un idioma quedó vacío, usa el otro para no dejar huecos en el perfil. */
const fill = (v: L): L => ({ es: v.es.trim() || v.en.trim(), en: v.en.trim() || v.es.trim() });

function clean(d: Draft): Draft {
  return {
    ...d,
    name: d.name.trim(),
    description: fill(d.description),
    since: d.since.trim(),
    zones: d.zones.filter((z) => z !== d.zone),
    address: d.address.trim(),
    capacity: d.capacity.trim(),
    instagram: handle(d.instagram),
    facebook: handle(d.facebook),
    tiktok: handle(d.tiktok),
    website: site(d.website),
    faqs: d.faqs.map((f) => ({ q: fill(f.q), a: fill(f.a) })),
  };
}

export default function PanelProfile() {
  const { t, l, lang } = useT();
  const zones = useZones();
  const { p } = useDemoProvider();
  const saved = toDraft(p);
  const [d, setD] = useState<Draft>(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, flash] = useFlash();
  const [service, setService] = useState("");

  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const cat = getCategory(p.category)!;
  const isVenue = p.category === "lugares";
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: "" } : e));
  };
  const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

  const addService = () => {
    const v = service.trim();
    if (!v) return;
    if (!d.services.some((s) => s[lang].toLowerCase() === v.toLowerCase())) set("services", [...d.services, { es: v, en: v }]);
    setService("");
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const n = clean(d);
    const year = new Date().getFullYear();
    const errs: Record<string, string> = {};
    if (!n.name) errs.name = t("reg.required");
    if (!n.description.es) errs.description = t("reg.required");
    if (!/^\d{4}$/.test(n.since) || +n.since < 1950 || +n.since > year) errs.since = t("pf.sinceError", { y: year });
    if (!n.eventTypes.length) errs.eventTypes = t("reg.pickEvent");
    if (n.capacity && !/^[1-9]\d{0,5}$/.test(n.capacity)) errs.capacity = t("pf.capacityError");
    if (n.website && !/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(n.website)) errs.website = t("pf.websiteError");
    n.faqs.forEach((f, i) => {
      if (!f.q.es || !f.a.es) errs[`faq${i}`] = t("pf.faqError");
    });
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      // Lleva al primer campo con error, aunque esté en otra sección.
      const el = document.getElementById(`pf-${first}`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center" });
      return;
    }
    const { since, capacity, ...rest } = n;
    updateOverride(p.id, { ...rest, since: +since, capacity: capacity ? +capacity : null });
    setD(n);
    flash(t("panel.saved"));
  };

  const preview: Provider = { ...p, name: d.name || p.name, zone: d.zone, tier: d.tier, sub: d.sub };
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <>
      <PageHead title={t("panel.profile")} lead={t("pf.lead")} />

      <nav aria-label={t("pf.sections")} className="mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 flex sm:flex-wrap gap-2 overflow-x-auto [scrollbar-width:none]">
        {SECTIONS.map((s) => (
          <a key={s} href={`#${s}`} className="shrink-0 inline-flex items-center min-h-10 px-3.5 rounded-full border border-borde-card bg-superficie text-sm font-medium text-tinta hover:border-tinta-suave">{t(`pf.${s}`)}</a>
        ))}
      </nav>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        <form onSubmit={save} noValidate className="min-w-0 flex flex-col gap-5">
          <Section id="business" title={t("pf.business")}>
            <Field label={t("panel.name")} htmlFor="pf-name" error={errors.name}>
              <input id="pf-name" value={d.name} onChange={(e) => set("name", e.target.value)} className={inputClass} />
            </Field>
            <Field label={t("panel.description")} htmlFor="pf-description" error={errors.description} hint={t("panel.chars", { n: d.description[lang].length })}>
              <textarea id="pf-description" rows={5} maxLength={600} value={d.description[lang]} onChange={(e) => set("description", { ...d.description, [lang]: e.target.value })} className={cn(inputClass, "resize-y")} />
            </Field>
            <div className="sm:max-w-[240px]">
              <Field label={t("pf.since")} htmlFor="pf-since" error={errors.since}>
                <input id="pf-since" inputMode="numeric" maxLength={4} value={d.since} onChange={(e) => set("since", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </Section>

          <Section id="services" title={t("pf.services")}>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <p className="text-[13px] font-semibold text-tinta-suave mb-1.5">{t("pf.category")}</p>
                <p className="min-h-11 flex items-center rounded-[8px] bg-crema-hundido px-3 text-[15px]">{l(cat.name)}</p>
                <p className="mt-1.5 text-xs text-tinta-suave">{t("pf.categoryHint")}</p>
              </div>
              <Field label={t("pf.sub")} htmlFor="pf-sub">
                <select id="pf-sub" value={d.sub} onChange={(e) => set("sub", e.target.value)} className={inputClass}>
                  {cat.subs.map((s) => <option key={s.slug} value={s.slug}>{l(s.name)}</option>)}
                </select>
              </Field>
            </div>
            <Group id="pf-eventTypes" label={t("pf.events")} error={errors.eventTypes}>
              {EVENT_TYPES.map((e) => (
                <Chip key={e.slug} active={d.eventTypes.includes(e.slug)} onClick={() => set("eventTypes", inOrder(toggle(d.eventTypes, e.slug)))}>{l(e.name)}</Chip>
              ))}
            </Group>
            <div>
              <label htmlFor="pf-service" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("pf.serviceList")}</label>
              {d.services.length > 0 && (
                <ul className="mb-3 flex flex-wrap gap-2">
                  {d.services.map((s, i) => (
                    <li key={s.es + i} className="inline-flex items-center rounded-full border border-borde-card bg-superficie pl-3.5 text-sm font-medium">
                      {l(s)}
                      <button type="button" onClick={() => set("services", d.services.filter((_, j) => j !== i))} aria-label={t("pf.remove", { x: l(s) })} className="size-10 grid place-items-center rounded-full text-tinta-suave hover:text-tinta cursor-pointer"><X size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-2">
                <input
                  id="pf-service"
                  value={service}
                  maxLength={40}
                  placeholder={t("pf.servicePh")}
                  onChange={(e) => setService(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addService();
                    }
                  }}
                  className={cn(inputClass, "min-w-0")}
                />
                <Button variant="secondary" onClick={addService} disabled={!service.trim()}>{t("pf.add")}</Button>
              </div>
            </div>
          </Section>

          <Section id="area" title={t("pf.area")}>
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label={t(isVenue ? "pf.venueZone" : "pf.mainZone")} htmlFor="pf-zone">
                <select id="pf-zone" value={d.zone} onChange={(e) => set("zone", e.target.value as Zone)} className={inputClass}>
                  {zones.map((z) => <option key={z}>{z}</option>)}
                </select>
              </Field>
              <Field label={t("pf.capacity")} htmlFor="pf-capacity" error={errors.capacity}>
                <input id="pf-capacity" inputMode="numeric" value={d.capacity} onChange={(e) => set("capacity", e.target.value)} className={inputClass} />
              </Field>
            </div>
            {isVenue ? (
              <Field label={t("pf.address")} htmlFor="pf-address" hint={t("pf.addressHint")}>
                <input id="pf-address" autoComplete="street-address" value={d.address} onChange={(e) => set("address", e.target.value)} className={inputClass} />
              </Field>
            ) : (
              <Group label={t("pf.otherZones")}>
                {zones.filter((z) => z !== d.zone).map((z) => (
                  <Chip key={z} active={d.zones.includes(z)} onClick={() => set("zones", zones.filter((x) => toggle(d.zones, z).includes(x)))}>{z}</Chip>
                ))}
              </Group>
            )}
          </Section>

          <Section id="price" title={t("pf.price")} lead={t("pf.priceLead")}>
            <Group label={t("reg.price")}>
              {([1, 2, 3] as PriceTier[]).map((x) => (
                <Chip key={x} active={d.tier === x} onClick={() => set("tier", x)}>{l(PRICE_LABEL[x])}</Chip>
              ))}
            </Group>
          </Section>

          <Section id="social" title={t("pf.social")}>
            <div className="grid sm:grid-cols-2 gap-5">
              {([["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"]] as const).map(([k, label]) => (
                <Field key={k} label={label} htmlFor={`pf-${k}`}>
                  <input id={`pf-${k}`} autoCapitalize="none" spellCheck={false} placeholder="@tunegocio" value={d[k]} onChange={(e) => set(k, e.target.value)} className={inputClass} />
                </Field>
              ))}
              <Field label={t("pf.website")} htmlFor="pf-website" error={errors.website}>
                <input id="pf-website" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="tunegocio.mx" value={d.website} onChange={(e) => set("website", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </Section>

          <Section id="faqs" title={t("pf.faqs")} lead={t("pf.faqsLead")}>
            {d.faqs.map((f, i) => (
              <FaqEditor
                key={i}
                n={i}
                faq={f}
                lang={lang}
                error={errors[`faq${i}`]}
                onChange={(next) => {
                  set("faqs", d.faqs.map((x, j) => (j === i ? next : x)));
                  setErrors((e) => ({ ...e, [`faq${i}`]: "" }));
                }}
                onRemove={() => {
                  set("faqs", d.faqs.filter((_, j) => j !== i));
                  // Los errores van por posición: al quitar una pregunta dejan de corresponder.
                  setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith("faq"))));
                }}
              />
            ))}
            {d.faqs.length < MAX_FAQS && (
              <div>
                <Button variant="secondary" onClick={() => set("faqs", [...d.faqs, { q: { es: "", en: "" }, a: { es: "", en: "" } }])}><Plus size={16} /> {t("pf.faqAdd")}</Button>
              </div>
            )}
          </Section>

          <SaveBar
            dirty={dirty}
            error={hasErrors ? t("pf.fix") : undefined}
            onDiscard={() => {
              setD(saved);
              setErrors({});
            }}
          />
        </form>

        {/* Vista previa en vivo con lo que se está escribiendo. */}
        <aside className="min-w-0 max-w-[420px] xl:sticky xl:top-10">
          <p className="text-[13px] font-semibold text-tinta-suave">{t("panel.preview")}</p>
          <p className="mt-0.5 mb-3 text-[13px] text-tinta-suave">{t("panel.previewLead")}</p>
          <div className="select-none" inert>
            <ProviderCard p={preview} />
          </div>
          <NextLink href="/panel/configuracion" className="mt-4 flex items-center gap-3 rounded-[18px] bg-crema-hundido p-4 text-sm font-medium hover:text-cian-profundo">
            <span className="flex-1">{t("pf.contactHint")}</span> <ArrowRight size={16} />
          </NextLink>
        </aside>
      </div>
      {toast && <Toast>{toast}</Toast>}
    </>
  );
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <Card id={id} className="scroll-mt-6 p-5 sm:p-7">
      <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
      {lead && <p className="mt-1 text-sm text-tinta-suave">{lead}</p>}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </Card>
  );
}

function Group({ id, label, error, children }: { id?: string; label: string; error?: string; children: ReactNode }) {
  return (
    <fieldset id={id} tabIndex={id ? -1 : undefined} className="min-w-0">
      <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-peligro">{error}</p>}
    </fieldset>
  );
}

function FaqEditor({ n, faq, lang, error, onChange, onRemove }: { n: number; faq: Faq; lang: Lang; error?: string; onChange: (f: Faq) => void; onRemove: () => void }) {
  const { t } = useT();
  return (
    <div className="flex flex-col gap-3 border-b border-borde-card pb-5">
      <div className="flex items-end gap-2">
        <div className="flex-1 min-w-0">
          <Field label={t("pf.faqQ", { n: n + 1 })} htmlFor={`pf-faq${n}`}>
            <input id={`pf-faq${n}`} maxLength={120} placeholder={t("pf.faqQPh")} value={faq.q[lang]} onChange={(e) => onChange({ ...faq, q: { ...faq.q, [lang]: e.target.value } })} className={inputClass} />
          </Field>
        </div>
        <button type="button" onClick={onRemove} aria-label={t("pf.remove", { x: t("pf.faqQ", { n: n + 1 }) })} className="size-11 shrink-0 grid place-items-center rounded-[12px] text-tinta-suave hover:bg-crema-hundido hover:text-peligro cursor-pointer"><Trash size={18} /></button>
      </div>
      <Field label={t("pf.faqA")} htmlFor={`pf-faq${n}-a`} error={error}>
        <textarea id={`pf-faq${n}-a`} rows={3} maxLength={400} value={faq.a[lang]} onChange={(e) => onChange({ ...faq, a: { ...faq.a, [lang]: e.target.value } })} className={cn(inputClass, "resize-y")} />
      </Field>
    </div>
  );
}
