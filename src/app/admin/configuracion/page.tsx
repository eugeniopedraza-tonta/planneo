"use client";
import { useState } from "react";
import { DEFAULT_APPROVAL } from "@/lib/approval";
import { cn, useFlash } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { patchState, useStore } from "@/lib/store";
import { SaveBar } from "@/components/dashboard";
import { EditableList, SettingsCard } from "@/components/settings";
import { Button, Field, Toast, inputClass } from "@/components/ui";

export default function ApprovalSettings() {
  const { t } = useT();
  const saved = useStore((s) => s.approval);
  const [d, setD] = useState({ approved: saved.approved, rejected: saved.rejected });
  const [toast, flash] = useFlash();
  const dirty = d.approved !== saved.approved || d.rejected !== saved.rejected;
  const isDefault = d.approved === DEFAULT_APPROVAL.approved && d.rejected === DEFAULT_APPROVAL.rejected;
  const errors = { approved: d.approved.trim() ? "" : t("reg.required"), rejected: d.rejected.trim() ? "" : t("reg.required") };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (errors.approved || errors.rejected) return;
    patchState({ approval: { ...saved, approved: d.approved.trim(), rejected: d.rejected.trim() } });
    setD({ approved: d.approved.trim(), rejected: d.rejected.trim() });
    flash(t("cfg.saved"));
  };

  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <form onSubmit={save} noValidate className="flex flex-col gap-5">
        <SettingsCard title={t("adm.templates")} lead={t("adm.templatesLead")}>
          <div className="mt-5 flex flex-col gap-5">
            <Field label={t("adm.tplApproved")} htmlFor="ap-ok" error={errors.approved} hint={t("adm.tplVars", { vars: "{contacto}, {negocio}" })}>
              <textarea id="ap-ok" rows={4} lang="es" value={d.approved} onChange={(e) => setD({ ...d, approved: e.target.value })} className={cn(inputClass, "resize-y leading-relaxed")} />
            </Field>
            <Field label={t("adm.tplRejected")} htmlFor="ap-no" error={errors.rejected} hint={t("adm.tplVars", { vars: "{contacto}, {negocio}, {motivo}" })}>
              <textarea id="ap-no" rows={4} lang="es" value={d.rejected} onChange={(e) => setD({ ...d, rejected: e.target.value })} className={cn(inputClass, "resize-y leading-relaxed")} />
            </Field>
            {!isDefault && <Button variant="ghost" className="self-start -ml-3" onClick={() => setD({ approved: DEFAULT_APPROVAL.approved, rejected: DEFAULT_APPROVAL.rejected })}>{t("adm.useDefaults")}</Button>}
          </div>
        </SettingsCard>
        <SaveBar dirty={dirty} onDiscard={() => setD({ approved: saved.approved, rejected: saved.rejected })} />
      </form>
      <SettingsCard title={t("adm.reasons")} lead={t("adm.reasonsLead")}>
        <EditableList
          id="ap-reason"
          items={saved.reasons}
          addLabel={t("adm.newReason")}
          locked={() => (saved.reasons.length === 1 ? t("adm.lastReason") : undefined)}
          onAdd={(v) => { if (!saved.reasons.includes(v)) patchState({ approval: { ...saved, reasons: [...saved.reasons, v] } }); }}
          onRemove={(v) => patchState({ approval: { ...saved, reasons: saved.reasons.filter((x) => x !== v) } })}
        />
      </SettingsCard>
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}
