"use client";
// Primitivas del sistema visual crema + cian.
import NextLink from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/hooks";
import { Check, Star } from "./icons";
import { useT } from "@/lib/i18n";

type Variant = "signal" | "primary" | "secondary" | "ghost" | "whatsapp" | "danger";

const VARIANTS: Record<Variant, string> = {
  // Cian: relleno con tinta encima (nunca texto blanco).
  signal: "bg-cian text-tinta hover:brightness-95 font-bold",
  // Cian profundo: el único botón con texto blanco.
  primary: "bg-cian-profundo text-white hover:bg-tinta font-semibold",
  secondary: "bg-superficie text-tinta border border-borde-input hover:bg-crema-hundido font-semibold",
  ghost: "bg-transparent text-tinta-suave hover:text-tinta hover:bg-crema-hundido font-medium",
  // Verde = solo WhatsApp. Texto #0B141A, nunca blanco.
  whatsapp: "bg-whatsapp text-whatsapp-tinta hover:brightness-95 font-bold",
  danger: "bg-superficie text-peligro border border-borde-card hover:bg-crema-hundido font-semibold",
};

const SIZES = {
  sm: "min-h-10 px-3.5 text-sm rounded-[12px] gap-1.5",
  md: "min-h-11 px-5 text-[15px] rounded-[14px] gap-2",
  lg: "min-h-14 px-7 text-base rounded-[16px] gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: keyof typeof SIZES = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap transition-[background,filter,color] duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
    VARIANTS[variant],
    SIZES[size],
    extra
  );
}

export function Button({ variant = "primary", size = "md", className, ...rest }: ComponentProps<"button"> & { variant?: Variant; size?: keyof typeof SIZES }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ variant = "primary", size = "md", className, ...rest }: ComponentProps<typeof NextLink> & { variant?: Variant; size?: keyof typeof SIZES }) {
  return <NextLink className={buttonClass(variant, size, className)} {...rest} />;
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-4 sm:px-8", className)}>{children}</div>;
}

export function Card({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cn("bg-superficie border border-borde-card rounded-[24px]", className)} {...rest}>
      {children}
    </div>
  );
}

export function VerifiedBadge({ small }: { small?: boolean }) {
  const { t } = useT();
  return (
    <span className={cn("inline-flex items-center gap-1.5 bg-cian-tinte text-tinta font-semibold rounded-full", small ? "text-xs px-2.5 py-1" : "text-[13px] px-3 py-1.5")}>
      <Check size={small ? 13 : 14} className="text-cian-profundo" strokeWidth={2.6} />
      {t("badge.verified")}
    </span>
  );
}

/** Pastilla de aviso neutral. El único naranja de cada pantalla es el punto del logo. */
export function NotePill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 bg-superficie/90 border border-borde-card text-tinta text-[13px] font-semibold px-3.5 py-1.5 rounded-full">
      <span className="size-[7px] rounded-full bg-cian-profundo" />
      {children}
    </span>
  );
}

export function Chip({ active, className, ...rest }: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "min-h-11 px-4 inline-flex items-center rounded-full text-sm border transition-colors cursor-pointer",
        active ? "bg-cian-tinte border-cian text-tinta font-semibold" : "bg-crema-hundido border-borde-card text-tinta-suave hover:text-tinta font-medium",
        className
      )}
      {...rest}
    />
  );
}

export function Stars({ value, size = 16, showValue, count }: { value: number; size?: number; showValue?: boolean; count?: number }) {
  const { t } = useT();
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={t("profile.stars", { n: value.toFixed(1) })} role="img">
      <span className="inline-flex text-tinta">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size} filled={value >= i - 0.25} half={value < i - 0.25 && value >= i - 0.75} />
        ))}
      </span>
      {showValue && <span className="text-sm font-semibold text-tinta">{value.toFixed(1)}</span>}
      {count !== undefined && <span className="text-sm text-tinta-suave">({count})</span>}
    </span>
  );
}

export function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[13px] font-semibold text-tinta-suave mb-1.5">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-tinta-suave">{hint}</p>}
      {error && (
        <p className="mt-1.5 text-xs font-semibold text-peligro" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full min-h-11 rounded-[8px] border border-borde-input bg-superficie px-3 py-2.5 text-[15px] text-tinta placeholder:text-tinta-suave/80 focus:outline-2 focus:outline-cian-profundo focus:outline-offset-1";

export function Toast({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div role="status" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[1200] bg-tinta text-white text-sm font-medium px-5 py-3.5 rounded-[14px] shadow-lg flex items-center gap-3 max-w-[calc(100vw-32px)]">
      <Check size={16} className="text-cian shrink-0" />
      <span>{children}</span>
      {onClose && (
        <button onClick={onClose} className="ml-2 text-white/70 hover:text-white cursor-pointer" aria-label="OK">
          ×
        </button>
      )}
    </div>
  );
}
