"use client";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { logout, setLang, useStore } from "@/lib/store";
import { cn } from "@/lib/hooks";
import { ButtonLink, Container } from "./ui";
import { Heart, Menu, X } from "./icons";

export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <NextLink href="/" className={cn("font-bold tracking-[-0.02em] text-tinta inline-flex items-end gap-[3px]", size === "md" ? "text-2xl" : "text-[21px]")}>
      Planneo
      {/* El punto naranja del logo es el único naranja de cada pantalla. */}
      <span className="size-[7px] rounded-full bg-naranja mb-[7px]" aria-hidden="true" />
    </NextLink>
  );
}

export function LangToggle({ className, onPick }: { className?: string; onPick?: () => void }) {
  const { lang, t } = useT();
  return (
    <div role="group" aria-label={t("nav.lang")} className={cn("inline-flex items-center rounded-full border border-borde-card bg-superficie p-0.5 text-[13px] font-semibold", className)}>
      {(["es", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => {
            setLang(l);
            onPick?.();
          }}
          aria-pressed={lang === l}
          className={cn("min-w-10 min-h-9 px-2.5 rounded-full uppercase cursor-pointer transition-colors", lang === l ? "bg-tinta text-white" : "text-tinta-suave hover:text-tinta")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t } = useT();
  const pathname = usePathname();
  const router = useRouter();
  const session = useStore((s) => s.session);
  const favCount = useStore((s) => s.favorites.length);
  const [open, setOpen] = useState(false);

  // Cierra el menú móvil al navegar (ajuste durante el render, sin efecto).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const nav = [
    { href: "/catalogo", label: t("nav.catalog") },
    { href: "/#como-funciona", label: t("nav.how") },
    { href: "/para-proveedores", label: t("nav.forProviders") },
  ];
  const isActive = (href: string) => href !== "/#como-funciona" && pathname.startsWith(href);
  const dashHref = session?.role === "admin" ? "/admin" : "/panel";

  return (
    <header className="sticky top-0 z-[900] border-b border-borde-card bg-crema/95 backdrop-blur">
      <Container className="h-[62px] md:h-[76px] flex items-center gap-6 lg:gap-10">
        <Logo />
        <nav className="hidden lg:flex gap-7 text-[15px] font-medium" aria-label="Principal">
          {nav.map((n) => (
            <NextLink key={n.href} href={n.href} className={cn("py-2.5 border-b-2 transition-colors", isActive(n.href) ? "text-tinta border-cian" : "text-tinta-suave border-transparent hover:text-tinta")}>
              {n.label}
            </NextLink>
          ))}
        </nav>
        <div className="grow" />
        <div className="hidden lg:flex items-center gap-2">
          <LangToggle />
          <NextLink href="/favoritos" className="relative inline-flex items-center justify-center size-11 rounded-full text-tinta-suave hover:text-tinta hover:bg-crema-hundido" aria-label={t("nav.favorites")}>
            <Heart size={20} />
            {favCount > 0 && <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-cian text-tinta text-xs font-bold grid place-items-center">{favCount}</span>}
          </NextLink>
          {session ? (
            <>
              <ButtonLink href={dashHref} variant="secondary">{session.role === "admin" ? t("nav.admin") : t("nav.panel")}</ButtonLink>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="text-[15px] font-medium text-tinta-suave hover:text-tinta px-2 min-h-11 cursor-pointer"
              >
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <>
              <NextLink href="/login" className="text-[15px] font-medium text-tinta-suave hover:text-tinta px-2 py-3">
                {t("nav.login")}
              </NextLink>
              <ButtonLink href="/registrarme">{t("nav.publish")}</ButtonLink>
            </>
          )}
        </div>
        <div className="lg:hidden flex items-center gap-1">
          <NextLink href="/favoritos" className="relative inline-flex items-center justify-center size-11 text-tinta" aria-label={t("nav.favorites")}>
            <Heart size={22} />
            {favCount > 0 && <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cian text-tinta text-xs font-bold grid place-items-center">{favCount}</span>}
          </NextLink>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? t("nav.close") : t("nav.menu")} className="inline-flex items-center justify-center size-11 text-tinta cursor-pointer">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </Container>
      {open && (
        <div className="lg:hidden border-t border-borde-card bg-crema">
          <Container className="py-4 flex flex-col gap-1">
            {nav.map((n) => (
              <NextLink key={n.href} href={n.href} className="py-3 text-base font-medium text-tinta">
                {n.label}
              </NextLink>
            ))}
            <div className="h-px bg-borde-card my-2" />
            {session ? (
              <>
                <NextLink href={dashHref} className="py-3 text-base font-medium text-tinta">
                  {session.role === "admin" ? t("nav.admin") : t("nav.panel")}
                </NextLink>
                <button type="button" onClick={() => { logout(); router.push("/"); }} className="py-3 text-left text-base font-medium text-tinta-suave cursor-pointer">
                  {t("nav.logout")}
                </button>
              </>
            ) : (
              <>
                <NextLink href="/login" className="py-3 text-base font-medium text-tinta">{t("nav.login")}</NextLink>
                <ButtonLink href="/registrarme" className="mt-2">{t("nav.publish")}</ButtonLink>
              </>
            )}
            <LangToggle className="mt-4 self-start" onPick={() => setOpen(false)} />
          </Container>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t } = useT();
  return (
    <footer className="border-t border-borde-card py-10 mt-auto">
      <Container className="flex flex-wrap gap-6 items-center justify-between">
        <span className="text-[15px] font-bold text-tinta">Planneo</span>
        <nav className="flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-label="Pie de página">
          <NextLink href="/catalogo" className="text-tinta-suave hover:text-tinta py-2.5">{t("nav.catalog")}</NextLink>
          <NextLink href="/para-proveedores" className="text-tinta-suave hover:text-tinta py-2.5">{t("nav.forProviders")}</NextLink>
          <NextLink href="/terminos" className="text-tinta-suave hover:text-tinta py-2.5">{t("footer.terms")}</NextLink>
          <NextLink href="/privacidad" className="text-tinta-suave hover:text-tinta py-2.5">{t("footer.privacy")}</NextLink>
        </nav>
        <div className="text-sm text-tinta-suave text-right">
          <p>{t("footer.city")}</p>
          <p className="text-xs mt-1">{t("footer.demo")}</p>
        </div>
      </Container>
    </footer>
  );
}

/** Mantiene <html lang> sincronizado con el idioma elegido. */
export function HtmlLang() {
  const { lang } = useT();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
