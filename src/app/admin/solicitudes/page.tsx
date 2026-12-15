"use client";
import { useState } from "react";
import { EVENT_TYPES, PRICE_LABEL, getCategory } from "@/lib/data/catalog";
import { fillApproval } from "@/lib/approval";
import { cn, useFlash } from "@/lib/hooks";
import { formatDate, useT } from "@/lib/i18n";
import { decideRequest, useStore } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { Button, Card, Field, Toast, inputClass } from "@/components/ui";
import { Check, ChevronDown, X } from "@/components/icons";
import { useRequests } from "../use-requests";

type Request = ReturnType<typeof useRequests>["all"][number];

export default function AdminRequests() {
  const { t } = useT();
  const { all, pending } = useRequests();
  const [toast, flash] = useFlash();
  return (
    <>
      <PageHead title={t("admin.requests")} lead={pending ? undefined : t("admin.noRequests")} />
      <div className="flex flex-col gap-4 max-w-[900px]">
        {all.map((r) => <RequestCard key={r.id} r={r} flash={flash} />)}
      </div>
      {toast && <Toast>{toast}</Toast>}
    </>
  );
}

function RequestCard({ r, flash }: { r: Request; flash: (m: string) => void }) {
  const { t, l, lang } = useT();
  const approval = useStore((s) => s.approval);
  const reply = useStore((s) => s.requestReplies[r.id]);
  const [open, setOpen] = useState(false);
  const [deciding, setDeciding] = useState<"approved" | "rejected" | null>(null);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const compose = (kind: "approved" | "rejected", why = "") => fillApproval(approval[kind], { business: r.business, contact: r.contact.split(" ")[0], reason: why });
  const start = (kind: "approved" | "rejected") => {
    setDeciding(kind);
    setReason("");
    setError("");
    setMessage(kind === "approved" ? compose(kind) : "");
  };
  const copy = (text: string) => {
    const fail = () => flash(t("adm.copyFailed"));
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(() => flash(t("adm.messageCopied")), fail);
  };
  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deciding) return;
    if (deciding === "rejected" && !reason) return setError(t("adm.pickReason"));
    decideRequest(r.id, deciding, { reason: reason || undefined, message: message.trim() });
    setDeciding(null);
  };

  const facts: [string, string | undefined][] = [
    [t("adm.contact"), r.contact],
    [t("reg.email"), r.email],
    ["WhatsApp", r.whatsapp],
    [t("reg.category"), l(getCategory(r.category)!.name)],
    [t("favs.zone"), r.zone],
    [t("favs.events"), r.events?.map((e) => l(EVENT_TYPES.find((x) => x.slug === e)!.name)).join(", ")],
    [t("reg.price"), r.tier && l(PRICE_LABEL[r.tier])],
    ["Instagram", r.instagram],
  ];

  return (
    <Card className="p-5 rounded-[20px]">
      <div className="flex flex-wrap gap-5 items-center">
        {r.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.photo} alt="" className="size-20 rounded-[14px] object-cover shrink-0" />
        ) : (
          <span className="size-20 rounded-[14px] bg-crema-hundido grid place-items-center text-xs text-tinta-suave shrink-0">{t("adm.noPhoto")}</span>
        )}
        <div className="flex-1 min-w-[220px]">
          <p className="text-base font-semibold">{r.business}</p>
          <p className="mt-0.5 text-sm text-tinta-suave">{l(getCategory(r.category)!.short)} · {r.zone} · {t("admin.submitted", { d: formatDate(lang, r.submitted) })}</p>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 inline-flex items-center gap-1.5 min-h-10 text-sm font-semibold text-cian-profundo hover:text-tinta cursor-pointer">
            {open ? t("adm.hide") : t("adm.view")} <ChevronDown size={15} className={cn("transition-transform", open && "rotate-180")} />
          </button>
        </div>
        {r.status === "pending" ? (
          !deciding && (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => start("approved")}><Check size={16} /> {t("admin.approve")}</Button>
              <Button size="sm" variant="secondary" onClick={() => start("rejected")}><X size={16} /> {t("admin.reject")}</Button>
            </div>
          )
        ) : (
          <div className="flex items-center gap-3">
            <span className={cn("text-sm font-semibold", r.status === "approved" ? "text-cian-profundo" : "text-tinta-suave")}>{t(r.status === "approved" ? "admin.approved" : "admin.rejected")}</span>
            <Button size="sm" variant="ghost" onClick={() => decideRequest(r.id, "pending")}>{t("admin.undo")}</Button>
          </div>
        )}
      </div>

      {open && (
        <div className="mt-5 pt-5 border-t border-borde-card">
          <p className="text-[15px] leading-relaxed whitespace-pre-line" lang="es">{r.note}</p>
          <dl className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {facts.filter(([, v]) => v).map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] font-semibold text-tinta-suave">{k}</dt>
                <dd className="mt-0.5 break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {deciding && (
        <form onSubmit={confirm} noValidate className="mt-5 pt-5 border-t border-borde-card flex flex-col gap-5">
          <h2 className="text-base font-semibold">{t(deciding === "approved" ? "adm.approveTitle" : "adm.rejectTitle", { x: r.business })}</h2>
          {deciding === "rejected" && (
            <div className="max-w-[420px]">
              <Field label={t("adm.reason")} htmlFor={`rs-${r.id}`} error={error}>
                <select id={`rs-${r.id}`} value={reason} onChange={(e) => { setReason(e.target.value); setError(""); setMessage(e.target.value ? compose("rejected", e.target.value) : ""); }} className={inputClass}>
                  <option value="">{t("adm.pickReason")}</option>
                  {approval.reasons.map((x) => <option key={x}>{x}</option>)}
                </select>
              </Field>
            </div>
          )}
          {(deciding === "approved" || reason) && (
            <Field label={t("adm.message")} htmlFor={`ms-${r.id}`} hint={t("adm.messageHint")}>
              <textarea id={`ms-${r.id}`} rows={4} lang="es" value={message} onChange={(e) => setMessage(e.target.value)} className={cn(inputClass, "resize-y leading-relaxed")} />
            </Field>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{t(deciding === "approved" ? "admin.approve" : "admin.reject")}</Button>
            <Button variant="ghost" onClick={() => setDeciding(null)}>{t("profile.cancel")}</Button>
          </div>
        </form>
      )}

      {reply && r.status !== "pending" && (
        <div className="mt-5 pt-5 border-t border-borde-card flex flex-wrap items-start justify-between gap-4">
          <p className="flex-1 min-w-[240px] text-[15px] leading-relaxed text-tinta-suave" lang="es">{reply.message}</p>
          <Button size="sm" variant="secondary" onClick={() => copy(reply.message)}>{t("adm.copyMessage")}</Button>
        </div>
      )}
    </Card>
  );
}
