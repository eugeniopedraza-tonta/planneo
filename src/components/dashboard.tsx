"use client";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { logout, useStore, type Role } from "@/lib/store";
import { LangToggle, Logo } from "./site-chrome";
import { Button, ButtonLink, Card, Container } from "./ui";
import { Logout } from "./icons";

const noopSubscribe = () => () => {};

export type NavItem = { href: string; label: string; icon: ReactNode; badge?: number };

export function DashboardShell({ role, nav, children, footer }: { role: Role; nav: NavItem[]; children: ReactNode; footer?: ReactNode }) {
  const { t } = useT();
  const pathname = usePathname();
  const router = useRouter();
  const session = useStore((s) => s.session);
  // La sesión vive en localStorage: no decidir el acceso hasta estar en el cliente.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  // En celular el menú es una fila deslizable: deja a la vista la sección activa.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const el = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && el) nav.scrollLeft = el.offsetLeft - nav.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2;
  }, [pathname, mounted]);

  const title = [...nav].reverse().find((n) => pathname.startsWith(n.href))?.label;
  useEffect(() => {
    if (title) document.title = `${title} · Planneo`;
  }, [title, pathname]);

  if (!mounted) return <div className="min-h-svh" />;

  if (!session || session.role !== role) {
    return (
      <div className="min-h-svh flex flex-col">
        <header className="border-b border-borde-card"><Container className="h-[62px] md:h-[76px] flex items-center"><Logo /></Container></header>
        <Container className="max-w-[480px] py-20">
          <Card className="p-8 text-center">
            <p className="text-base text-tinta-suave">{session ? t("auth.wrongRole") : t("auth.required")}</p>
            <ButtonLink href="/login" className="mt-6">{t("nav.login")}</ButtonLink>
          </Card>
        </Container>
      </div>
    );
  }

  const isActive = (href: string) => (href === nav[0].href ? pathname === href : pathname.startsWith(href));

  return (
    <div className="min-h-svh flex flex-col lg:flex-row">
      <aside className="lg:w-[260px] lg:shrink-0 lg:border-r border-b lg:border-b-0 border-borde-card bg-crema lg:sticky lg:top-0 lg:h-svh flex flex-col">
        <div className="h-[62px] lg:h-[76px] px-4 lg:px-6 flex items-center justify-between">
          <Logo size="sm" />
          <span className="lg:hidden flex items-center gap-1">
            <LangToggle />
            <button type="button" onClick={() => { logout(); router.push("/"); }} className="size-11 grid place-items-center text-tinta-suave hover:text-tinta cursor-pointer" aria-label={t("nav.logout")}>
              <Logout size={20} />
            </button>
          </span>
        </div>
        <nav ref={navRef} className="flex lg:flex-col gap-1 px-3 lg:px-4 pb-3 lg:pb-0 overflow-x-auto [scrollbar-width:none]" aria-label="Panel">
          {nav.map((n) => (
            <NextLink
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={cn(
                "shrink-0 flex items-center gap-3 min-h-11 px-3 rounded-[12px] text-[15px] font-medium transition-colors",
                isActive(n.href) ? "bg-cian-tinte text-tinta font-semibold" : "text-tinta-suave hover:text-tinta hover:bg-crema-hundido"
              )}
            >
              <span className={isActive(n.href) ? "text-cian-profundo" : ""}>{n.icon}</span>
              {n.label}
              {!!n.badge && <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-cian text-tinta text-xs font-bold grid place-items-center">{n.badge}</span>}
            </NextLink>
          ))}
        </nav>
        <div className="hidden lg:flex flex-col gap-3 mt-auto p-4 border-t border-borde-card">
          {footer}
          <LangToggle className="self-start" />
          <div className="text-[13px] text-tinta-suave truncate">{session.email}</div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="flex items-center gap-2 text-sm font-medium text-tinta-suave hover:text-tinta min-h-10 cursor-pointer"
          >
            <Logout size={18} />
            {t("nav.logout")}
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-8 lg:py-10">{children}</main>
    </div>
  );
}

export function PageHead({ title, lead, action }: { title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="text-[28px] sm:text-2xl font-bold tracking-[-0.02em]">{title}</h1>
        {lead && <p className="mt-2 text-[15px] text-tinta-suave max-w-[640px]">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

/** Barra de guardado: aparece abajo solo cuando hay cambios. Va dentro del <form>. */
export function SaveBar({ dirty, onDiscard, error }: { dirty: boolean; onDiscard: () => void; error?: string }) {
  const { t } = useT();
  if (!dirty) return null;
  return (
    <div className="ex-pop sticky bottom-4 z-30 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[18px] border border-borde-card bg-superficie p-3 pl-5 shadow-card">
      <p role="status" className={cn("flex-1 min-w-[170px] text-sm font-medium", error ? "text-peligro" : "text-tinta")}>{error ?? t("pf.unsaved")}</p>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onDiscard}>{t("pf.discard")}</Button>
        <Button type="submit">{t("panel.save")}</Button>
      </div>
    </div>
  );
}

/** Pestañas de configuración (proveedor y admin). Cada una es su propia página. */
export function SettingsTabs({ label, tabs }: { label: string; tabs: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    const el = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && el) nav.scrollLeft = el.offsetLeft - nav.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2;
  }, [pathname]);
  return (
    <nav ref={ref} aria-label={label} className="-mt-2 mb-7 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-6 border-b border-borde-card overflow-x-auto [scrollbar-width:none]">
      {tabs.map((x) => {
        const on = pathname === x.href;
        return (
          <NextLink key={x.href} href={x.href} aria-current={on ? "page" : undefined} className={cn("shrink-0 min-h-11 inline-flex items-center border-b-2 text-[15px] transition-colors", on ? "border-cian-profundo text-tinta font-semibold" : "border-transparent text-tinta-suave hover:text-tinta font-medium")}>
            {x.label}
          </NextLink>
        );
      })}
    </nav>
  );
}

export function StatCard({ label, value, delta, note }: { label: string; value: string | number; delta?: number; note?: string }) {
  const { t } = useT();
  return (
    <Card className="p-5 rounded-[20px]">
      <p className="text-[13px] font-semibold text-tinta-suave">{label}</p>
      <p className="mt-2 text-[28px] font-bold tracking-[-0.02em] tabular-nums">{value}</p>
      {delta !== undefined && (
        <p className={cn("mt-1 text-[13px] font-semibold", delta >= 0 ? "text-cian-profundo" : "text-peligro")}>
          {delta >= 0 ? "+" : ""}
          {delta}% <span className="font-normal text-tinta-suave">{t("panel.vsLast")}</span>
        </p>
      )}
      {note && <p className="mt-1 text-[13px] text-tinta-suave">{note}</p>}
    </Card>
  );
}

/** Barras simples en SVG: una serie, etiquetas directas en la última barra y eje de semanas. */
export function BarChart({ data, valueKey, label }: { data: { week: string; [k: string]: string | number }[]; valueKey: string; label: string }) {
  const max = Math.max(...data.map((d) => Number(d[valueKey])));
  const [hover, setHover] = useState<number | null>(null);
  return (
    <figure>
      <figcaption className="sr-only">{label}</figcaption>
      <div className="flex items-end gap-2 sm:gap-3 h-[180px]" role="list">
        {data.map((d, i) => {
          const v = Number(d[valueKey]);
          const last = i === data.length - 1;
          const show = last || hover === i;
          return (
            <div key={d.week} role="listitem" aria-label={`${d.week}: ${v}`} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <span className={cn("text-xs font-semibold tabular-nums transition-opacity", show ? "opacity-100" : "opacity-0")}>{v}</span>
              <span className={cn("w-full max-w-[44px] rounded-t-[6px] transition-colors", last ? "bg-cian" : hover === i ? "bg-cian/70" : "bg-cian-tinte")} style={{ height: `${(v / max) * 100}%`, minHeight: 4 }} />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3 border-t border-borde-card pt-2">
        {data.map((d, i) => (
          <span key={d.week} className={cn("flex-1 min-w-0 flex justify-center whitespace-nowrap text-xs text-tinta-suave", (data.length - i) % 2 === 0 && "max-sm:invisible")}>{d.week}</span>
        ))}
      </div>
    </figure>
  );
}
