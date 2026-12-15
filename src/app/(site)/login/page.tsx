"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { DEMO_ACCESS, DEMO_CODE, DEMO_HINTS, demoAccounts } from "@/lib/demo";
import { login, useStore } from "@/lib/store";
import { Button, Card, Field, inputClass } from "@/components/ui";
import { AuthShell } from "@/components/auth-shell";
import { CodeInput } from "@/components/code-input";
import { ArrowRight } from "@/components/icons";

const RESEND_SECONDS = 30;

export default function LoginPage() {
  const { t } = useT();
  const router = useRouter();
  const accountEmails = useStore((s) => s.accounts);
  const registered = useStore((s) => s.registered);
  const team = useStore((s) => s.team);
  const accounts = DEMO_ACCESS ? demoAccounts({ accounts: accountEmails, registered: DEMO_HINTS ? registered : null, team }) : [];

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<"" | "email" | "account" | "short" | "wrong">("");
  const [closed, setClosed] = useState(false);
  const [wait, setWait] = useState(0);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const account = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("email");
    // Sin autenticación real no se puede mandar nada: se dice tal cual en vez de simular un envío.
    if (!DEMO_ACCESS || (!DEMO_HINTS && !account)) {
      setError("");
      return setClosed(true);
    }
    if (!account) return setError("account");
    setError("");
    setCode("");
    setResent(false);
    setWait(RESEND_SECONDS);
    setStep("code");
  };

  const verify = (value: string) => {
    if (value.length !== 6) return setError("short");
    if (value !== DEMO_CODE || !account) return setError("wrong");
    login(account.email, account.role, account.providerId);
    router.push(account.role === "admin" ? "/admin" : "/panel");
  };

  const backToEmail = () => {
    setStep("email");
    setCode("");
    setError("");
  };

  return (
    <AuthShell photo="/photos/boda-noche-baile.jpg" title={t("auth.loginPanel")} points={[t("prov.b2.t"), t("auth.pointEdit"), t("prov.b3.t")]}>
      <Card className="p-6 sm:p-9">
        {step === "email" ? (
          <form onSubmit={sendCode} noValidate className="flex flex-col gap-5">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.02em]">{t("login.title")}</h1>
              <p className="mt-2 text-[15px] text-tinta-suave leading-relaxed">{t("login.lead")}</p>
            </div>
            <Field label={t("login.email")} htmlFor="lg-email" error={error === "email" ? t("reg.invalidEmail") : error === "account" ? t("login.noAccount") : undefined}>
              <input
                id="lg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setClosed(false);
                }}
                className={inputClass}
                placeholder="tu@negocio.mx"
              />
            </Field>
            {error === "account" && <p className="-mt-3 text-[13px] text-tinta-suave">{t("login.noAccountHint")}</p>}
            {closed && (
              <div role="alert" className="rounded-[14px] bg-crema-hundido p-4">
                <p className="text-[15px] font-semibold">{t("login.closedTitle")}</p>
                <p className="mt-1 text-sm text-tinta-suave">{t("login.closedText")}</p>
              </div>
            )}
            <Button type="submit" size="lg">{t("login.sendCode")}</Button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verify(code);
            }}
            noValidate
            className="flex flex-col gap-5"
          >
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.02em]">{t("login.codeTitle")}</h1>
              <p className="mt-2 text-[15px] text-tinta-suave leading-relaxed break-words">
                {t("login.codeLead", { email: email.trim() })}{" "}
                <button type="button" onClick={backToEmail} className="font-semibold text-cian-profundo hover:text-tinta cursor-pointer">{t("login.change")}</button>
              </p>
            </div>
            <CodeInput
              label={t("login.code")}
              value={code}
              onChange={(v) => {
                setCode(v);
                setError("");
              }}
              onComplete={verify}
              error={error === "short" ? t("login.badCode") : error === "wrong" ? t("login.wrongCode") : undefined}
              autoFocus
            />
            <Button type="submit" size="lg">{t("login.verify")}</Button>
            <div className="text-sm text-tinta-suave text-center" aria-live="polite">
              {wait > 0 ? (
                <p className="min-h-11 flex items-center justify-center tabular-nums">{resent && `${t("login.resent")} `}{t("login.resendIn", { n: wait })}</p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCode("");
                    setError("");
                    setResent(true);
                    setWait(RESEND_SECONDS);
                  }}
                  className="min-h-11 px-3 font-semibold text-cian-profundo hover:text-tinta cursor-pointer"
                >
                  {t("login.resendCode")}
                </button>
              )}
              <p className="text-[13px]">{t("login.spam")}</p>
            </div>
          </form>
        )}
      </Card>

      <p className="mt-6 text-[15px] text-tinta-suave text-center lg:text-left">
        {t("login.newHere")}{" "}
        <NextLink href="/registrarme" className="inline-flex items-center gap-1 min-h-11 font-semibold text-cian-profundo hover:text-tinta">
          {t("login.register")} <ArrowRight size={14} />
        </NextLink>
      </p>

      {DEMO_HINTS && (
        <div className="mt-4 rounded-[18px] border border-dashed border-borde-input p-4">
          <p className="text-[13px] font-semibold">{t("login.demoTitle")}</p>
          <p className="mt-0.5 text-[13px] text-tinta-suave">{t("login.demoCode", { code: DEMO_CODE })}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {accounts.map((a) => (
              <Button
                key={a.email + a.label}
                variant="secondary"
                size="sm"
                onClick={() => {
                  backToEmail();
                  setEmail(a.email);
                }}
              >
                {a.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  );
}
