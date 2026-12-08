"use client";
import { useEffect, useState } from "react";
import { PRICE_LABEL, ZONES, type PriceTier } from "@/lib/data/catalog";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { updateOverride } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { ProviderCard } from "@/components/catalog";
import { Button, Card, Field, Toast, inputClass } from "@/components/ui";
import { useDemoProvider } from "../use-demo-provider";

export default function PanelProfile() {
  const { t, l, lang } = useT();
  const { p } = useDemoProvider();
  const [name, setName] = useState(p.name);
  const [description, setDescription] = useState(p.description[lang]);
  const [whatsapp, setWhatsapp] = useState(p.whatsapp);
  const [instagram, setInstagram] = useState(p.instagram);
  const [zone, setZone] = useState<string>(p.zone);
  const [tier, setTier] = useState<PriceTier>(p.tier);
  const [saved, setSaved] = useState(false);

  // Si cambia el idioma, la descripción editable sigue al idioma activo.
  const [lastLang, setLastLang] = useState(lang);
  if (lastLang !== lang) {
    setLastLang(lang);
    setDescription(p.description[lang]);
  }
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(id);
  }, [saved]);

  // Proveedor con los cambios sin guardar, para la vista previa.
  const draft = { ...p, name: name || p.name, zone: zone as typeof p.zone, tier, description: { ...p.description, [lang]: description } };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateOverride(p.id, { name, description, whatsapp, instagram, zone, tier });
    setSaved(true);
  };

  return (
    <>
      <PageHead title={t("panel.profile")} />
      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
      <Card className="p-6 sm:p-8">
        <form onSubmit={save} className="flex flex-col gap-5">
          <Field label={t("panel.name")} htmlFor="pp-name">
            <input id="pp-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("panel.description")} htmlFor="pp-desc" hint={t("panel.chars", { n: description.length })}>
            <textarea id="pp-desc" rows={5} maxLength={600} value={description} onChange={(e) => setDescription(e.target.value)} className={cn(inputClass, "resize-y")} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label={t("reg.whatsapp")} htmlFor="pp-wa">
              <input id="pp-wa" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Instagram" htmlFor="pp-ig">
              <input id="pp-ig" value={instagram} onChange={(e) => setInstagram(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label={t("reg.zone")} htmlFor="pp-zone">
            <select id="pp-zone" value={zone} onChange={(e) => setZone(e.target.value)} className={inputClass}>
              {ZONES.map((z) => <option key={z}>{z}</option>)}
            </select>
          </Field>
          <fieldset>
            <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("reg.price")}</legend>
            <div className="flex flex-wrap gap-2">
              {([1, 2, 3] as PriceTier[]).map((x) => (
                <button key={x} type="button" aria-pressed={tier === x} onClick={() => setTier(x)} className={cn("min-h-11 px-4 rounded-full border text-sm cursor-pointer", tier === x ? "bg-cian-tinte border-cian font-semibold" : "bg-superficie border-borde-card text-tinta-suave")}>
                  {l(PRICE_LABEL[x])}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <Button type="submit">{t("panel.save")}</Button>
          </div>
        </form>
      </Card>
      {/* Vista previa en vivo: la tarjeta del catálogo y el arranque del perfil con lo que se está escribiendo. */}
      <aside className="xl:sticky xl:top-10">
        <p className="text-[13px] font-semibold text-tinta-suave">{t("panel.preview")}</p>
        <p className="mt-0.5 mb-3 text-[13px] text-tinta-suave">{t("panel.previewLead")}</p>
        <div className="select-none" inert>
          <ProviderCard p={draft} />
        </div>
        <div className="mt-4 bg-superficie border border-borde-card rounded-[20px] p-5">
          <p className="text-xs font-semibold text-tinta-suave">{t("panel.previewProfile")}</p>
          <p className="mt-2 text-lg font-bold tracking-[-0.01em]">{name || p.name}</p>
          <p className="mt-0.5 text-[13px] text-tinta-suave">{zone} · {l(PRICE_LABEL[tier])}</p>
          <p className="mt-2.5 text-sm leading-relaxed text-tinta-suave line-clamp-4">{description}</p>
        </div>
      </aside>
      </div>
      {saved && <Toast>{t("panel.saved")}</Toast>}
    </>
  );
}
