"use client";
import { useT } from "@/lib/i18n";
import { Button, ButtonLink, Container, inputClass } from "./ui";
import { cn } from "@/lib/hooks";
import { Search } from "./icons";

export function NotFoundView() {
  const { t } = useT();
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-[640px] text-center">
        <h1 className="text-[32px] sm:text-3xl font-bold tracking-[-0.03em]">{t("nf.title")}</h1>
        <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-tinta-suave">{t("nf.lead")}</p>
        <form action="/catalogo" role="search" className="mt-8 flex gap-2">
          <input name="q" aria-label={t("search.what")} placeholder={t("search.placeholder")} className={cn(inputClass, "min-w-0")} />
          <Button type="submit" variant="signal"><Search size={17} /> {t("search.button")}</Button>
        </form>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/catalogo">{t("home.seeAll")}</ButtonLink>
          <ButtonLink href="/" variant="secondary">{t("reg.goHome")}</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
