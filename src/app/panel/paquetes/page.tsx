"use client";
import { useState } from "react";
import { PRICE_LABEL, type PriceTier } from "@/lib/data/catalog";
import type { Package } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { updateOverride } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { Button, Card, Field, Toast, inputClass } from "@/components/ui";
import { Pencil, Plus, Trash } from "@/components/icons";
import { useDemoProvider } from "../use-demo-provider";

type Draft = { name: string; includes: string; tier: PriceTier };

export default function PanelPackages() {
  const { t, l, lang } = useT();
  const { p } = useDemoProvider();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>({ name: "", includes: "", tier: 2 });
  const [toast, setToast] = useState(false);

  const commit = (next: Package[]) => {
    updateOverride(p.id, { packages: next });
    setEditing(null);
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  };
  const startEdit = (i: number | "new") => {
    setEditing(i);
    setDraft(i === "new" ? { name: "", includes: "", tier: 2 } : { name: l(p.packages[i].name), includes: l(p.packages[i].includes), tier: p.packages[i].tier });
  };
  const saveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    // El texto capturado aplica al idioma activo; el otro idioma conserva su versión (o la copia si es nuevo).
    const make = (prev?: Package): Package => ({
      name: { ...(prev?.name ?? { es: draft.name, en: draft.name }), [lang]: draft.name },
      includes: { ...(prev?.includes ?? { es: draft.includes, en: draft.includes }), [lang]: draft.includes },
      tier: draft.tier,
    });
    if (editing === "new") commit([...p.packages, make()]);
    else if (typeof editing === "number") commit(p.packages.map((pk, i) => (i === editing ? make(pk) : pk)));
  };

  const form = (
    <Card className="p-5">
      <form onSubmit={saveDraft} className="flex flex-col gap-4">
        <Field label={t("panel.packageName")} htmlFor="pk-name">
          <input id="pk-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inputClass} autoFocus />
        </Field>
        <Field label={t("panel.packageIncludes")} htmlFor="pk-inc">
          <textarea id="pk-inc" rows={3} value={draft.includes} onChange={(e) => setDraft({ ...draft, includes: e.target.value })} className={cn(inputClass, "resize-y")} />
        </Field>
        <fieldset>
          <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("reg.price")}</legend>
          <div className="flex flex-wrap gap-2">
            {([1, 2, 3] as PriceTier[]).map((x) => (
              <button key={x} type="button" aria-pressed={draft.tier === x} onClick={() => setDraft({ ...draft, tier: x })} className={cn("min-h-10 px-3.5 rounded-full border text-sm cursor-pointer", draft.tier === x ? "bg-cian-tinte border-cian font-semibold" : "bg-superficie border-borde-card text-tinta-suave")}>
                {l(PRICE_LABEL[x])}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit">{t("panel.save")}</Button>
          <Button variant="ghost" onClick={() => setEditing(null)}>{t("profile.cancel")}</Button>
        </div>
      </form>
    </Card>
  );

  return (
    <>
      <PageHead
        title={t("panel.packages")}
        lead={t("profile.packagesNote")}
        action={editing === null && <Button variant="signal" onClick={() => startEdit("new")}><Plus size={18} /> {t("panel.addPackage")}</Button>}
      />
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
        {p.packages.map((pk, i) =>
          editing === i ? (
            <div key={i}>{form}</div>
          ) : (
            <Card key={i} className="p-5 rounded-[20px]">
              <h2 className="text-base font-semibold">{l(pk.name)}</h2>
              <p className="mt-1.5 text-sm text-tinta-suave">{l(pk.includes)}</p>
              <p className="mt-3 text-[15px] font-bold">{l(PRICE_LABEL[pk.tier])}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => startEdit(i)}><Pencil size={15} /> {t("panel.edit")}</Button>
                <Button variant="danger" size="sm" onClick={() => commit(p.packages.filter((_, j) => j !== i))}><Trash size={15} /> {t("panel.delete")}</Button>
              </div>
            </Card>
          )
        )}
        {editing === "new" && form}
      </div>
      {toast && <Toast>{t("panel.saved")}</Toast>}
    </>
  );
}
