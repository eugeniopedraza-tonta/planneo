"use client";
import { useState } from "react";
import { demoAccounts } from "@/lib/demo";
import { useFlash } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { patchState, useStore, type TeamRole } from "@/lib/store";
import { SettingsCard } from "@/components/settings";
import { Button, Field, Toast, inputClass } from "@/components/ui";

const ROLES: TeamRole[] = ["owner", "moderator", "viewer"];

export default function TeamSettings() {
  const { t } = useT();
  const team = useStore((s) => s.team);
  const accounts = useStore((s) => s.accounts);
  const registered = useStore((s) => s.registered);
  const me = useStore((s) => s.session?.email);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("moderator");
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState("");
  const [toast, flash] = useFlash();
  const owners = team.filter((m) => m.role === "owner").length;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(v)) return setError(t("reg.invalidEmail"));
    if (demoAccounts({ accounts, registered, team }).some((a) => a.email.toLowerCase() === v)) return setError(t("adm.memberExists"));
    patchState({ team: [...team, { email: v, role }] });
    setEmail("");
    flash(t("adm.invited", { email: v }));
  };

  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <SettingsCard title={t("adm.team")} lead={t("adm.teamLead")}>
        <ul className="mt-5">
          {team.map((m) => {
            const lastOwner = m.role === "owner" && owners === 1;
            return (
              <li key={m.email} className="py-4 border-t border-borde-card">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <p className="flex-1 min-w-[200px] text-[15px] font-medium break-all">{m.email}{m.email === me && <span className="font-normal text-tinta-suave"> · {t("adm.you")}</span>}</p>
                  <select value={m.role} disabled={lastOwner} aria-label={`${t("adm.role")} · ${m.email}`} onChange={(e) => patchState({ team: team.map((x) => (x.email === m.email ? { ...x, role: e.target.value as TeamRole } : x)) })} className="bg-superficie border border-borde-input rounded-[8px] px-2 min-h-11 text-[15px] cursor-pointer disabled:cursor-default disabled:opacity-60">
                    {ROLES.map((r) => <option key={r} value={r}>{t(`adm.role.${r}`)}</option>)}
                  </select>
                  {!lastOwner && m.email !== me && <Button size="sm" variant="ghost" onClick={() => setRemoving(m.email)}>{t("adm.removeAccess")}</Button>}
                </div>
                <p className="mt-1 text-[13px] text-tinta-suave">{lastOwner ? t("adm.lastOwner") : t(`adm.roleText.${m.role}`)}</p>
                {removing === m.email && (
                  <div role="alert" className="mt-3 flex flex-wrap items-center gap-3">
                    <p className="text-[15px] font-medium break-all">{t("adm.confirmRemove", { email: m.email })}</p>
                    <Button size="sm" variant="danger" onClick={() => { patchState({ team: team.filter((x) => x.email !== m.email) }); setRemoving(""); }}>{t("adm.removeAccess")}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setRemoving("")}>{t("profile.cancel")}</Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="pt-4 border-t border-borde-card text-[13px] leading-relaxed text-tinta-suave">{t("adm.rolesNote")}</p>
      </SettingsCard>
      <SettingsCard title={t("adm.invite")}>
        <form onSubmit={add} noValidate className="mt-5 flex flex-col gap-5">
          <div className="grid sm:grid-cols-[1.6fr_1fr] gap-5">
            <Field label={t("reg.email")} htmlFor="tm-email" error={error}>
              <input id="tm-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} className={inputClass} />
            </Field>
            <Field label={t("adm.role")} htmlFor="tm-role">
              <select id="tm-role" value={role} onChange={(e) => setRole(e.target.value as TeamRole)} className={inputClass}>
                {ROLES.map((r) => <option key={r} value={r}>{t(`adm.role.${r}`)}</option>)}
              </select>
            </Field>
          </div>
          <div><Button type="submit">{t("adm.invite")}</Button></div>
        </form>
      </SettingsCard>
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}
