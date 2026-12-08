"use client";
/**
 * Muestra de audio para proveedores de música.
 * En reposo es un botón de "Escuchar muestra"; al reproducir, la etiqueta se convierte en la forma de onda real del audio
 * (picos calculados con Web Audio), que se va llenando con el progreso, reacciona al volumen en vivo cerca del cabezal
 * y permite saltar a un punto con clic o con flechas.
 */
import { useEffect, useRef, useState } from "react";
import type { AudioClip } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";

const BARS = 64;
const peaksCache = new Map<string, Promise<number[]>>();

/** Picos RMS normalizados (0.12–1) por segmento, cacheados por URL. */
function loadPeaks(src: string): Promise<number[]> {
  let p = peaksCache.get(src);
  if (!p) {
    p = (async () => {
      const buf = await (await fetch(src)).arrayBuffer();
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      try {
        const audio = await ctx.decodeAudioData(buf);
        const data = audio.getChannelData(0);
        const step = Math.floor(data.length / BARS);
        const raw = Array.from({ length: BARS }, (_, i) => {
          let sum = 0;
          for (let j = i * step; j < (i + 1) * step; j += 16) sum += data[j] * data[j];
          return Math.sqrt(sum / (step / 16));
        });
        const max = Math.max(...raw, 1e-6);
        return raw.map((v) => 0.12 + 0.88 * Math.pow(v / max, 0.8));
      } finally {
        ctx.close();
      }
    })();
    peaksCache.set(src, p);
    p.catch(() => peaksCache.delete(src));
  }
  return p;
}

const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

export function AudioSnippet({ clip, className }: { clip: AudioClip; className?: string }) {
  const { t, l } = useT();
  const audioRef = useRef<HTMLAudioElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const graph = useRef<{ ctx: AudioContext; analyser: AnalyserNode; data: Uint8Array<ArrayBuffer> } | null>(null);
  const raf = useRef(0);
  const [peaks, setPeaks] = useState<number[] | null>(null);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState(false); // ya empezó: muestra la onda aunque esté en pausa
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let alive = true;
    loadPeaks(clip.src).then((p) => alive && setPeaks(p)).catch(() => alive && setPeaks(Array.from({ length: BARS }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i * 0.7)))));
    return () => {
      alive = false;
    };
  }, [clip.src]);

  // Solo un audio a la vez en toda la página.
  useEffect(() => {
    const onOther = (e: Event) => (e as CustomEvent<string>).detail !== clip.id && audioRef.current?.pause();
    window.addEventListener("planneo-audio", onOther);
    return () => window.removeEventListener("planneo-audio", onOther);
  }, [clip.id]);

  // Bucle de progreso y nivel en vivo mientras suena.
  const startLoop = () => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      const a = audioRef.current;
      if (!a) return;
      setTime(a.currentTime);
      const g = graph.current;
      const bars = barsRef.current;
      if (g && bars && a.duration) {
        g.analyser.getByteFrequencyData(g.data);
        let sum = 0;
        for (let i = 0; i < g.data.length; i++) sum += g.data[i];
        const level = sum / g.data.length / 255;
        const head = Math.floor((a.currentTime / a.duration) * BARS);
        for (let i = 0; i < bars.children.length; i++) {
          const d = Math.abs(i - head);
          const boost = d < 4 ? 1 + level * 0.9 * (1 - d / 4) : 1;
          (bars.children[i] as HTMLElement).style.transform = `scaleY(${boost.toFixed(3)})`;
        }
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const resetBars = () => {
    const bars = barsRef.current;
    if (bars) for (const b of Array.from(bars.children)) (b as HTMLElement).style.transform = "";
  };

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    graph.current?.ctx.close();
  }, []);

  const ensureGraph = () => {
    if (graph.current || !audioRef.current) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const srcNode = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      srcNode.connect(analyser);
      analyser.connect(ctx.destination);
      graph.current = { ctx, analyser, data: new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount)) };
    } catch {
      /* sin analizador: la onda sigue funcionando, solo sin reacción en vivo */
    }
  };

  const toggle = async () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      ensureGraph();
      await graph.current?.ctx.resume();
      window.dispatchEvent(new CustomEvent("planneo-audio", { detail: clip.id }));
      a.play().catch(() => {});
    } else a.pause();
  };

  const seekTo = (ratio: number) => {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    a.currentTime = Math.min(Math.max(ratio, 0), 0.999) * a.duration;
    setTime(a.currentTime);
  };

  const progress = duration ? time / duration : 0;

  return (
    <div className={cn("flex items-center gap-3 sm:gap-4 bg-superficie border border-borde-card rounded-full p-2 pr-5 min-h-16", className)}>
      <audio
        ref={audioRef}
        src={clip.src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => {
          setPlaying(true);
          setActive(true);
          startLoop();
        }}
        onPause={() => {
          setPlaying(false);
          cancelAnimationFrame(raf.current);
          resetBars();
        }}
        onEnded={() => {
          setActive(false);
          setTime(0);
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `${t("audio.pause")}: ${l(clip.title)}` : `${t("audio.play")}: ${l(clip.title)}`}
        className="shrink-0 size-12 rounded-full bg-cian-profundo text-white grid place-items-center cursor-pointer hover:bg-tinta transition-colors"
      >
        {playing ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="translate-x-[1px]"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
        )}
      </button>

      <div className="relative flex-1 min-w-0 h-11">
        {/* Reposo: título y duración. */}
        <div className={cn("absolute inset-0 flex flex-col justify-center transition-all duration-300", active ? "opacity-0 -translate-y-1 pointer-events-none" : "opacity-100")} aria-hidden={active}>
          <span className="text-[15px] font-semibold text-tinta truncate">{l(clip.title)}</span>
          <span className="text-[13px] text-tinta-suave">
            {t("audio.play")} · {fmt(duration)}
          </span>
        </div>
        {/* Reproduciendo: forma de onda que crece desde el centro, con progreso y búsqueda. */}
        <div
          role="slider"
          tabIndex={active ? 0 : -1}
          aria-label={t("audio.seek")}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${fmt(time)} / ${fmt(duration)}`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seekTo((e.clientX - r.left) / r.width);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") seekTo(progress + 0.05);
            if (e.key === "ArrowLeft") seekTo(progress - 0.05);
          }}
          className={cn("absolute inset-0 cursor-pointer", !active && "pointer-events-none")}
        >
          <div ref={barsRef} className="h-full flex items-center gap-[2px]">
            {(peaks ?? Array.from({ length: BARS }, () => 0.15)).map((v, i) => (
              <span
                key={i}
                className={cn("flex-1 min-w-[2px] rounded-full origin-center transition-[height,background-color] ease-[cubic-bezier(0.22,1,0.36,1)]", i / BARS < progress ? "bg-cian-profundo" : "bg-borde-input/45")}
                style={{ height: active ? `${Math.max(v * 100, 8)}%` : "0%", transitionDuration: active ? `${380 + (i % 12) * 25}ms` : "220ms", transitionDelay: active ? `${Math.min(i, 40) * 6}ms` : "0ms" }}
              />
            ))}
          </div>
        </div>
      </div>

      <span className={cn("shrink-0 text-[13px] tabular-nums text-tinta-suave transition-opacity", active ? "opacity-100" : "opacity-0 sm:opacity-100")}>
        {active ? fmt(time) : fmt(duration)}
      </span>
    </div>
  );
}
