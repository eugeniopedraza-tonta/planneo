"use client";
import { useState } from "react";
import { ZONES } from "@/lib/data/catalog";
import { FEATURED_IDS, PROVIDERS } from "@/lib/data/providers";
import { useFlash, useZones } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { patchState, useStore } from "@/lib/store";
import { DateField } from "@/components/date-field";
import { EditableList, SettingsCard } from "@/components/settings";
import { Button, Field, Toast, inputClass } from "@/components/ui";
import { Plus } from "@/components/icons";

export default function SiteSettings() {
  const { t } = useT();
  const [toast, flash] = useFlash();
  const done = () => flash(t("cfg.saved"));
  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <Featured onDone={done} />
      <Goal onDone={done} />
      <Zones />
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}

function Featured({ onDone }: { onDone: () => void }) {
  const { t } = useT();
  const saved = useStore((s) => s.featured) ?? FEATURED_IDS;
  const overrides = useStore((s) => s.overrides);
  const [ids, setIds] = useState(saved);
  const repeated = new Set(ids).size !== ids.length;
  return (
    <SettingsCard title={t("adm.featured")} lead={t("adm.featuredLead")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (repeated) return;
          patchState({ featured: ids });
          onDone();
        }}
        className="mt-5"
      >
        <div className="grid sm:grid-cols-2 gap-5">
          {ids.map((id, i) => (
            <Field key={i} label={t("adm.slot", { n: i + 1 })} htmlFor={`ft-${i}`}>
              <select id={`ft-${i}`} value={id} onChange={(e) => setIds(ids.map((x, j) => (j === i ? e.target.value : x)))} className={inputClass}>
                {PROVIDERS.filter((p) => p.verified).map((p) => <option key={p.id} value={p.id}>{overrides[p.id]?.name ?? p.name}</option>)}
              </select>
            </Field>
          ))}
        </div>
        {repeated && <p role="alert" className="mt-3 text-xs font-semibold text-peligro">{t("adm.slotRepeated")}</p>}
        <Button type="submit" className="mt-5" disabled={repeated || ids.join() === saved.join()}>{t("panel.save")}</Button>
      </form>
    </SettingsCard>
  );
}

function Goal({ onDone }: { onDone: () => void }) {
  const { t } = useT();
  const saved = useStore((s) => s.goal);
  const [count, setCount] = useState(String(saved.count));
  const [date, setDate] = useState(saved.date);
  const [errors, setErrors] = useState<{ count?: string; date?: string }>({});
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(count);
    const errs = { count: n > 0 ? undefined : t("adm.goalError"), date: date ? undefined : t("adm.dateError") };
    setErrors(errs);
    if (errs.count || errs.date) return;
    patchState({ goal: { count: n, date } });
    onDone();
  };
  return (
    <SettingsCard title={t("adm.goalTitle")}>
      <form onSubmit={save} noValidate className="mt-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={t("adm.goalCount")} htmlFor="gl-n" error={errors.count}>
            <input id="gl-n" inputMode="numeric" value={count} onChange={(e) => { setCount(e.target.value.replace(/\D/g, "").slice(0, 5)); setErrors({}); }} className={inputClass} />
          </Field>
          <Field label={t("adm.goalDate")} htmlFor="gl-d" error={errors.date}>
            <DateField id="gl-d" value={date} onChange={(v) => { setDate(v); setErrors({}); }} invalid={!!errors.date} />
          </Field>
        </div>
        <Button type="submit" className="mt-5" disabled={Number(count) === saved.count && date === saved.date}>{t("panel.save")}</Button>
      </form>
    </SettingsCard>
  );
}

function Zones() {
  const { t } = useT();
  const zones = useZones() as string[];
  const saved = useStore((s) => s.zones);
  const overrides = useStore((s) => s.overrides);
  // También cuenta las zonas adicionales donde dan servicio.
  const used = (z: string) => PROVIDERS.filter((p) => (overrides[p.id]?.zone ?? p.zone) === z || (overrides[p.id]?.zones ?? p.zones)?.includes(z as never)).length;
  const isBase = (z: string) => (ZONES as readonly string[]).includes(z);
  const same = (a: string, b: string) => a.localeCompare(b, "es", { sensitivity: "base" }) === 0;
  return (
    <SettingsCard title={t("adm.zones")} lead={t("adm.zonesLead")}>
      <EditableList
        id="zn-new"
        items={zones}
        addLabel={t("adm.newZone")}
        locked={(z) => {
          const n = used(z);
          return n ? (n === 1 ? t("cat.countOne") : t("cat.count", { n })) : undefined;
        }}
        onAdd={(v) => {
          if (zones.some((z) => same(z, v))) return t("adm.zoneExists");
          const back = saved.hidden.find((z) => same(z, v));
          patchState({ zones: back ? { ...saved, hidden: saved.hidden.filter((z) => z !== back) } : { ...saved, added: [...saved.added, v] } });
        }}
        onRemove={(v) => patchState({ zones: isBase(v) ? { ...saved, hidden: [...saved.hidden, v] } : { ...saved, added: saved.added.filter((z) => z !== v) } })}
      />
      {saved.hidden.length > 0 && (
        <div className="mt-6">
          <p className="text-[13px] font-semibold text-tinta-suave">{t("adm.zoneHidden")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {saved.hidden.map((z) => (
              <Button key={z} size="sm" variant="secondary" aria-label={t("adm.restore", { x: z })} onClick={() => patchState({ zones: { ...saved, hidden: saved.hidden.filter((x) => x !== z) } })}><Plus size={15} /> {z}</Button>
            ))}
          </div>
        </div>
      )}
    </SettingsCard>
  );
}
