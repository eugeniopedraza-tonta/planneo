"use client";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { PageHead } from "@/components/dashboard";

const BASE = "/panel/configuracion";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const pathname = usePathname();
  const tabs = [
    { href: BASE, label: t("cfg.contact") },
    { href: `${BASE}/visibilidad`, label: t("cfg.visibility") },
    { href: `${BASE}/cuenta`, label: t("cfg.account") },
  ];
  return (
    <>
      <PageHead title={t("cfg.title")} lead={t("cfg.lead")} />
      <nav aria-label={t("cfg.title")} className="-mt-2 mb-7 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-6 border-b border-borde-card overflow-x-auto [scrollbar-width:none]">
        {tabs.map((x) => {
          const on = pathname === x.href;
          return (
            <NextLink key={x.href} href={x.href} aria-current={on ? "page" : undefined} className={cn("shrink-0 min-h-11 inline-flex items-center border-b-2 text-[15px] transition-colors", on ? "border-cian-profundo text-tinta font-semibold" : "border-transparent text-tinta-suave hover:text-tinta font-medium")}>
              {x.label}
            </NextLink>
          );
        })}
      </nav>
      {children}
    </>
  );
}
