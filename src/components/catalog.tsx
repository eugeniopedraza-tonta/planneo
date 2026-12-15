"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EVENT_TYPES, PRICE_LABEL, getCategory } from "@/lib/data/catalog";
import { dayStatus, ratingOf, type DayStatus, type Provider } from "@/lib/data/providers";
import { formatShortDate, monthName, useT } from "@/lib/i18n";
import { REVIEWS } from "@/lib/flags";
import { cn, useToday, useZones } from "@/lib/hooks";
import { DateField } from "./date-field";
import { toggleFavorite, useStore } from "@/lib/store";
import { Stars, VerifiedBadge, buttonClass } from "./ui";
import { ChevronLeft, ChevronRight, Heart, MapPin, Music, Search } from "./icons";

export function FavoriteButton({ id, className, label }: { id: string; className?: string; label?: boolean }) {
  const { t } = useT();
  const fav = useStore((s) => s.favorites.includes(id));
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={fav}
      aria-label={fav ? t("fav.remove") : t("fav.add")}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full cursor-pointer transition-colors",
        label ? "min-h-11 px-4 border border-borde-input bg-superficie text-tinta text-[15px] font-semibold hover:bg-crema-hundido" : "size-11 bg-superficie/95 text-tinta shadow-sm hover:bg-superficie",
        className
      )}
    >
      <Heart size={20} filled={fav} className={fav ? "text-cian-profundo" : ""} />
      {label && (fav ? t("fav.remove") : t("fav.add"))}
    </button>
  );
}

export function AvailabilityTag({ status, date }: { status: DayStatus; date: string }) {
  const { t, lang } = useT();
  const d = formatShortDate(lang, date);
  const map = {
    available: { cls: "bg-cian-tinte text-tinta", text: t("cat.availableOn", { d }) },
    tentative: { cls: "bg-crema-hundido text-tinta", text: t("cat.tentativeOn", { d }) },
    booked: { cls: "bg-crema-hundido text-tinta-suave line-through decoration-1", text: t("cat.bookedOn", { d }) },
  }[status];
  return <span className={cn("inline-flex text-xs font-semibold px-2.5 py-1 rounded-full", map.cls)}>{map.text}</span>;
}

export function ProviderCard({ p, date }: { p: Provider; date?: string }) {
  const { t, l } = useT();
  const cat = getCategory(p.category)!;
  const sub = cat.subs.find((s) => s.slug === p.sub);
  const r = ratingOf(p.reviews);
  return (
    <NextLink href={`/${p.category}/${p.slug}`} className="group block bg-superficie border border-borde-card rounded-[24px] overflow-hidden text-tinta hover:shadow-card transition-shadow">
      <div className="relative aspect-[4/3] bg-crema-hundido overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.photos[0]} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
        <FavoriteButton id={p.id} className="absolute top-3 right-3" />
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap gap-1.5 min-h-[26px]">
          {p.verified && <VerifiedBadge small />}
          {!!p.audio?.length && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-crema-hundido text-tinta">
              <Music size={12} /> {t("card.hasAudio")}
            </span>
          )}
          {date && <AvailabilityTag status={dayStatus(p.id, date)} date={date} />}
        </div>
        <h3 className="mt-2.5 text-lg font-semibold tracking-[-0.01em] leading-snug">{p.name}</h3>
        <p className="mt-1 text-sm text-tinta-suave">
          {p.zone} · {sub ? l(sub.name) : l(cat.short)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{l(PRICE_LABEL[p.tier])}</span>
          {!REVIEWS ? null : r.count ? <Stars value={r.avg} size={14} showValue count={r.count} /> : <span className="text-xs text-tinta-suave">{t("card.noReviews")}</span>}
        </div>
      </div>
    </NextLink>
  );
}

export function SearchBar({ compact }: { compact?: boolean }) {
  const { t, l } = useT();
  const router = useRouter();
  const [q, setQ] = useState("");
  // Empieza con lo guardado en Preferencias hasta que la persona cambie el campo.
  const my = useStore((s) => s.myEvent);
  const zones = useZones();
  const [evPick, setEv] = useState<string | null>(null);
  const [zonePick, setZone] = useState<string | null>(null);
  const [datePick, setDate] = useState<string | null>(null);
  const ev = evPick ?? my.event;
  const zone = zonePick ?? my.zone;
  const date = datePick ?? my.date;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (ev) sp.set("evento", ev);
    if (zone) sp.set("zona", zone);
    if (date) sp.set("fecha", date);
    if (my.guests) sp.set("invitados", my.guests);
    router.push(`/catalogo${sp.size ? `?${sp}` : ""}`);
  };
  const cell = "px-3 py-1.5 min-w-0";
  const label = "block text-xs font-semibold text-tinta-suave mb-1";
  const bare = "w-full bg-transparent border-0 outline-none text-base text-tinta min-h-7 focus-visible:outline-none";
  return (
    <form onSubmit={submit} role="search" className={cn("bg-superficie border border-borde-card rounded-[24px] p-3 shadow-card w-full", compact ? "flex flex-col gap-2.5" : "flex flex-col md:grid md:grid-cols-2 lg:flex lg:flex-row lg:items-end gap-2 lg:gap-0")}>
      <div className={cn(cell, "lg:flex-[2]")}>
        <label htmlFor="sb-q" className={label}>{t("search.what")}</label>
        <input id="sb-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search.placeholder")} className={bare} />
      </div>
      <div className={cn(cell, "lg:flex-1 lg:border-l border-borde-card border-t md:border-t-0 pt-2.5 md:pt-1.5")}>
        <label htmlFor="sb-ev" className={label}>{t("search.event")}</label>
        <select id="sb-ev" value={ev} onChange={(e) => setEv(e.target.value)} className={bare}>
          <option value="">{t("search.anyEvent")}</option>
          {EVENT_TYPES.map((e) => <option key={e.slug} value={e.slug}>{l(e.name)}</option>)}
        </select>
      </div>
      <div className={cn(cell, "lg:flex-1 lg:border-l border-borde-card border-t md:border-t-0 pt-2.5 md:pt-1.5")}>
        <label htmlFor="sb-zo" className={label}>{t("search.zone")}</label>
        <select id="sb-zo" value={zone} onChange={(e) => setZone(e.target.value)} className={bare}>
          <option value="">{t("search.anyZone")}</option>
          {zones.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
      </div>
      <div className={cn(cell, "lg:flex-1 lg:border-l border-borde-card border-t md:border-t-0 pt-2.5 md:pt-1.5")}>
        <label htmlFor="sb-da" className={label}>{t("search.date")}</label>
        <DateField id="sb-da" bare align="right" value={date} onChange={setDate} />
      </div>
      <button type="submit" className={buttonClass("signal", "lg", "md:col-span-2 lg:ml-2 h-14")}>
        <Search size={18} />
        {t("search.button")}
      </button>
    </form>
  );
}

/** Calendario mensual. En modo lectura muestra estados; en modo edición permite ciclar el estado de cada día. `months` muestra varios meses lado a lado. */
export function MonthCalendar(props: Omit<Parameters<typeof Months>[0], "todayISO">) {
  const today = useToday();
  // Reserva el alto mientras se conoce la fecha, para que la página no brinque.
  if (!today) return <div className="min-h-[380px]" aria-hidden="true" />;
  return <Months {...props} todayISO={today} />;
}

function Months({
  todayISO,
  statusOf,
  onToggle,
  selected,
  onSelect,
  months = 1,
}: {
  todayISO: string;
  statusOf: (iso: string) => DayStatus;
  onToggle?: (iso: string) => void;
  selected?: string;
  onSelect?: (iso: string) => void;
  months?: number;
}) {
  const { t, lang } = useT();
  const [ty, tm] = todayISO.split("-").map(Number);
  const [cursor, setCursor] = useState(() => new Date(ty, tm - 1, 1));
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const weekdays = lang === "es" ? ["L", "M", "M", "J", "V", "S", "D"] : ["M", "T", "W", "T", "F", "S", "S"];
  const canPrev = y > ty || m > tm - 1;
  const style: Record<DayStatus, string> = {
    available: "bg-cian-tinte text-tinta",
    tentative: "bg-superficie text-tinta border border-dashed border-borde-input",
    booked: "bg-crema-hundido text-tinta-suave line-through",
  };
  const shown = Array.from({ length: months }, (_, k) => new Date(y, m + k, 1));
  const navBtn = "size-10 grid place-items-center rounded-full hover:bg-crema-hundido disabled:opacity-30 cursor-pointer";
  return (
    <div>
      <div className={cn("grid gap-x-8 gap-y-6", months > 1 && "md:grid-cols-2")}>
        {shown.map((d, k) => {
          const yy = d.getFullYear();
          const mm = d.getMonth();
          const first = (new Date(yy, mm, 1).getDay() + 6) % 7; // lunes primero
          const days = new Date(yy, mm + 1, 0).getDate();
          const isFirst = k === 0;
          const isLast = k === shown.length - 1;
          return (
            <div key={`${yy}-${mm}`}>
              <div className="flex items-center justify-between mb-3">
                {/* Las flechas viven en los extremos: anterior en el primer mes, siguiente en el último (y en móvil, ambas en el primero). */}
                {isFirst ? (
                  <button type="button" disabled={!canPrev} onClick={() => setCursor(new Date(y, m - 1, 1))} className={navBtn} aria-label={t("profile.prevMonth")}>
                    <ChevronLeft size={18} />
                  </button>
                ) : <span className="size-10" />}
                <span className="text-[15px] font-semibold capitalize">{monthName(lang, mm)} {yy}</span>
                {isLast ? (
                  <button type="button" onClick={() => setCursor(new Date(y, m + 1, 1))} className={navBtn} aria-label={t("profile.nextMonth")}>
                    <ChevronRight size={18} />
                  </button>
                ) : <span className="size-10" />}
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {weekdays.map((w, i) => <span key={i} className="text-xs font-semibold text-tinta-suave py-1">{w}</span>)}
                {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
                {Array.from({ length: days }, (_, i) => {
                  const iso = `${yy}-${String(mm + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
                  const past = iso < todayISO;
                  const st = statusOf(iso);
                  const interactive = !past && (onToggle || onSelect);
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={!interactive}
                      onClick={() => (onToggle ? onToggle(iso) : onSelect?.(iso))}
                      aria-label={`${i + 1} ${monthName(lang, mm)} · ${t(st === "available" ? "profile.available" : st === "booked" ? "profile.booked" : "profile.tentative")}`}
                      aria-pressed={selected === iso}
                      className={cn(
                        "h-10 rounded-[8px] text-[13px] font-medium transition-[filter,background-color]",
                        past ? "text-tinta-suave/50" : style[st],
                        iso === todayISO && "ring-1 ring-tinta/30",
                        selected === iso && "outline-2 outline-cian-profundo outline-offset-1",
                        interactive ? "cursor-pointer hover:brightness-95" : "cursor-default"
                      )}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-tinta-suave">
        <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-cian-tinte" />{t("profile.available")}</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-dashed border-borde-input bg-superficie" />{t("profile.tentative")}</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-crema-hundido" />{t("profile.booked")}</span>
      </div>
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-tinta-suave flex flex-wrap gap-1.5">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {i > 0 && <span aria-hidden="true">·</span>}
          {it.href ? <NextLink href={it.href} className="hover:text-tinta">{it.label}</NextLink> : <span className="text-tinta font-medium">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export { MapPin };
