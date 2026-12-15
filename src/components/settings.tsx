"use client";
import { useState, type ReactNode } from "react";
import { useT } from "@/lib/i18n";
import { Button, Card, Field, inputClass } from "./ui";
import { cn } from "@/lib/hooks";
import { X } from "./icons";

export function SettingsCard({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <Card className="p-5 sm:p-7">
      <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
      {lead && <p className="mt-1 text-sm leading-relaxed text-tinta-suave">{lead}</p>}
      {children}
    </Card>
  );
}

/** Lista corta de textos: agregar y quitar. `locked` explica por qué un elemento no se puede quitar. */
export function EditableList({ id, items, addLabel, onAdd, onRemove, locked }: { id: string; items: string[]; addLabel: string; onAdd: (v: string) => string | void; onRemove: (v: string) => void; locked?: (v: string) => string | undefined }) {
  const { t } = useT();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    const err = onAdd(v);
    if (err) return setError(err);
    setValue("");
  };
  return (
    <>
      <ul className="mt-5 border-t border-borde-card">
        {items.map((x) => {
          const why = locked?.(x);
          return (
            <li key={x} className="flex items-center justify-between gap-3 min-h-12 border-b border-borde-card text-[15px]">
              <span>{x}</span>
              {why ? (
                <span className="text-[13px] text-tinta-suave">{why}</span>
              ) : (
                <button type="button" onClick={() => onRemove(x)} aria-label={t("adm.remove", { x })} className="size-11 -mr-2 grid place-items-center text-tinta-suave hover:text-tinta cursor-pointer"><X size={17} /></button>
              )}
            </li>
          );
        })}
      </ul>
      <form onSubmit={add} noValidate className="mt-5 flex items-end gap-2 max-w-[460px]">
        <div className="flex-1 min-w-0">
          <Field label={addLabel} htmlFor={id} error={error}>
            <input id={id} value={value} maxLength={80} onChange={(e) => { setValue(e.target.value); setError(""); }} className={inputClass} />
          </Field>
        </div>
        <Button type="submit" variant="secondary" disabled={!value.trim()} className={cn(error && "mb-6")}>{t("pf.add")}</Button>
      </form>
    </>
  );
}

/** Botón que pide confirmar en el mismo lugar antes de borrar. */
export function ConfirmButton({ label, ask, yes, onConfirm, disabled }: { label: string; ask: string; yes: string; onConfirm: () => void; disabled?: boolean }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  if (!open) return <Button variant="danger" disabled={disabled} onClick={() => setOpen(true)}>{label}</Button>;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <p className="text-[15px] font-medium">{ask}</p>
      <div className="flex gap-2">
        <Button variant="danger" onClick={() => { setOpen(false); onConfirm(); }}>{yes}</Button>
        <Button variant="ghost" autoFocus onClick={() => setOpen(false)}>{t("profile.cancel")}</Button>
      </div>
    </div>
  );
}
