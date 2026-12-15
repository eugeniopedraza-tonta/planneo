"use client";
import NextLink from "next/link";
import { useEffect, useRef, useState } from "react";
import { EVENT_TYPES, PRICE_LABEL, getCategory } from "@/lib/data/catalog";
import { dayStatus, ratingOf, type Provider, type Review } from "@/lib/data/providers";
import { REVIEWS } from "@/lib/flags";
import { DAY_NAMES, formatDate, useT } from "@/lib/i18n";
import { todayISO } from "@/lib/date";
import { cn, useProvider, useProviders } from "@/lib/hooks";
import { addReview, useStore } from "@/lib/store";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { AudioSnippet } from "@/components/audio-snippet";
import { DateField } from "@/components/date-field";
import { AvailabilityTag, Breadcrumbs, FavoriteButton, MonthCalendar, ProviderCard } from "@/components/catalog";
import { Button, Card, Container, Field, Stars, Toast, VerifiedBadge, buttonClass, inputClass } from "@/components/ui";
import { Calendar, ChevronLeft, ChevronRight, Clock, Globe, Instagram, Link as LinkIcon, MapPin, Star, Users, WhatsAppGlyph, X } from "@/components/icons";

export function ProfileView({ base }: { base: Provider }) {
  const { t, l, lang } = useT();
  const p = useProvider(base.id, base);
  const all = useProviders();
  const cat = getCategory(p.category)!;
  const sub = cat.subs.find((s) => s.slug === p.sub);
  const r = ratingOf(p.reviews);
  const days = useStore((s) => s.overrides[p.id]?.days);
  const statusOf = (iso: string) => days?.[iso] ?? dayStatus(p.id, iso);
  const paused = useStore((s) => s.providerStatus[p.id] === "paused");
  const pausedUntil = useStore((s) => s.pauses[p.id]?.until);
  const [date, setDate] = useState<string>("");
  const [gallery, setGallery] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const similar = all.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  const onSample = () => setToast(t("profile.clickedNote", { name: p.name }));

  // En celular, la barra fija aparece cuando la tarjeta de contacto no está a la vista.
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardVisible, setCardVisible] = useState(false);
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCardVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const contactCard = (
    <Card className="p-6 shadow-card">
      <p className="text-sm text-tinta-suave">{t("profile.priceRange")}</p>
      <p className="mt-1 text-[26px] font-bold tracking-[-0.02em]">{l(PRICE_LABEL[p.tier])}</p>
      {REVIEWS && r.count > 0 && (
        <a href="#resenas" className="mt-2 inline-flex">
          <Stars value={r.avg} showValue count={r.count} />
        </a>
      )}
      <div className="h-px bg-borde-card my-5" />
      <div>
        <label htmlFor="pf-date" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("profile.checkDate")}</label>
        <DateField id="pf-date" value={date} onChange={setDate} />
        {date && <div className="mt-2"><AvailabilityTag status={statusOf(date)} date={date} /></div>}
      </div>
      {paused ? (
        <div className="mt-5 rounded-[14px] bg-crema-hundido p-4">
          <p className="text-[15px] font-semibold">{t("profile.pausedTitle")}</p>
          <p className="mt-1 text-sm text-tinta-suave">{t("profile.pausedText")}{pausedUntil && ` ${t("profile.pausedUntil", { d: formatDate(lang, pausedUntil) })}`}</p>
        </div>
      ) : (
        <>
          <WhatsAppButton p={p} date={date} onSample={onSample} className={buttonClass("whatsapp", "lg", "w-full mt-5 text-[17px]")}>
            <WhatsAppGlyph size={21} />
            {t("profile.whatsapp")}
          </WhatsAppButton>
          <p className="mt-3.5 text-[13px] leading-relaxed text-tinta-suave">{t("profile.whatsappNote")}</p>
        </>
      )}
      <div className="h-px bg-borde-card my-5" />
      <div className="flex flex-col gap-3 text-sm text-tinta-suave">
        <span className="flex gap-2.5 items-start"><MapPin size={18} className="shrink-0 text-tinta" /><span>{p.address ? `${p.address}, ` : ""}{p.zone}, Nuevo León{!!p.zones?.length && <span className="block text-[13px]">{t("pf.alsoServes", { z: p.zones.join(", ") })}</span>}</span></span>
        {p.hours && (
          <span className="flex gap-2.5 items-start"><Clock size={18} className="shrink-0 text-tinta" /><span>{p.hours.days.map((i) => DAY_NAMES[lang][i]).join(", ")} · {p.hours.from}–{p.hours.to}{p.responseTime && <span className="block text-[13px]">{t("profile.replies", { x: t(`cfg.response.${p.responseTime}`).toLowerCase() })}</span>}</span></span>
        )}
        <span className="flex gap-2.5 items-start"><Calendar size={18} className="shrink-0 text-tinta" />{t("profile.since", { y: p.since })}</span>
        {p.capacity && <span className="flex gap-2.5 items-start"><Users size={18} className="shrink-0 text-tinta" />{t("profile.capacity", { n: p.capacity })}</span>}
        {/* Las cuentas de ejemplo van sin enlace: podrían existir y ser de otro negocio. */}
        {p.instagram && <span className="flex gap-2.5 items-start"><Instagram size={18} className="shrink-0 text-tinta" />{p.instagram === base.instagram ? `@${p.instagram}` : <SocialLink href={`https://www.instagram.com/${p.instagram}`}>@{p.instagram}</SocialLink>}</span>}
        {([["Facebook", p.facebook && `https://www.facebook.com/${p.facebook}`], ["TikTok", p.tiktok && `https://www.tiktok.com/@${p.tiktok}`], [p.website, p.website && `https://${p.website}`]] as const).map(([label, href]) => href && (
          <span key={href} className="flex gap-2.5 items-start break-all"><Globe size={18} className="shrink-0 text-tinta" /><SocialLink href={href}>{label}</SocialLink></span>
        ))}
      </div>
      <div className="mt-5 flex gap-2">
        <FavoriteButton id={p.id} label className="flex-1" />
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href).catch(() => {});
            setToast(t("profile.copied"));
          }}
          className="size-11 shrink-0 grid place-items-center rounded-full border border-borde-input bg-superficie text-tinta hover:bg-crema-hundido cursor-pointer"
          aria-label={t("profile.share")}
        >
          <LinkIcon size={18} />
        </button>
      </div>
    </Card>
  );

  return (
    <>
      <section className="pt-7">
        <Container>
          <Breadcrumbs items={[{ href: "/", label: t("nav.home") }, { href: `/${cat.slug}`, label: l(cat.name) }, { label: p.name }]} />
          {/* Galería */}
          <div className="relative mt-4 grid grid-cols-2 md:grid-cols-4 grid-rows-[200px_120px] md:grid-rows-[190px_190px] gap-2.5 md:gap-3">
            {p.photos.slice(0, 5).map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setGallery(i)}
                className={cn("relative overflow-hidden bg-crema-hundido cursor-zoom-in group", i === 0 ? "col-span-2 row-span-1 md:row-span-2 rounded-[24px]" : "rounded-[18px]", i > 2 && "hidden md:block")}
                aria-label={`${p.name} · ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </button>
            ))}
            {p.photos.length > 1 && (
              <button type="button" onClick={() => setGallery(0)} className="absolute bottom-3 right-3 min-h-10 bg-superficie/95 text-tinta text-[13px] font-semibold px-3.5 rounded-full shadow-sm hover:bg-superficie cursor-pointer">{t("profile.photos", { n: p.photos.length })}</button>
            )}
          </div>
        </Container>
      </section>

      <section className="pt-9 pb-16">
        <Container className="flex flex-wrap gap-12 items-start">
          <div className="flex-[999_1_560px] min-w-0">
            <div className="flex flex-wrap gap-2">
              {p.verified && <VerifiedBadge />}
            </div>
            <h1 className="mt-3.5 text-[32px] sm:text-3xl font-bold tracking-[-0.025em]">{p.name}</h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-tinta-suave">
              {p.zone} · {sub ? l(sub.name) : l(cat.short)} · <strong className="text-tinta font-semibold">{l(PRICE_LABEL[p.tier])}</strong>
            </p>
            <p className="mt-6 text-base sm:text-[17px] leading-[1.7] text-tinta-suave max-w-[680px]">{l(p.description)}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {p.eventTypes.map((e) => {
                const et = EVENT_TYPES.find((x) => x.slug === e)!;
                return <span key={e} className="text-[13px] font-medium text-tinta bg-crema-hundido px-3 py-1.5 rounded-full">{l(et.name)}</span>;
              })}
            </div>

            {p.audio && p.audio.length > 0 && (
              <div className="mt-9">
                <h2 className="text-[22px] font-semibold tracking-[-0.01em]">{t("profile.listen")}</h2>
                <p className="mt-1.5 mb-4 text-[15px] text-tinta-suave">{t("profile.listenLead")}</p>
                <div className="flex flex-col gap-3 max-w-[620px]">
                  {p.audio.map((clip) => <AudioSnippet key={clip.id} clip={clip} />)}
                </div>
              </div>
            )}

            {/* En móvil, la tarjeta de contacto sube aquí */}
            <div ref={cardRef} className="lg:hidden mt-8">{contactCard}</div>

            <h2 className="mt-10 mb-3.5 text-[22px] font-semibold tracking-[-0.01em]">{t("profile.services")}</h2>
            <div className="flex flex-wrap gap-2">
              {p.services.map((s) => <span key={s.es} className="text-sm font-medium text-tinta bg-superficie border border-borde-card px-3.5 py-2 rounded-full">{l(s)}</span>)}
            </div>

            <h2 className="mt-10 mb-4 text-[22px] font-semibold tracking-[-0.01em]">{t("profile.packages")}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {p.packages.map((pk, i) => (
                <div key={i} className="bg-superficie border border-borde-card rounded-[20px] p-5">
                  <h3 className="text-base font-semibold">{l(pk.name)}</h3>
                  <p className="mt-1.5 text-sm leading-normal text-tinta-suave">{l(pk.includes)}</p>
                  <p className="mt-3.5 text-[15px] font-bold">{l(PRICE_LABEL[pk.tier])}</p>
                </div>
              ))}
            </div>
            <p className="mt-3.5 text-[13px] text-tinta-suave">{t("profile.packagesNote")}</p>

            <h2 className="mt-10 mb-4 text-[22px] font-semibold tracking-[-0.01em]">{t("profile.availability")}</h2>
            <Card className="p-5 max-w-[460px] rounded-[20px]">
              <MonthCalendar statusOf={statusOf} selected={date} onSelect={setDate} />
            </Card>

            {p.testimonials.length > 0 && (
              <>
                <h2 className="mt-10 mb-4 text-[22px] font-semibold tracking-[-0.01em]">{t("profile.testimonials")}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {p.testimonials.map((tm, i) => (
                    <figure key={i} className="bg-cian-tinte rounded-[20px] p-5">
                      <blockquote className="text-base leading-relaxed text-tinta" lang="es">“{tm.quote}”</blockquote>
                      <figcaption className="mt-3 text-sm text-tinta-suave">{tm.author} · {l(tm.event)}</figcaption>
                    </figure>
                  ))}
                </div>
                <p className="mt-3 text-[13px] text-tinta-suave">{t("profile.testimonialsNote")}</p>
              </>
            )}

            {!!p.faqs?.length && (
              <>
                <h2 className="mt-10 mb-2 text-[22px] font-semibold tracking-[-0.01em]">{t("pf.faqs")}</h2>
                <div className="flex flex-col">
                  {p.faqs.map((f, i) => (
                    <details key={i} className="border-b border-borde-card group">
                      <summary className="min-h-14 py-3 flex items-center justify-between gap-4 cursor-pointer list-none text-base font-semibold">{l(f.q)}<ChevronRight size={18} className="shrink-0 text-tinta-suave transition-transform group-open:rotate-90" /></summary>
                      <p className="pb-4 text-[15px] leading-relaxed text-tinta-suave whitespace-pre-line">{l(f.a)}</p>
                    </details>
                  ))}
                </div>
              </>
            )}

            {REVIEWS && <Reviews provider={p} writing={writing} setWriting={setWriting} onPosted={() => setToast(t("profile.reviewThanks"))} />}
          </div>

          <aside className="hidden lg:block flex-[1_1_320px] max-w-[360px] sticky top-[100px]">{contactCard}</aside>
        </Container>
      </section>

      {similar.length > 0 && (
        <section className="pb-20">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <h2 className="text-[24px] font-bold tracking-[-0.02em]">{t("profile.similar")}</h2>
              <NextLink href={`/${cat.slug}`} className={buttonClass("secondary", "md")}>{t("profile.moreInCategory")}</NextLink>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {similar.map((s) => <ProviderCard key={s.id} p={s} />)}
            </div>
          </Container>
        </section>
      )}

      {/* `sticky`, no `fixed`: al llegar al final descansa arriba del pie de página y no tapa nada. */}
      {!paused && (
        <div inert={cardVisible} className={cn("lg:hidden sticky bottom-0 z-40 border-t border-borde-card bg-crema/95 backdrop-blur px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-opacity", cardVisible ? "opacity-0" : "opacity-100")}>
          <WhatsAppButton p={p} date={date} onSample={onSample} className={buttonClass("whatsapp", "md", "w-full")}>
            <WhatsAppGlyph size={19} />
            {t("profile.whatsapp")}
          </WhatsAppButton>
        </div>
      )}

      {gallery !== null && <Gallery photos={p.photos} index={gallery} setIndex={setGallery} name={p.name} />}
      {toast && <Toast onClose={() => setToast(null)}>{toast}</Toast>}
    </>
  );
}

function SocialLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-cian-profundo hover:text-tinta underline underline-offset-2">{children}</a>;
}

function Reviews({ provider: p, writing, setWriting, onPosted }: { provider: Provider; writing: boolean; setWriting: (v: boolean) => void; onPosted: () => void }) {
  const { t, l, lang } = useT();
  const r = ratingOf(p.reviews);
  const [showAll, setShowAll] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [ev, setEv] = useState<string>(p.eventTypes[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: p.reviews.filter((x) => x.rating === n).length }));
  const list = showAll ? p.reviews : p.reviews.slice(0, 4);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = t("reg.required");
    if (!rating) errs.rating = t("reg.required");
    if (text.trim().length < 10) errs.text = t("reg.required");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const et = EVENT_TYPES.find((x) => x.slug === ev)!;
    const review: Review = { id: `${p.id}-u${Date.now()}`, author: name.trim(), rating, date: todayISO(), event: et.name, text: text.trim() };
    addReview(p.id, review);
    setName("");
    setRating(0);
    setText("");
    setWriting(false);
    onPosted();
  };

  return (
    <div id="resenas" className="scroll-mt-24">
      <div className="mt-12 mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-[22px] font-semibold tracking-[-0.01em]">{t("profile.reviews")}</h2>
        {!writing && <Button variant="secondary" onClick={() => setWriting(true)}>{t("profile.writeReview")}</Button>}
      </div>
      {r.count > 0 && (
        <div className="flex flex-wrap gap-8 items-center mb-7">
          <div>
            <p className="text-3xl font-bold tracking-[-0.02em]">{r.avg.toFixed(1)}</p>
            <Stars value={r.avg} size={18} />
            <p className="mt-1 text-sm text-tinta-suave">{t("card.reviews", { n: r.count })}</p>
          </div>
          <div className="flex-1 min-w-[200px] max-w-[320px] flex flex-col gap-1.5">
            {dist.map((d) => (
              <div key={d.n} className="flex items-center gap-2.5 text-xs text-tinta-suave">
                <span className="w-3 tabular-nums">{d.n}</span>
                <span className="flex-1 h-2 rounded-full bg-crema-hundido overflow-hidden">
                  <span className="block h-full bg-cian rounded-full" style={{ width: `${(d.c / r.count) * 100}%` }} />
                </span>
                <span className="w-5 text-right tabular-nums">{d.c}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {writing && (
        <Card className="p-6 mb-7">
          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label={t("profile.yourName")} htmlFor="rv-name" error={errors.name}>
                <input id="rv-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
              </Field>
              <Field label={t("profile.eventType")} htmlFor="rv-ev">
                <select id="rv-ev" value={ev} onChange={(e) => setEv(e.target.value)} className={inputClass}>
                  {EVENT_TYPES.map((e) => <option key={e.slug} value={e.slug}>{l(e.name)}</option>)}
                </select>
              </Field>
            </div>
            <fieldset>
              <legend className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("profile.yourRating")}</legend>
              <div className="flex gap-1" role="radiogroup">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={t("profile.stars", { n })} onClick={() => setRating(n)} className="size-11 grid place-items-center text-tinta cursor-pointer">
                    <Star size={28} filled={rating >= n} />
                  </button>
                ))}
              </div>
              {errors.rating && <p className="text-xs font-semibold text-peligro">{errors.rating}</p>}
            </fieldset>
            <Field label={t("profile.yourReview")} htmlFor="rv-text" error={errors.text}>
              <textarea id="rv-text" rows={4} value={text} onChange={(e) => setText(e.target.value)} className={cn(inputClass, "resize-y")} />
            </Field>
            <div className="flex gap-3">
              <Button type="submit">{t("profile.submitReview")}</Button>
              <Button variant="ghost" onClick={() => setWriting(false)}>{t("profile.cancel")}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-col">
        {list.map((rv) => (
          <article key={rv.id} className="border-t border-borde-card py-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="size-9 rounded-full bg-crema-hundido grid place-items-center text-sm font-semibold text-tinta" aria-hidden="true">{rv.author[0]}</span>
              <span className="text-[15px] font-semibold">{rv.author}</span>
              <Stars value={rv.rating} size={14} />
              <span className="text-[13px] text-tinta-suave">{l(rv.event)} · {formatDate(lang, rv.date)}</span>
            </div>
            <p className="mt-2.5 text-[15px] leading-relaxed text-tinta-suave" lang="es">{rv.text}</p>
            {rv.reply && (
              <div className="mt-3 ml-4 pl-4 border-l-2 border-cian">
                <p className="text-[13px] font-semibold text-tinta">{t("profile.providerReply")}</p>
                <p className="mt-1 text-sm text-tinta-suave" lang="es">{rv.reply}</p>
              </div>
            )}
          </article>
        ))}
      </div>
      {p.reviews.length > 4 && !showAll && (
        <Button variant="secondary" className="mt-2" onClick={() => setShowAll(true)}>
          {t("card.reviews", { n: p.reviews.length })}
        </Button>
      )}
    </div>
  );
}

function Gallery({ photos, index, setIndex, name }: { photos: string[]; index: number; setIndex: (i: number | null) => void; name: string }) {
  const { t } = useT();
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((index + 1) % photos.length);
      if (e.key === "ArrowLeft") setIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, photos.length, setIndex]);
  return (
    <div role="dialog" aria-modal="true" aria-label={name} className="fixed inset-0 z-[1100] bg-crema/90 backdrop-blur-xl flex items-center justify-center p-4" onClick={() => setIndex(null)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[index]} alt={`${name} · ${index + 1}`} className="max-h-[78svh] max-w-full rounded-[24px] object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
      <button type="button" onClick={() => setIndex(null)} className="fixed top-4 right-4 size-11 grid place-items-center rounded-full bg-superficie border border-borde-card cursor-pointer" aria-label={t("common.close")}><X size={20} /></button>
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setIndex((index - 1 + photos.length) % photos.length)} className="size-11 grid place-items-center rounded-full bg-superficie border border-borde-card cursor-pointer" aria-label="←"><ChevronLeft size={20} /></button>
        <span className="text-sm text-tinta-suave tabular-nums px-2">{index + 1} {t("common.of")} {photos.length}</span>
        <button type="button" onClick={() => setIndex((index + 1) % photos.length)} className="size-11 grid place-items-center rounded-full bg-superficie border border-borde-card cursor-pointer" aria-label="→"><ChevronRight size={20} /></button>
      </div>
    </div>
  );
}
