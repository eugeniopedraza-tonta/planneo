"use client";
import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { EVENT_TYPES, PRICE_LABEL, getCategory } from "@/lib/data/catalog";
import { dayStatus, ratingOf } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { REVIEWS } from "@/lib/flags";
import { cn, useProviders } from "@/lib/hooks";
import { patchState, toggleFavorite, useStore } from "@/lib/store";
import { DateField } from "@/components/date-field";
import { AvailabilityTag, Breadcrumbs, ProviderCard } from "@/components/catalog";
import { Button, ButtonLink, Card, Container, Stars, Toast, VerifiedBadge, buttonClass } from "@/components/ui";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { Heart, WhatsAppGlyph, X } from "@/components/icons";

export default function FavoritesPage() {
  return (
    <Suspense>
      <Favorites />
    </Suspense>
  );
}

function Favorites() {
  const { t, l } = useT();
  const mine = useStore((s) => s.favorites);
  const myDate = useStore((s) => s.myEvent.date);
  // Enlace compartido: /favoritos?lista=p01,p08 muestra esa lista sin tocar la propia.
  const shared = [...new Set((useSearchParams().get("lista") ?? "").split(",").filter(Boolean))].slice(0, 30);
  const isShared = shared.length > 0;
  const favIds = isShared ? shared : mine;
  const all = useProviders();
  const favs = favIds.map((id) => all.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const [view, setView] = useState<"compare" | "list">("compare");
  const [datePick, setDate] = useState<string | null>(null);
  const date = datePick ?? myDate;
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  return (
    <section className="pt-9 pb-20">
      <Container>
        <Breadcrumbs items={[{ href: "/", label: t("nav.home") }, { label: t("nav.favorites") }]} />
        <h1 className="mt-3.5 text-[32px] sm:text-3xl font-bold tracking-[-0.025em]">{t(isShared ? "favs.sharedTitle" : "favs.title")}</h1>
        <p className="mt-3 text-base sm:text-[17px] text-tinta-suave max-w-[680px]">{t(isShared ? "favs.sharedLead" : "favs.lead")}</p>
        {isShared ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {favs.some((p) => !mine.includes(p.id)) && <Button onClick={() => patchState({ favorites: [...new Set([...mine, ...favs.map((p) => p.id)])] })}>{t("favs.saveShared")}</Button>}
            <ButtonLink href="/favoritos" variant="secondary">{t("favs.mine")}</ButtonLink>
          </div>
        ) : (
          <NextLink href="/preferencias" className="mt-2 inline-flex items-center min-h-11 text-[15px] font-semibold text-cian-profundo hover:text-tinta">{t("prefs.title")}</NextLink>
        )}

        {favs.length === 0 ? (
          <Card className="mt-8 p-10 text-center">
            <Heart size={32} className="mx-auto text-tinta-suave" />
            <p className="mt-4 text-base text-tinta-suave">{t("favs.empty")}</p>
            <ButtonLink href="/catalogo" variant="signal" className="mt-6">{t("home.seeAll")}</ButtonLink>
          </Card>
        ) : (
          <>
            <div className="mt-7 flex flex-wrap gap-4 items-end justify-between">
              <div role="tablist" className="inline-flex rounded-full border border-borde-card bg-superficie p-1">
                {(["compare", "list"] as const).map((v) => (
                  <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn("min-h-10 px-4 rounded-full text-sm font-semibold cursor-pointer", view === v ? "bg-tinta text-white" : "text-tinta-suave")}>
                    {v === "compare" ? t("favs.compare") : t("favs.list")}
                  </button>
                ))}
              </div>
              <div className="w-full sm:w-[240px]">
                <label htmlFor="fv-date" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("favs.dateCheck")}</label>
                <DateField id="fv-date" align="right" value={date} onChange={setDate} />
              </div>
            </div>

            {view === "list" ? (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {favs.map((p) => <ProviderCard key={p.id} p={p} date={date || undefined} />)}
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                <table style={{ minWidth: 150 + favs.length * 200, maxWidth: 150 + favs.length * 340 }} className="w-full border-separate border-spacing-0 bg-superficie border border-borde-card rounded-[24px] overflow-hidden text-left">
                  <thead>
                    <tr>
                      <th className="w-[150px] p-4 align-bottom text-[13px] font-semibold text-tinta-suave" />
                      {favs.map((p) => (
                        <th key={p.id} className="p-4 align-top min-w-[200px] border-l border-borde-card">
                          <div className="relative">
                            <NextLink href={`/${p.category}/${p.slug}`} className="block">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={p.photos[0]} alt="" className="w-full aspect-[4/3] object-cover rounded-[14px]" />
                              <span className="mt-3 block text-base font-semibold text-tinta">{p.name}</span>
                            </NextLink>
                            {!isShared && <button type="button" onClick={() => toggleFavorite(p.id)} className="absolute top-2 right-2 size-9 grid place-items-center rounded-full bg-superficie/95 cursor-pointer" aria-label={t("fav.remove")}>
                              <X size={16} />
                            </button>}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    <Row label={t("favs.category")}>{favs.map((p) => <Cell key={p.id}>{l(getCategory(p.category)!.short)}{p.verified && <div className="mt-2"><VerifiedBadge small /></div>}</Cell>)}</Row>
                    <Row label={t("favs.zone")}>{favs.map((p) => <Cell key={p.id}>{p.zone}</Cell>)}</Row>
                    <Row label={t("favs.price")}>{favs.map((p) => <Cell key={p.id}><strong className="font-semibold">{l(PRICE_LABEL[p.tier])}</strong></Cell>)}</Row>
                    {REVIEWS && <Row label={t("favs.rating")}>
                      {favs.map((p) => {
                        const r = ratingOf(p.reviews);
                        return <Cell key={p.id}>{r.count ? <Stars value={r.avg} size={14} showValue count={r.count} /> : t("card.noReviews")}</Cell>;
                      })}
                    </Row>}
                    {date && <Row label={t("profile.availability")}>{favs.map((p) => <Cell key={p.id}><AvailabilityTag status={dayStatus(p.id, date)} date={date} /></Cell>)}</Row>}
                    <Row label={t("favs.events")}>{favs.map((p) => <Cell key={p.id}>{p.eventTypes.map((e) => l(EVENT_TYPES.find((x) => x.slug === e)!.name)).join(", ")}</Cell>)}</Row>
                    <Row label={t("favs.packages")}>
                      {favs.map((p) => (
                        <Cell key={p.id}>
                          <ul className="flex flex-col gap-1.5">
                            {p.packages.map((pk, i) => <li key={i}>{l(pk.name)} · <span className="text-tinta-suave">{l(PRICE_LABEL[pk.tier]).split(" · ")[0]}</span></li>)}
                          </ul>
                        </Cell>
                      ))}
                    </Row>
                    <Row label={t("favs.contact")}>
                      {favs.map((p) => (
                        <Cell key={p.id}>
                          <WhatsAppButton p={p} date={date} onSample={() => setToast(t("profile.clickedNote", { name: p.name }))} className={buttonClass("whatsapp", "sm", "w-full")}>
                            <WhatsAppGlyph size={16} /> WhatsApp
                          </WhatsAppButton>
                        </Cell>
                      ))}
                    </Row>
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Container>
      {toast && <Toast onClose={() => setToast(null)}>{toast}</Toast>}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <th scope="row" className="p-4 border-t border-borde-card text-[13px] font-semibold text-tinta-suave align-top">{label}</th>
      {children}
    </tr>
  );
}
function Cell({ children }: { children: React.ReactNode }) {
  return <td className="p-4 border-t border-l border-borde-card align-top text-tinta">{children}</td>;
}
