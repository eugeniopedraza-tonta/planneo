"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { login, type Role } from "@/lib/store";
import { Button, Card, Field, inputClass } from "@/components/ui";
import { AuthShell } from "@/components/auth-shell";

export default function LoginPage() {
  const { t } = useT();
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [role, setRole] = useState<Role>("provider");
  const [error, setError] = useState("");
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const go = (r: Role, mail: string, providerId?: string) => {
    login(mail, r, providerId);
    router.push(r === "admin" ? "/admin" : "/panel");
  };

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(t("reg.invalidEmail"));
    setError("");
    setStep("code");
    setTimeout(() => inputs.current[0]?.focus(), 50);
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.join("").length !== 6) return setError(t("login.badCode"));
    go(role, email);
  };

  const setDigit = (i: number, v: string) => {
    const digits = v.replace(/\D/g, "");
    if (digits.length > 1) {
      const next = [...code];
      digits.slice(0, 6 - i).split("").forEach((d, j) => (next[i + j] = d));
      setCode(next);
      inputs.current[Math.min(i + digits.length, 5)]?.focus();
      return;
    }
    const next = [...code];
    next[i] = digits;
    setCode(next);
    if (digits && i < 5) inputs.current[i + 1]?.focus();
  };

  return (
    <AuthShell photo="/photos/boda-noche-baile.jpg" title={t("auth.loginPanel")} points={[t("prov.b2.t"), t("auth.pointEdit"), t("prov.b3.t")]}>
      <div>
        <Card className="p-7 sm:p-9">
          {step === "email" ? (
            <form onSubmit={sendCode} noValidate className="flex flex-col gap-5">
              <div>
                <h1 className="text-2xl font-bold tracking-[-0.02em]">{t("login.title")}</h1>
                <p className="mt-2 text-[15px] text-tinta-suave leading-relaxed">{t("login.lead")}</p>
              </div>
              <Field label={t("login.email")} htmlFor="lg-email" error={error}>
                <input id="lg-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="tu@negocio.mx" />
              </Field>
              <Button type="submit" size="lg">{t("login.sendCode")}</Button>
            </form>
          ) : (
            <form onSubmit={verify} noValidate className="flex flex-col gap-5">
              <div>
                <h1 className="text-2xl font-bold tracking-[-0.02em]">{t("login.codeTitle")}</h1>
                <p className="mt-2 text-[15px] text-tinta-suave leading-relaxed">{t("login.codeLead", { email })}</p>
                <p className="mt-2 text-[13px] font-semibold text-cian-profundo">{t("login.demoHint")}</p>
              </div>
              <fieldset>
                <legend className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("login.code")}</legend>
                <div className="flex gap-2">
                  {code.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      value={d}
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      maxLength={6}
                      aria-label={`${t("login.code")} ${i + 1}`}
                      onChange={(e) => setDigit(i, e.target.value)}
                      onKeyDown={(e) => e.key === "Backspace" && !code[i] && i > 0 && inputs.current[i - 1]?.focus()}
                      className={cn(inputClass, "text-center text-xl font-semibold px-0 h-14")}
                    />
                  ))}
                </div>
                {error && <p className="mt-1.5 text-xs font-semibold text-peligro">{error}</p>}
              </fieldset>
              <fieldset>
                <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("login.role")}</legend>
                <div className="flex flex-col gap-2">
                  {(["provider", "admin"] as Role[]).map((r) => (
                    <label key={r} className={cn("flex items-center gap-3 min-h-12 px-4 rounded-[14px] border cursor-pointer text-[15px]", role === r ? "border-cian bg-cian-tinte font-semibold" : "border-borde-card bg-superficie")}>
                      <input type="radio" name="role" checked={role === r} onChange={() => setRole(r)} className="accent-[#0B6E7F]" />
                      {r === "provider" ? t("login.roleProvider") : t("login.roleAdmin")}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Button type="submit" size="lg">{t("login.verify")}</Button>
              <button type="button" onClick={() => { setStep("email"); setCode(["", "", "", "", "", ""]); setError(""); }} className="text-sm font-medium text-tinta-suave hover:text-tinta min-h-11 cursor-pointer">
                {t("login.resend")}
              </button>
            </form>
          )}
        </Card>
        <div className="mt-6 text-center lg:text-left">
          <p className="text-[13px] font-semibold text-tinta-suave">{t("login.quick")}</p>
          <div className="mt-3 flex flex-wrap gap-2 justify-center lg:justify-start">
            <Button variant="secondary" size="sm" onClick={() => go("provider", "hola@salonlosencinos.mx")}>{t("login.roleProvider")}</Button>
            <Button variant="secondary" size="sm" onClick={() => go("provider", "booking@djnachobeats.mx", "p08")}>{t("login.roleMusician")}</Button>
            <Button variant="secondary" size="sm" onClick={() => go("admin", "gus@planneo.com.mx")}>{t("login.roleAdmin")}</Button>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
