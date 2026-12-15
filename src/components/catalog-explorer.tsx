"use client";
/**
 * Catálogo como "explorador de servicios".
 * Adaptado del patrón de Playground (filas de servicio a la izquierda que se expanden con su descripción
 * y una línea de progreso, y un panel grande a la derecha que cambia con la fila activa).
 * Aquí la fila activa además muestra sus especialidades como pastillas seleccionables, y el panel encabeza los resultados.
 * El auto-avance del original se omite a propósito: en un catálogo cambiaría lo que la persona está filtrando.
 */
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATEGORIES, EVENT_TYPES, PRICE_LABEL, getCategory, type CategorySlug, type PriceTier } from "@/lib/data/catalog";
import { getCategoryContent } from "@/content/categories";
import { dayStatus, ratingOf, type Provider } from "@/lib/data/providers";
import { formatShortDate, useT } from "@/lib/i18n";
import { REVIEWS } from "@/lib/flags";
import { cn, useProviders, useZones } from "@/lib/hooks";
import { DateField } from "./date-field";
import { Breadcrumbs, ProviderCard } from "./catalog";
import { Button, Card, Container, buttonClass, inputClass } from "./ui";
import {
  ArrowRight,
  ArrowUpRight,
  Building,
  Camera,
  Chair,
  Check,
  ChevronDown,
  Dots,
  Flower,
  Grid,
  Mail,
  Music,
  Search,
  Sliders,
  Sparkle,
  Utensils,
  X,
} from "./icons";

const ICONS: Record<CategorySlug | "all", (p: { size?: number }) => ReactNode> = {
  all: Grid,
  lugares: Building,
  banquete: Utensils,
  musica: Music,
  "foto-video": Camera,
  decoracion: Flower,
  mobiliario: Chair,
  belleza: Sparkle,
  invitaciones: Mail,
  otros: Dots,
};
const ALL_PHOTO = "/photos/fiesta-papel-picado.jpg";
type SortKey = "relevance" | "rating" | "priceAsc" | "priceDesc";

function slugFromPath(pathname: string): CategorySlug | undefined {
  const seg = pathname.split("/").filter(Boolean)[0];
  return seg && getCategory(seg) ? (seg as CategorySlug) : undefined;
}

const parseTiers = (v: string | null) => ([1, 2, 3] as PriceTier[]).filter((x) => v?.split(",").includes(String(x)));
const parseGuests = (v: string | null) => (v ?? "").replace(/\D/g, "").slice(0, 4).replace(/^0+/, "");
const parseSort = (v: string | null): SortKey => (v === "priceAsc" || v === "priceDesc" || (REVIEWS && v === "rating") ? v : "relevance");

export function CatalogExplorer() {
  const { t, l, lang } = useT();
  const pathname = usePathname();
  const params = useSearchParams();
  const all = useProviders();
  const category = slugFromPath(pathname);
  const cat = category ? getCategory(category) : undefined;

  const [subPick, setSub] = useState(params.get("sub") ?? "");
  // Una especialidad de otra categoría no filtra nada.
  const sub = cat?.subs.some((s) => s.slug === subPick) ? subPick : "";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [zone, setZone] = useState(params.get("zona") ?? "");
  const [ev, setEv] = useState(params.get("evento") ?? "");
  const [tiers, setTiers] = useState<PriceTier[]>(() => parseTiers(params.get("precio")));
  const [date, setDate] = useState(params.get("fecha") ?? "");
  const [guests, setGuests] = useState(parseGuests(params.get("invitados")));
  const [verified, setVerified] = useState(params.get("verificados") === "1");
  const [sort, setSort] = useState<SortKey>(() => parseSort(params.get("orden")));
  const [sheet, setSheet] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  // Los filtros viven en la URL: se pueden compartir y sobreviven al botón Atrás.
  const query = new URLSearchParams(
    Object.entries({ q: q.trim(), sub, zona: zone, evento: ev, precio: [...tiers].sort().join(","), fecha: date, invitados: guests, verificados: verified ? "1" : "", orden: sort === "relevance" ? "" : sort }).filter(([, v]) => v)
  ).toString();
  useEffect(() => {
    const next = query ? `?${query}` : "";
    // Se compara ya decodificado: "boda civil" puede venir como + o como %20.
    if (new URLSearchParams(window.location.search).toString() !== query) window.history.replaceState(null, "", `${window.location.pathname}${next}`);
  }, [query, pathname]);
  useEffect(() => {
    const restore = () => {
      const sp = new URLSearchParams(window.location.search);
      setQ(sp.get("q") ?? "");
      setSub(sp.get("sub") ?? "");
      setZone(sp.get("zona") ?? "");
      setEv(sp.get("evento") ?? "");
      setTiers(parseTiers(sp.get("precio")));
      setDate(sp.get("fecha") ?? "");
      setGuests(parseGuests(sp.get("invitados")));
      setVerified(sp.get("verificados") === "1");
      setSort(parseSort(sp.get("orden")));
    };
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  // El título de la pestaña sigue al servicio activo (pushState no vuelve a pedir metadata).
  useEffect(() => {
    document.title = `${cat ? cat.heading[lang] : lang === "es" ? "Catálogo de proveedores" : "Vendor catalog"} · Planneo`;
  }, [cat, lang]);

  const choose = (slug?: CategorySlug) => {
    setListOpen(false);
    const href = slug ? `/${slug}` : "/catalogo";
    if (href === pathname) return;
    setSub("");
    window.history.pushState(null, "", href);
  };

  const matches = (p: Provider, opts: { ignoreCategory?: boolean; ignoreSub?: boolean } = {}) => {
    if (!opts.ignoreCategory && category && p.category !== category) return false;
    if (!opts.ignoreSub && sub && p.sub !== sub) return false;
    if (zone && p.zone !== zone && !p.zones?.includes(zone as never)) return false;
    if (ev && !p.eventTypes.includes(ev as never)) return false;
    // Quien no publicó su capacidad (DJ, foto, flores…) no se descarta.
    if (guests && p.capacity && p.capacity < Number(guests)) return false;
    if (tiers.length && !tiers.includes(p.tier)) return false;
    if (verified && !p.verified) return false;
    if (date && dayStatus(p.id, date) === "booked") return false;
    const needle = q.trim().toLowerCase();
    if (needle) {
      const c = getCategory(p.category)!;
      const hay = [p.name, p.zone, p.description.es, p.description.en, c.name.es, c.name.en, ...p.services.flatMap((s) => [s.es, s.en]), ...c.subs.flatMap((s) => [s.name.es, s.name.en])].join(" ").toLowerCase();
      if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  };

  const results = useMemo(() => {
    const score = (p: Provider) => (p.verified ? 2 : 0) + (REVIEWS ? ratingOf(p.reviews).avg / 5 : 0) + (date && dayStatus(p.id, date) === "available" ? 3 : 0);
    return all.filter((p) => matches(p)).sort((a, b) => {
      if (sort === "rating") return ratingOf(b.reviews).avg - ratingOf(a.reviews).avg;
      if (sort === "priceAsc") return a.tier - b.tier;
      if (sort === "priceDesc") return b.tier - a.tier;
      return score(b) - score(a);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, category, sub, zone, ev, tiers, verified, date, guests, q, sort]);

  // Conteos por servicio y especialidad con los demás filtros aplicados, para que la lista diga la verdad.
  const countFor = (slug?: CategorySlug) => all.filter((p) => (!slug || p.category === slug) && matches(p, { ignoreCategory: true, ignoreSub: true })).length;
  const subCount = (c: CategorySlug, s: string) => all.filter((p) => p.category === c && p.sub === s && matches(p, { ignoreCategory: true, ignoreSub: true })).length;

  const clearAll = () => {
    setQ("");
    setSub("");
    setZone("");
    setEv("");
    setTiers([]);
    setDate("");
    setGuests("");
    setVerified(false);
  };
  const activeCount = [q, zone, ev, date, guests, verified ? "v" : ""].filter(Boolean).length + tiers.length;

  const rows: { slug?: CategorySlug; name: string; intro: string }[] = [
    { slug: undefined, name: t("ex.all"), intro: t("ex.allIntro") },
    ...CATEGORIES.map((c) => ({ slug: c.slug, name: l(c.name), intro: l(c.intro) })),
  ];

  const list = (
    <ul className="flex flex-col" aria-label={t("ex.categories")}>
      {rows.map((r) => {
        const active = r.slug === category;
        const Icon = ICONS[r.slug ?? "all"];
        const c = r.slug ? getCategory(r.slug)! : undefined;
        return (
          <li key={r.slug ?? "all"} className="border-b border-borde-card">
            <button
              type="button"
              onClick={() => choose(r.slug)}
              aria-current={active ? "page" : undefined}
              className={cn("group w-full flex items-center gap-3 min-h-[58px] text-left cursor-pointer transition-colors", active ? "text-tinta" : "text-tinta-suave hover:text-tinta")}
            >
              <span className={cn("shrink-0 transition-colors", active ? "text-cian-profundo" : "text-tinta-suave group-hover:text-tinta")}>
                <Icon size={19} />
              </span>
              <span className={cn("flex-1 text-[17px] tracking-[-0.01em]", active ? "font-semibold" : "font-medium")}>{r.name}</span>
              <span className="text-[13px] tabular-nums text-tinta-suave">{countFor(r.slug)}</span>
              {/* Círculo con flecha: al pasar el cursor se rellena y la flecha gira en diagonal, como en la referencia. */}
              <span
                className={cn(
                  "relative shrink-0 size-7 rounded-full border grid place-items-center transition-colors duration-200",
                  active ? "border-cian-profundo bg-cian-profundo text-white" : "border-borde-card text-tinta-suave group-hover:bg-crema-hundido group-hover:border-crema-hundido group-hover:text-tinta"
                )}
                aria-hidden="true"
              >
                <ArrowRight size={13} className={cn("transition-all duration-200", !active && "group-hover:opacity-0 group-hover:-rotate-45")} />
                {!active && <ArrowUpRight size={13} className="absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100" />}
              </span>
            </button>
            {/* Descripción que se abre (0fr → 1fr) solo en la fila activa. */}
            <div className={cn("grid transition-[grid-template-rows] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]", active ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <div className={cn("pb-5 pl-[31px] pr-1 transition-opacity duration-300", active ? "opacity-100 delay-100" : "opacity-0")}>
                  <p className="text-[15px] leading-relaxed text-tinta-suave">{r.intro}</p>
                  {c && (
                    <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label={l(c.name)}>
                      {[{ slug: "", name: { es: t("ex.subAll"), en: t("ex.subAll") } }, ...c.subs].map((s) => {
                        const on = sub === s.slug;
                        const n = s.slug ? subCount(c.slug, s.slug) : undefined;
                        if (n === 0 && !on) return null; // sin proveedores: no ofrecer un filtro vacío
                        return (
                          <button
                            key={s.slug || "all"}
                            type="button"
                            tabIndex={active ? 0 : -1}
                            aria-pressed={on}
                            onClick={() => setSub(s.slug)}
                            className={cn(
                              "inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-full border text-sm cursor-pointer transition-colors",
                              on ? "bg-tinta border-tinta text-white font-semibold" : "bg-superficie border-borde-card text-tinta hover:border-tinta-suave"
                            )}
                          >
                            {l(s.name)}
                            {n !== undefined && <span className={cn("text-xs tabular-nums", on ? "text-white/70" : "text-tinta-suave")}>{n}</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {/* Línea de progreso bajo la fila activa; se llena al seleccionar. */}
                  <div className="mt-5 h-[2px] rounded-full bg-borde-card overflow-hidden" aria-hidden="true">
                    {active && <span key={pathname} className="ex-fill block h-full w-full bg-cian-profundo rounded-full" />}
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );

  const panelIdx = category ? CATEGORIES.findIndex((c) => c.slug === category) + 1 : 0;
  const verifiedCount = results.filter((p) => p.verified).length;
  const activeSub = cat?.subs.find((s) => s.slug === sub);
  // Foto del panel: una del servicio que no repita las portadas de las tarjetas de abajo.
  const covers = new Set(results.map((p) => p.photos[0]));
  const panelPhoto =
    (category ? all.filter((p) => p.category === category).flatMap((p) => p.photos.slice(1)).find((ph) => !covers.has(ph)) : undefined) ??
    (cat && !covers.has(cat.photo) ? cat.photo : undefined) ??
    ALL_PHOTO;

  return (
    <>
      <section className="pt-9 pb-20">
        <Container>
          <Breadcrumbs items={[{ href: "/", label: t("nav.home") }, ...(cat ? [{ href: "/catalogo", label: t("nav.catalog") }, { label: l(cat.name) }] : [{ label: t("nav.catalog") }])]} />
          <div className="mt-4 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-x-14 gap-y-4 items-end">
            <h1 className="text-[34px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.06]">{cat ? l(cat.heading) : t("cat.title")}</h1>
            <p className="text-base sm:text-[17px] leading-relaxed text-tinta-suave lg:pb-1.5">{cat ? l(cat.intro) : t("cat.lead")}</p>
          </div>

          <div className="mt-10 lg:mt-14 grid lg:grid-cols-[340px_minmax(0,1fr)] gap-8 lg:gap-14 items-start">
            {/* Columna de servicios */}
            <aside className="lg:sticky lg:top-[96px]">
              <button
                type="button"
                onClick={() => setListOpen((o) => !o)}
                aria-expanded={listOpen}
                className="lg:hidden w-full flex items-center gap-3 min-h-14 px-4 rounded-[14px] border border-borde-card bg-superficie text-left cursor-pointer"
              >
                <span className="text-cian-profundo">{ICONS[category ?? "all"]({ size: 19 })}</span>
                <span className="flex-1">
                  <span className="block text-xs font-semibold text-tinta-suave">{t("ex.chooseService")}</span>
                  <span className="block text-base font-semibold">{cat ? l(cat.name) : t("ex.all")}</span>
                </span>
                <ChevronDown size={18} className={cn("text-tinta-suave transition-transform", listOpen && "rotate-180")} />
              </button>
              <div className={cn("lg:block border-t border-borde-card mt-3 lg:mt-0", listOpen ? "block" : "hidden")}>{list}</div>
              {cat && !listOpen && (
                <div className="lg:hidden mt-3 -mx-4 px-4 flex gap-2 overflow-x-auto [scrollbar-width:none]" role="group" aria-label={l(cat.name)}>
                  {[{ slug: "", name: { es: t("ex.subAll"), en: t("ex.subAll") } }, ...cat.subs].filter((s) => !s.slug || s.slug === sub || subCount(cat.slug, s.slug) > 0).map((s) => (
                    <button key={s.slug || "all"} type="button" aria-pressed={sub === s.slug} onClick={() => setSub(s.slug)} className={cn("shrink-0 min-h-10 px-3.5 rounded-full border text-sm cursor-pointer", sub === s.slug ? "bg-tinta border-tinta text-white font-semibold" : "bg-superficie border-borde-card text-tinta")}>
                      {l(s.name)}
                    </button>
                  ))}
                </div>
              )}
            </aside>

            <div className="min-w-0">
              {/* Panel del servicio activo: cambia con la fila seleccionada. */}
              <div
                key={category ?? "all"}
                className={cn("ex-panel relative overflow-hidden rounded-[28px] border border-borde-card min-h-[260px] sm:min-h-[300px] flex flex-col sm:block", panelIdx % 2 ? "bg-cian-tinte" : "bg-crema-hundido")}
              >
                <div className="relative z-10 p-6 sm:p-8 sm:max-w-[46%]">
                  <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] leading-tight">{activeSub ? l(activeSub.name) : cat ? l(cat.name) : t("ex.all")}</h2>
                  <p className="mt-2.5 text-[15px] text-tinta-suave">
                    <strong className="text-tinta font-semibold">{results.length === 1 ? t("cat.countOne") : t("cat.count", { n: results.length })}</strong>
                    {verifiedCount > 0 && <> · {verifiedCount === 1 ? t("ex.verifiedOne") : t("ex.verified", { n: verifiedCount })}</>}
                  </p>
                  {cat && (
                    <p className="mt-4 text-sm text-tinta-suave">
                      {cat.subs.map((s) => l(s.name)).join(" · ")}
                    </p>
                  )}
                </div>
                <div className="relative sm:absolute sm:right-0 sm:bottom-0 sm:w-[52%] sm:h-[84%] ml-6 sm:ml-0 h-[170px] mt-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={panelPhoto} alt="" className="absolute inset-0 w-full h-full object-cover rounded-tl-[20px] border-l-[6px] border-t-[6px] border-superficie shadow-[0_-8px_30px_rgba(19,33,43,0.10)]" />
                </div>
              </div>

              <RefineBar
                {...{ q, setQ, zone, setZone, ev, setEv, tiers, setTiers, date, setDate, guests, setGuests, verified, setVerified, sort, setSort, activeCount, clearAll }}
                onOpenSheet={() => setSheet(true)}
              />

              {results.length ? (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {results.map((p) => <ProviderCard key={p.id} p={p} date={date || undefined} />)}
                </div>
              ) : (
                <Card className="mt-6 p-10 text-center">
                  <p className="text-base text-tinta-suave">{t("cat.empty")}</p>
                  <div className="mt-5 flex flex-wrap gap-3 justify-center">
                    <Button variant="secondary" onClick={clearAll}>{t("cat.clear")}</Button>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </Container>
      </section>

      {category && <Editorial key={category} slug={category} />}

      {sheet && (
        <FilterSheet
          {...{ zone, setZone, ev, setEv, tiers, setTiers, date, setDate, guests, setGuests, verified, setVerified, sort, setSort, clearAll }}
          count={results.length}
          onClose={() => setSheet(false)}
        />
      )}
    </>
  );
}

/* ---------- Barra de afinado (escritorio: pastillas con menú; móvil: buscador + hoja) ---------- */

type FilterState = {
  zone: string;
  setZone: (v: string) => void;
  ev: string;
  setEv: (v: string) => void;
  tiers: PriceTier[];
  setTiers: (v: PriceTier[]) => void;
  date: string;
  setDate: (v: string) => void;
  guests: string;
  setGuests: (v: string) => void;
  verified: boolean;
  setVerified: (v: boolean) => void;
  sort: SortKey;
  setSort: (v: SortKey) => void;
  clearAll: () => void;
};

function RefineBar(props: FilterState & { q: string; setQ: (v: string) => void; activeCount: number; onOpenSheet: () => void }) {
  const { t, l, lang } = useT();
  const zones = useZones();
  const { q, setQ, zone, setZone, ev, setEv, tiers, setTiers, date, setDate, guests, setGuests, verified, setVerified, sort, setSort, activeCount, clearAll, onOpenSheet } = props;
  const evName = EVENT_TYPES.find((e) => e.slug === ev);
  const priceLabel = tiers.length ? [...tiers].sort().map((x) => "$".repeat(x)).join(", ") : t("cat.price");
  const sortLabels: Record<SortKey, string> = { relevance: t("cat.sort.relevance"), rating: t("cat.sort.rating"), priceAsc: t("cat.sort.priceAsc"), priceDesc: t("cat.sort.priceDesc") };

  return (
    <div className="mt-6 flex flex-col gap-3">
      <div className="flex gap-2.5 items-center">
        <label className="relative flex-1 min-w-0 lg:max-w-[380px]">
          <span className="sr-only">{t("cat.search")}</span>
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-tinta-suave pointer-events-none" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("cat.searchPh")} className="w-full min-h-11 pl-11 pr-4 rounded-full border border-borde-input bg-superficie text-[15px] text-tinta placeholder:text-tinta-suave" />
        </label>
        <button type="button" onClick={onOpenSheet} className="lg:hidden relative inline-flex items-center gap-2 min-h-11 px-4 rounded-full border border-borde-input bg-superficie text-[15px] font-semibold cursor-pointer">
          <Sliders size={17} />
          {t("cat.filters")}
          {activeCount > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-cian text-tinta text-xs font-bold grid place-items-center">{activeCount}</span>}
        </button>

        <div className="hidden lg:block ml-auto">
          <Pill label={sortLabels[sort]} align="right" prefix={t("cat.sort")}>
            {(close) => (
              <OptionList options={(Object.keys(sortLabels) as SortKey[]).filter((k) => REVIEWS || k !== "rating").map((k) => ({ value: k, label: sortLabels[k] }))} value={sort} onPick={(v) => { setSort(v as SortKey); close(); }} />
            )}
          </Pill>
        </div>
      </div>

      <div className="hidden lg:flex flex-wrap gap-2 items-center">
          <Pill label={zone || t("search.zone")} active={!!zone}>
            {(close) => (
              <OptionList
                options={[{ value: "", label: t("search.anyZone") }, ...zones.map((z) => ({ value: z, label: z }))]}
                value={zone}
                onPick={(v) => { setZone(v); close(); }}
              />
            )}
          </Pill>
          <Pill label={evName ? l(evName.name) : t("search.event")} active={!!ev}>
            {(close) => (
              <OptionList
                options={[{ value: "", label: t("search.anyEvent") }, ...EVENT_TYPES.map((e) => ({ value: e.slug, label: l(e.name) }))]}
                value={ev}
                onPick={(v) => { setEv(v); close(); }}
              />
            )}
          </Pill>
          <Pill label={priceLabel} active={tiers.length > 0}>
            {() => (
              <div className="p-1.5 min-w-[230px]">
                {([1, 2, 3] as PriceTier[]).map((tier) => {
                  const on = tiers.includes(tier);
                  return (
                    <button key={tier} type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => setTiers(on ? tiers.filter((x) => x !== tier) : [...tiers, tier])} className="w-full flex items-center gap-3 min-h-11 px-3 rounded-[10px] text-[15px] text-left hover:bg-crema-hundido cursor-pointer">
                      <span className={cn("size-[18px] rounded-[5px] border grid place-items-center", on ? "bg-cian-profundo border-cian-profundo text-white" : "border-borde-input")}>{on && <Check size={12} strokeWidth={3} />}</span>
                      {l(PRICE_LABEL[tier])}
                    </button>
                  );
                })}
              </div>
            )}
          </Pill>
          <Pill label={date ? formatShortDate(lang, date) : t("search.date")} active={!!date}>
            {(close) => (
              <div className="p-3 w-[260px]">
                <label className="block text-[13px] font-semibold text-tinta-suave mb-1.5" htmlFor="ex-date">{t("cat.eventDate")}</label>
                <DateField id="ex-date" value={date} onChange={setDate} />
                <p className="mt-2 text-xs text-tinta-suave">{t("cat.onlyAvailable")}</p>
                <div className="mt-3 flex justify-between">
                  <button type="button" onClick={() => { setDate(""); close(); }} className="text-sm font-medium text-tinta-suave hover:text-tinta min-h-10 cursor-pointer">{t("ex.clear")}</button>
                  <button type="button" onClick={close} className={buttonClass("primary", "sm")}>{t("ex.done")}</button>
                </div>
              </div>
            )}
          </Pill>
          <Pill label={guests ? t("cat.guestsN", { n: guests }) : t("cat.guests")} active={!!guests}>
            {(close) => (
              <form onSubmit={(e) => { e.preventDefault(); close(); }} className="p-3 w-[260px]">
                <label className="block text-[13px] font-semibold text-tinta-suave mb-1.5" htmlFor="ex-guests">{t("cat.guestsLabel")}</label>
                <input id="ex-guests" inputMode="numeric" value={guests} onChange={(e) => setGuests(parseGuests(e.target.value))} className={inputClass} />
                <p className="mt-2 text-xs text-tinta-suave">{t("cat.guestsHint")}</p>
                <div className="mt-3 flex justify-between">
                  <button type="button" onClick={() => { setGuests(""); close(); }} className="text-sm font-medium text-tinta-suave hover:text-tinta min-h-10 cursor-pointer">{t("ex.clear")}</button>
                  <button type="submit" className={buttonClass("primary", "sm")}>{t("ex.done")}</button>
                </div>
              </form>
            )}
          </Pill>
          <button type="button" aria-pressed={verified} onClick={() => setVerified(!verified)} className={pillClass(verified)}>
            {verified && <Check size={15} strokeWidth={2.5} />}
            {t("ex.verifiedPill")}
          </button>
          {activeCount > 0 && (
            <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 min-h-11 px-2 text-sm font-medium text-tinta-suave hover:text-tinta cursor-pointer">
              <X size={14} /> {t("cat.clear")}
            </button>
          )}
      </div>
    </div>
  );
}

function pillClass(active: boolean) {
  return cn(
    "inline-flex items-center gap-2 min-h-11 px-4 rounded-full border text-[15px] cursor-pointer transition-colors whitespace-nowrap",
    active ? "bg-cian-tinte border-cian text-tinta font-semibold" : "bg-superficie border-borde-card text-tinta hover:border-tinta-suave"
  );
}

function Pill({ label, active, prefix, align = "left", children }: { label: string; active?: boolean; prefix?: string; align?: "left" | "right"; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)} className={pillClass(!!active)}>
        {prefix && <span className="text-tinta-suave font-normal">{prefix}:</span>}
        {label}
        <ChevronDown size={15} className={cn("text-tinta-suave transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className={cn("ex-pop absolute top-[calc(100%+8px)] z-50 bg-superficie border border-borde-card rounded-[16px] shadow-card", align === "right" ? "right-0" : "left-0")}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function OptionList({ options, value, onPick }: { options: { value: string; label: string }[]; value: string; onPick: (v: string) => void }) {
  return (
    <ul role="menu" className="p-1.5 min-w-[220px] max-h-[340px] overflow-y-auto">
      {options.map((o) => (
        <li key={o.value || "any"}>
          <button type="button" role="menuitemradio" aria-checked={value === o.value} onClick={() => onPick(o.value)} className={cn("w-full flex items-center justify-between gap-4 min-h-11 px-3 rounded-[10px] text-[15px] text-left hover:bg-crema-hundido cursor-pointer", value === o.value && "font-semibold")}>
            {o.label}
            {value === o.value && <Check size={16} className="text-cian-profundo" />}
          </button>
        </li>
      ))}
    </ul>
  );
}

function FilterSheet(props: FilterState & { count: number; onClose: () => void }) {
  const { t, l } = useT();
  const zones = useZones();
  const { zone, setZone, ev, setEv, tiers, setTiers, date, setDate, guests, setGuests, verified, setVerified, sort, setSort, clearAll, count, onClose } = props;
  const chip = (on: boolean) => cn("min-h-11 px-4 rounded-full border text-[15px] cursor-pointer", on ? "bg-cian-tinte border-cian font-semibold" : "bg-superficie border-borde-card text-tinta");
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="fixed inset-0 z-[1000] lg:hidden" role="dialog" aria-modal="true" aria-label={t("cat.filters")}>
      <div className="absolute inset-0 bg-tinta/40" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 max-h-[88svh] overflow-y-auto bg-crema rounded-t-[24px] p-5 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("cat.refine")}</h2>
          <button type="button" onClick={onClose} className="size-11 grid place-items-center cursor-pointer" aria-label={t("common.close")}><X size={22} /></button>
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <label htmlFor="sh-zone" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("search.zone")}</label>
            <select id="sh-zone" value={zone} onChange={(e) => setZone(e.target.value)} className={inputClass}>
              <option value="">{t("search.anyZone")}</option>
              {zones.map((z) => <option key={z}>{z}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("search.event")}</legend>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPES.map((e) => <button key={e.slug} type="button" aria-pressed={ev === e.slug} onClick={() => setEv(ev === e.slug ? "" : e.slug)} className={chip(ev === e.slug)}>{l(e.name)}</button>)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="block text-[13px] font-semibold text-tinta-suave mb-2">{t("cat.price")}</legend>
            <div className="flex flex-wrap gap-2">
              {([1, 2, 3] as PriceTier[]).map((tier) => {
                const on = tiers.includes(tier);
                return <button key={tier} type="button" aria-pressed={on} onClick={() => setTiers(on ? tiers.filter((x) => x !== tier) : [...tiers, tier])} className={chip(on)}>{l(PRICE_LABEL[tier])}</button>;
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="sh-date" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("cat.eventDate")}</label>
            <DateField id="sh-date" value={date} onChange={setDate} />
            <p className="mt-2 text-xs text-tinta-suave">{t("cat.onlyAvailable")}</p>
          </div>
          <div>
            <label htmlFor="sh-guests" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("cat.guestsLabel")}</label>
            <input id="sh-guests" inputMode="numeric" value={guests} onChange={(e) => setGuests(parseGuests(e.target.value))} className={inputClass} />
            <p className="mt-2 text-xs text-tinta-suave">{t("cat.guestsHint")}</p>
          </div>
          <button type="button" aria-pressed={verified} onClick={() => setVerified(!verified)} className={cn(chip(verified), "self-start inline-flex items-center gap-2")}>
            {verified && <Check size={15} strokeWidth={2.5} />}
            {t("cat.verifiedOnly")}
          </button>
          <div>
            <label htmlFor="sh-sort" className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("cat.sort")}</label>
            <select id="sh-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={inputClass}>
              <option value="relevance">{t("cat.sort.relevance")}</option>
              {REVIEWS && <option value="rating">{t("cat.sort.rating")}</option>}
              <option value="priceAsc">{t("cat.sort.priceAsc")}</option>
              <option value="priceDesc">{t("cat.sort.priceDesc")}</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Button variant="ghost" onClick={clearAll}>{t("cat.clear")}</Button>
          <Button variant="signal" size="lg" className="flex-1" onClick={onClose}>{t("cat.results")} ({count})</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Guía editorial + preguntas frecuentes (texto de Gus, en español) ---------- */

function Editorial({ slug }: { slug: CategorySlug }) {
  const { t, lang } = useT();
  const content = getCategoryContent(slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <section className="bg-crema-hundido border-t border-borde-card py-16">
      <Container className="flex flex-wrap gap-12 items-start">
        <div className="flex-[999_1_480px] min-w-0" lang="es">
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em]">{content.editorialTitle}</h2>
          {lang === "en" && <p className="mt-2 text-sm text-tinta-suave" lang="en">{t("cat.editorialNote")}</p>}
          <div className="mt-4 flex flex-col gap-3.5">
            {content.editorial.slice(0, 3).map((p, i) => <p key={i} className="text-base leading-[1.65] text-tinta-suave">{p}</p>)}
          </div>
        </div>
        <div className="flex-[1_1_380px] min-w-0">
          <h2 className="text-lg font-semibold mb-3">{t("cat.guideFaq")}</h2>
          <div lang="es">
            {content.faqs.map((f, i) => (
              <div key={`${slug}-${i}`} className="border-t border-borde-card">
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i} className="w-full py-4 flex gap-4 items-center justify-between text-left text-[15px] font-medium text-tinta cursor-pointer">
                  {f.question}
                  <ChevronDown size={16} className={cn("shrink-0 text-tinta-suave transition-transform", openFaq === i && "rotate-180")} />
                </button>
                {openFaq === i && <p className="pb-4 text-[15px] leading-relaxed text-tinta-suave">{f.answer}</p>}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
