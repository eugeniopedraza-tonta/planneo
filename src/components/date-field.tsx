"use client";
import { useEffect, useRef, useState } from "react";
import { fromDMY, toDMY } from "@/lib/date";
import { cn, useToday } from "@/lib/hooks";
import { DAY_NAMES, formatDate, monthName, useT } from "@/lib/i18n";
import { inputClass } from "./ui";
import { Calendar, ChevronLeft, ChevronRight } from "./icons";

/**
 * Fecha siempre en dd/mm/aaaa. El campo nativo usa el idioma del navegador, no el del sitio.
 * Se puede escribir o elegir en el calendario. No acepta fechas anteriores a `min` (por defecto, hoy).
 */
export function DateField({ id, value, onChange, min, bare, align = "left", invalid }: { id: string; value: string; onChange: (iso: string) => void; min?: string; bare?: boolean; align?: "left" | "right"; invalid?: boolean }) {
  const { t, lang } = useT();
  const today = useToday();
  const floor = min ?? today ?? "";
  const [text, setText] = useState(toDMY(value));
  const [seen, setSeen] = useState(value);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  if (seen !== value) {
    setSeen(value);
    if (value || !text || fromDMY(text)) setText(toDMY(value));
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const type = (raw: string) => {
    const d = raw.replace(/\D/g, "").slice(0, 8);
    const next = [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
    setText(next);
    const iso = fromDMY(next);
    const ok = iso && iso >= floor ? iso : "";
    if (ok !== value) {
      setSeen(ok);
      onChange(ok);
    }
  };
  const bad = text.length === 10 && !value;

  return (
    <div ref={root} className="relative">
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder={t("date.placeholder")}
          value={text}
          aria-invalid={bad || invalid}
          onChange={(e) => type(e.target.value)}
          onBlur={() => !value && !bad && setText("")}
          className={bare ? "w-full bg-transparent border-0 outline-none text-base text-tinta min-h-7 pr-8 placeholder:text-tinta-suave focus-visible:outline-none" : cn(inputClass, "pr-11 tabular-nums", (bad || invalid) && "border-peligro")}
        />
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t("date.open")} className={cn("absolute grid place-items-center text-tinta-suave hover:text-tinta cursor-pointer", bare ? "right-0 -top-2 size-11 -mr-2" : "right-0 inset-y-0 w-11")}>
          <Calendar size={18} />
        </button>
      </div>
      {bad && !bare && <p role="alert" className="mt-1.5 text-xs font-semibold text-peligro">{t("date.invalid")}</p>}
      {open && (
        <div className={cn("ex-pop absolute top-[calc(100%+8px)] z-50 w-[292px] rounded-[16px] border border-borde-card bg-superficie p-3 shadow-card", align === "right" ? "right-0" : "left-0")}>
          <MiniCalendar
            lang={lang}
            value={value}
            floor={floor}
            onPick={(iso) => {
              setText(toDMY(iso));
              setSeen(iso);
              onChange(iso);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

function MiniCalendar({ lang, value, floor, onPick }: { lang: "es" | "en"; value: string; floor: string; onPick: (iso: string) => void }) {
  const { t } = useT();
  const [ym, setYm] = useState((value || floor).slice(0, 7));
  const [y, m] = ym.split("-").map(Number);
  const move = (n: number) => setYm(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const nav = "size-10 grid place-items-center rounded-full hover:bg-crema-hundido disabled:opacity-30 cursor-pointer disabled:cursor-default";
  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" disabled={ym <= floor.slice(0, 7)} onClick={() => move(-1)} className={nav} aria-label={t("profile.prevMonth")}><ChevronLeft size={18} /></button>
        <span className="text-[15px] font-semibold capitalize" aria-live="polite">{monthName(lang, m - 1)} {y}</span>
        <button type="button" onClick={() => move(1)} className={nav} aria-label={t("profile.nextMonth")}><ChevronRight size={18} /></button>
      </div>
      <div className="mt-1 grid grid-cols-7 text-center">
        {DAY_NAMES[lang].map((d) => <span key={d} className="py-1 text-xs font-semibold text-tinta-suave">{d[0]}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${ym}-${String(i + 1).padStart(2, "0")}`;
          const on = iso === value;
          return (
            <button key={iso} type="button" disabled={iso < floor} aria-pressed={on} aria-label={formatDate(lang, iso)} onClick={() => onPick(iso)} className={cn("h-9 rounded-full text-sm tabular-nums cursor-pointer disabled:text-tinta-suave/50 disabled:cursor-default", on ? "bg-cian-profundo text-white font-semibold" : "enabled:hover:bg-cian-tinte")}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </>
  );
}
