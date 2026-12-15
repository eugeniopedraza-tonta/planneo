"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { REVIEWS } from "@/lib/flags";
import { cn } from "@/lib/hooks";
import { ButtonLink, Container, NotePill, Stars } from "@/components/ui";
import { Chart, ChevronDown, Shield, WhatsAppGlyph } from "@/components/icons";

export default function ForProvidersPage() {
  const { t } = useT();
  const [faq, setFaq] = useState<number | null>(0);
  const benefits = [
    { icon: <Shield size={22} />, t: t("prov.b1.t"), d: t("prov.b1.d") },
    { icon: <WhatsAppGlyph size={22} />, t: t("prov.b2.t"), d: t("prov.b2.d") },
    { icon: <Chart size={22} />, t: t("prov.b3.t"), d: t("prov.b3.d") },
  ];
  const faqs = [
    { q: t("prov.q1"), a: t("prov.a1") },
    { q: t("prov.q2"), a: t("prov.a2") },
    { q: t("prov.q3"), a: t("prov.a3") },
  ];
  return (
    <>
      <section className="pt-14 pb-16">
        <Container className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div>
            <NotePill>{t("home.badge")}</NotePill>
            <h1 className="mt-5 text-[34px] sm:text-3xl lg:text-display font-bold tracking-[-0.03em]">{t("prov.title")}</h1>
            <p className="mt-5 text-base sm:text-lg text-tinta-suave leading-relaxed max-w-[560px]">{t("prov.lead")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/registrarme" variant="signal" size="lg">{t("prov.cta")}</ButtonLink>
              <ButtonLink href="/login" variant="secondary" size="lg">{t("nav.login")}</ButtonLink>
            </div>
          </div>
          {/* Vista previa del panel: así se ve tu perfil y tus métricas */}
          <div className="relative">
            <div className="rounded-[28px] overflow-hidden border border-borde-card bg-superficie shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/salon-elegante.jpg" alt="" className="w-full aspect-[4/3] object-cover" />
              <div className="p-5">
                <p className="text-lg font-semibold">Salón Los Encinos</p>
                <p className="text-sm text-tinta-suave">San Pedro · $$ · Intermedio</p>
                {REVIEWS && <div className="mt-2"><Stars value={4.7} size={14} showValue count={6} /></div>}
              </div>
            </div>
            <div className="absolute top-6 -right-3 sm:-right-8 bg-superficie border border-borde-card rounded-[20px] p-4 shadow-card w-[220px]">
              <p className="text-xs font-semibold text-tinta-suave">{t("panel.clicks")}</p>
              <p className="mt-1 text-2xl font-bold">12 <span className="text-sm font-semibold text-cian-profundo">+9%</span></p>
              <div className="mt-2 flex items-end gap-1 h-10">
                {[3, 4, 6, 5, 8, 7, 11, 12].map((v, i) => <span key={i} className="flex-1 rounded-t-[3px] bg-cian" style={{ height: `${(v / 12) * 100}%` }} />)}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid md:grid-cols-3 gap-5">
          {benefits.map((b) => (
            <div key={b.t} className="bg-superficie border border-borde-card rounded-[24px] p-7">
              <span className="inline-grid place-items-center size-11 rounded-full bg-cian-tinte text-cian-profundo">{b.icon}</span>
              <h2 className="mt-4 text-lg font-semibold">{b.t}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-tinta-suave">{b.d}</p>
            </div>
          ))}
        </Container>
      </section>

      <section className="bg-crema-hundido border-y border-borde-card py-16">
        <Container>
          <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em]">{t("prov.stepsTitle")}</h2>
          <ol className="mt-8 grid md:grid-cols-3 gap-5">
            {[t("prov.s1"), t("prov.s2"), t("prov.s3")].map((s, i) => (
              <li key={i} className="flex gap-4 items-start bg-superficie border border-borde-card rounded-[20px] p-5">
                <span className="shrink-0 inline-grid place-items-center size-[34px] rounded-full bg-cian text-tinta text-[15px] font-bold">{i + 1}</span>
                <p className="text-base text-tinta pt-1">{s}</p>
              </li>
            ))}
          </ol>
          <ButtonLink href="/registrarme" className="mt-8">{t("prov.cta")}</ButtonLink>
        </Container>
      </section>

      <section className="py-16">
        <Container className="max-w-[820px]">
          <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em] mb-4">{t("prov.faqTitle")}</h2>
          {faqs.map((f, i) => (
            <div key={i} className="border-t border-borde-card">
              <button type="button" onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-medium cursor-pointer">
                {f.q}
                <ChevronDown size={18} className={cn("shrink-0 text-tinta-suave transition-transform", faq === i && "rotate-180")} />
              </button>
              {faq === i && <p className="pb-5 text-[15px] leading-relaxed text-tinta-suave">{f.a}</p>}
            </div>
          ))}
        </Container>
      </section>
    </>
  );
}
