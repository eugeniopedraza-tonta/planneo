"use client";
import NextLink from "next/link";
import { CATEGORIES, EVENT_TYPES } from "@/lib/data/catalog";
import { FEATURED_IDS, GLOBE_PHOTOS } from "@/lib/data/providers";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { cn, useProviders } from "@/lib/hooks";
import { PhotoGlobe } from "@/components/photo-globe";
import { ProviderCard, SearchBar } from "@/components/catalog";
import { ButtonLink, Container, NotePill } from "@/components/ui";
import { ArrowRight } from "@/components/icons";

export function HomeView() {
  const { t, l } = useT();
  const providers = useProviders();
  // Si un destacado está en pausa, lo cubre el siguiente perfil verificado.
  const featuredIds = useStore((s) => s.featured) ?? FEATURED_IDS;
  const picked = featuredIds.map((id) => providers.find((p) => p.id === id)).filter((p) => !!p);
  const featured = [...picked, ...providers.filter((p) => p.verified && !featuredIds.includes(p.id))].slice(0, 4);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.slug, providers.filter((p) => p.category === c.slug).length]));

  return (
    <>
      {/* Hero: globo de fotos de eventos alrededor del titular */}
      <section className="relative overflow-x-clip">
        <PhotoGlobe photos={GLOBE_PHOTOS}>
          <NotePill>{t("home.badge")}</NotePill>
          <h1 className="mt-5 text-[34px] sm:text-[44px] lg:text-display font-bold tracking-[-0.035em] leading-[1.04] max-w-[760px] px-2">
            {t("home.title")}
          </h1>
          <p className="mt-4 max-w-[540px] text-base sm:text-lg text-tinta-suave leading-relaxed px-4">{t("home.lead")}</p>
          <p className="mt-4 text-[13px] text-tinta-suave hidden md:block" aria-hidden="true">
            {t("home.globeHint")}
          </p>
        </PhotoGlobe>
      </section>

      <Container className="relative z-[800] -mt-6">
        <div className="max-w-[1000px] mx-auto">
          <SearchBar />
        </div>
        <div className="flex flex-wrap gap-2.5 justify-center mt-6 mb-16">
          {[t("trust.noSignup"), t("trust.whatsapp"), t("trust.curated")].map((x) => (
            <span key={x} className="text-[13px] font-medium text-tinta-suave bg-crema-hundido px-3.5 py-2 rounded-full">
              {x}
            </span>
          ))}
        </div>
      </Container>

      {/* Categorías */}
      <section className="pb-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em]">{t("home.explore")}</h2>
              <p className="mt-2 text-base text-tinta-suave">{t("home.exploreLead")}</p>
            </div>
            <NextLink href="/catalogo" className="text-[15px] font-semibold text-cian-profundo hover:text-tinta inline-flex items-center gap-1.5 min-h-11">
              {t("home.seeAll")} <ArrowRight size={16} />
            </NextLink>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {CATEGORIES.map((c, i) => {
              // 9 categorías: en 2 columnas la última ocupa la fila completa para no quedar sola.
              const wide = i === CATEGORIES.length - 1 && CATEGORIES.length % 2 === 1;
              return (
              <NextLink key={c.slug} href={`/${c.slug}`} className={cn("group block bg-superficie border border-borde-card rounded-[18px] sm:rounded-[24px] overflow-hidden text-tinta hover:shadow-card transition-shadow", wide && "col-span-2 lg:col-span-1")}>
                <div className={cn("bg-crema-hundido overflow-hidden", wide ? "aspect-[21/8] lg:aspect-[16/10]" : "aspect-[16/10]")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.photo} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <div className="p-3.5 sm:p-5">
                  <h3 className="text-[15px] sm:text-lg font-semibold tracking-[-0.01em] leading-snug">{l(c.name)}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-tinta-suave line-clamp-2">
                    {c.subs.map((s) => l(s.name)).join(" · ")}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-cian-profundo">{t("cat.count", { n: counts[c.slug] })}</p>
                </div>
              </NextLink>
              );
            })}
          </div>
        </Container>
      </section>

      {/* No solo bodas */}
      <section className="bg-crema-hundido border-y border-borde-card py-16">
        <Container className="flex flex-wrap gap-10 items-center">
          <div className="flex-[1_1_360px] min-w-0">
            <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em]">{t("home.notJustWeddings")}</h2>
            <p className="mt-3 text-base sm:text-[17px] leading-relaxed text-tinta-suave">{t("home.notJustWeddingsLead")}</p>
          </div>
          <div className="flex-[1_1_420px] min-w-0 flex flex-wrap gap-2.5">
            {EVENT_TYPES.map((e) => (
              <NextLink key={e.slug} href={`/catalogo?evento=${e.slug}`} className="bg-superficie border border-borde-card text-tinta text-[15px] font-medium px-4.5 py-2.5 min-h-11 inline-flex items-center rounded-full hover:border-cian">
                {l(e.name)}
              </NextLink>
            ))}
          </div>
        </Container>
      </section>

      {/* Destacados */}
      <section className="py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em]">{t("home.featured")}</h2>
              <p className="mt-2 text-base text-tinta-suave">{t("home.featuredLead")}</p>
            </div>
          </div>
          {/* En móvil: fila deslizable con la siguiente tarjeta asomando; desde sm, cuadrícula. */}
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-4 -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0 [scrollbar-width:none]">
            {featured.map((p) => (
              <div key={p.id} className="w-[80%] shrink-0 snap-start sm:w-auto">
                <ProviderCard p={p} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="pb-20 scroll-mt-24">
        <Container>
          <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em] mb-8">{t("home.how")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(["1", "2", "3"] as const).map((n) => (
              <div key={n} className="bg-superficie border border-borde-card rounded-[24px] p-7">
                <span className="inline-grid place-items-center size-[34px] rounded-full bg-cian-tinte text-tinta text-[15px] font-bold">{n}</span>
                <h3 className="mt-4 text-lg font-semibold">{t(`home.step${n}.t`)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-tinta-suave">{t(`home.step${n}.d`)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA proveedores */}
      <section className="pb-20">
        <Container>
          <div className="bg-tinta rounded-[28px] px-7 py-10 sm:px-14 sm:py-13 flex flex-wrap gap-8 items-center">
            <div className="flex-[999_1_420px] min-w-0">
              <h2 className="text-[26px] sm:text-2xl font-bold tracking-[-0.02em] text-white">{t("home.ctaTitle")}</h2>
              <p className="mt-3 text-base sm:text-[17px] leading-relaxed text-[#C9D2D8] max-w-[560px]">{t("home.ctaLead")}</p>
            </div>
            <ButtonLink href="/para-proveedores" variant="signal" size="lg">
              {t("home.ctaButton")}
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
