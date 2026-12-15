"use client";
import { useRef } from "react";
import { cn } from "@/lib/hooks";
import { inputClass } from "./ui";

const LENGTH = 6;

/** Código de 6 dígitos en casillas. Acepta pegar el código completo y avisa al llenarse. */
export function CodeInput({ value, onChange, onComplete, label, error, autoFocus }: { value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; label: string; error?: string; autoFocus?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const put = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    // Siempre se escribe en el primer hueco libre: el valor es una cadena continua.
    const at = Math.min(i, value.length);
    const next = (value.slice(0, at) + digits + value.slice(at + digits.length)).slice(0, LENGTH);
    onChange(next);
    refs.current[Math.min(at + digits.length, LENGTH - 1)]?.focus();
    if (next.length === LENGTH) onComplete?.(next);
  };

  return (
    <fieldset>
      <legend className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{label}</legend>
      <div className="flex gap-2" onPaste={(e) => { e.preventDefault(); put(0, e.clipboardData.getData("text")); }}>
        {Array.from({ length: LENGTH }, (_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={value[i] ?? ""}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`${label} ${i + 1}`}
            aria-invalid={!!error}
            autoFocus={autoFocus && i === 0}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              // Al escribir sobre una casilla llena el navegador entrega dos dígitos: cuenta el nuevo.
              const v = e.target.value.replace(/\D/g, "");
              put(i, value[i] && v.length === 2 ? v.replace(value[i], "") || v[0] : v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace") {
                e.preventDefault();
                const at = value[i] ? i : i - 1;
                if (at < 0) return;
                onChange(value.slice(0, at) + value.slice(at + 1));
                refs.current[at]?.focus();
              }
              if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
              if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
            }}
            className={cn(inputClass, "min-w-0 text-center text-xl font-semibold tabular-nums px-0 h-14 sm:h-16 rounded-[14px]", error && "border-peligro")}
          />
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] font-semibold text-peligro">{error}</p>}
    </fieldset>
  );
}
