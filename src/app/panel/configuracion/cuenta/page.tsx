"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_ACCESS, DEMO_CODE, demoAccounts } from "@/lib/demo";
import { useT } from "@/lib/i18n";
import { formatPhone, phoneDigits, useFlash } from "@/lib/hooks";
import { logout, setLang, updateAccount, useStore } from "@/lib/store";
import { CodeInput } from "@/components/code-input";
import { Button, Card, Chip, Field, Toast, inputClass } from "@/components/ui";
import { useDemoProvider } from "../../use-demo-provider";

export default function AccountSettings() {
  const { t, lang } = useT();
  const router = useRouter();
  const [toast, flash] = useFlash();
  return (
    <div className="max-w-[720px] flex flex-col gap-5">
      <AccessEmail onDone={flash} />
      <Owner onDone={flash} />
      <Card className="p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{t("cfg.language")}</h2>
          <p className="mt-1 text-sm text-tinta-suave">{t("cfg.languageText")}</p>
        </div>
        <div className="flex gap-2" role="group" aria-label={t("cfg.language")}>
          <Chip active={lang === "es"} onClick={() => setLang("es")}>Español</Chip>
          <Chip active={lang === "en"} onClick={() => setLang("en")}>English</Chip>
        </div>
      </Card>
      <Card className="p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">{t("cfg.session")}</h2>
        <Button variant="secondary" onClick={() => { logout(); router.push("/"); }}>{t("nav.logout")}</Button>
      </Card>
      {toast && <Toast>{toast}</Toast>}
    </div>
  );
}

/** Cambio de correo en dos pasos: correo nuevo → código que llega a ese correo. */
function AccessEmail({ onDone }: { onDone: (m: string) => void }) {
  const { t } = useT();
  const { p } = useDemoProvider();
  const current = useStore((s) => s.session?.email) ?? "";
  const accounts = useStore((s) => s.accounts);
  const registered = useStore((s) => s.registered);
  const team = useStore((s) => s.team);
  const [step, setStep] = useState<"view" | "email" | "code">("view");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const close = () => {
    setStep("view");
    setEmail("");
    setCode("");
    setError("");
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const next = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(next)) return setError(t("reg.invalidEmail"));
    if (next === current.toLowerCase()) return setError(t("cfg.sameEmail"));
    if (demoAccounts({ accounts, registered, team }).some((a) => a.email.toLowerCase() === next)) return setError(t("cfg.emailTaken"));
    if (!DEMO_ACCESS) return setError(t("login.closedText"));
    setError("");
    setStep("code");
  };
  const verify = (value: string) => {
    if (value.length !== 6) return setError(t("login.badCode"));
    if (value !== DEMO_CODE) return setError(t("login.wrongCode"));
    const next = email.trim().toLowerCase();
    updateAccount(p.id, { email: next });
    close();
    onDone(t("cfg.emailDone", { email: next }));
  };

  return (
    <Card className="p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{t("cfg.accessEmail")}</h2>
          <p className="mt-1 text-sm text-tinta-suave">{t("cfg.accessEmailText")}</p>
          <p className="mt-3 text-[15px] font-medium break-all">{current}</p>
        </div>
        {step === "view" && <Button variant="secondary" onClick={() => setStep("email")}>{t("login.change")}</Button>}
      </div>
      {step === "email" && (
        <form onSubmit={send} noValidate className="mt-5 pt-5 border-t border-borde-card flex flex-col gap-4 max-w-[420px]">
          <Field label={t("cfg.newEmail")} htmlFor="ac-email" error={error}>
            <input id="ac-email" type="email" autoComplete="email" autoFocus value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} className={inputClass} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{t("login.sendCode")}</Button>
            <Button variant="ghost" onClick={close}>{t("profile.cancel")}</Button>
          </div>
        </form>
      )}
      {step === "code" && (
        <form onSubmit={(e) => { e.preventDefault(); verify(code); }} noValidate className="mt-5 pt-5 border-t border-borde-card flex flex-col gap-4 max-w-[420px]">
          <p className="text-[15px] text-tinta-suave break-words">{t("login.codeLead", { email: email.trim() })}</p>
          {DEMO_ACCESS && <p className="text-[13px] text-tinta-suave">{t("login.demoCode", { code: DEMO_CODE })}</p>}
          <CodeInput label={t("login.code")} value={code} onChange={(v) => { setCode(v); setError(""); }} onComplete={verify} error={error} autoFocus />
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{t("panel.confirm")}</Button>
            <Button variant="ghost" onClick={close}>{t("profile.cancel")}</Button>
          </div>
        </form>
      )}
    </Card>
  );
}

function Owner({ onDone }: { onDone: (m: string) => void }) {
  const { t } = useT();
  const { p } = useDemoProvider();
  const account = useStore((s) => s.accounts[p.id]);
  const saved = { name: account?.contactName ?? "", phone: account?.contactPhone ?? "" };
  const [d, setD] = useState(saved);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const dirty = d.name !== saved.name || d.phone !== saved.phone;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!d.name.trim()) errs.name = t("reg.required");
    if (phoneDigits(d.phone).length !== 10) errs.phone = t("cfg.phoneError");
    setErrors(errs);
    if (errs.name || errs.phone) return;
    const n = { name: d.name.trim(), phone: formatPhone(d.phone) };
    updateAccount(p.id, { contactName: n.name, contactPhone: n.phone });
    setD(n);
    onDone(t("cfg.saved"));
  };

  return (
    <Card className="p-5 sm:p-7">
      <h2 className="text-lg font-semibold tracking-[-0.01em]">{t("cfg.owner")}</h2>
      <p className="mt-1 text-sm text-tinta-suave">{t("cfg.ownerText")}</p>
      <form onSubmit={save} noValidate className="mt-5 flex flex-col gap-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={t("cfg.ownerName")} htmlFor="ac-name" error={errors.name}>
            <input id="ac-name" autoComplete="name" value={d.name} onChange={(e) => { setD({ ...d, name: e.target.value }); setErrors({}); }} className={inputClass} />
          </Field>
          <Field label={t("cfg.ownerPhone")} htmlFor="ac-phone" error={errors.phone}>
            <input id="ac-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={d.phone} onChange={(e) => { setD({ ...d, phone: e.target.value }); setErrors({}); }} className={inputClass} />
          </Field>
        </div>
        <div><Button type="submit" disabled={!dirty}>{t("panel.save")}</Button></div>
      </form>
    </Card>
  );
}
