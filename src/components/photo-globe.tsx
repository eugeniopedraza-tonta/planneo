"use client";
/**
 * Globo de fotos del hero. Mecánica portada de la referencia Details "Ramp" (ramp.design, ID 9081ca92…):
 * - Puntos Fibonacci sobre una esfera, rotados con cuaterniones y proyectados a botones DOM.
 * - Profundidad → opacidad 0.38–1, z-index 200–780 y blur suave en las fotos traseras; el texto central vive encima (z 900) y las fotos que pasan detrás se desvanecen.
 * - Rotación idle en Y (vuelta completa en 56 s) que se pausa fuera de pantalla, con la pestaña oculta o con el lightbox.
 * - Arrastre con inercia (umbral 6 px mouse / 10 px touch), rueda que inyecta velocidad angular.
 * - Clic: la foto gira al frente (smoothstep quíntico) y se expande a un lightbox con pie de foto.
 * Fuente: source-brief.md · 7cbb97b9….js líneas 979-1049, 1557-1618, 1619-1670, 1691-1798, 1808-1884, 1893-2057.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/lib/i18n";
import type { L } from "@/lib/data/catalog";
import { ChevronLeft, ChevronRight, X } from "./icons";

type V3 = { x: number; y: number; z: number };
type Q = { x: number; y: number; z: number; w: number };
export type GlobePhoto = { src: string; w: number; h: number; caption: L };

const IDLE_SPEED = (2 * Math.PI) / 56000; // rad/ms
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const len = (v: V3) => Math.hypot(v.x, v.y, v.z);
const normQ = (q: Q): Q => {
  const n = Math.hypot(q.x, q.y, q.z, q.w) || 1;
  return { x: q.x / n, y: q.y / n, z: q.z / n, w: q.w / n };
};
const normV = (v: V3): V3 => {
  const n = len(v) || 1;
  return { x: v.x / n, y: v.y / n, z: v.z / n };
};
// Producto de cuaterniones (a ∘ b)
const mul = (a: Q, b: Q): Q =>
  normQ({
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  });
const axisAngle = (axis: V3, angle: number): Q => {
  const r = normV(axis);
  const s = Math.sin(angle / 2);
  return normQ({ x: r.x * s, y: r.y * s, z: r.z * s, w: Math.cos(angle / 2) });
};
const rotate = (v: V3, q0: Q): V3 => {
  const r = normQ(q0);
  const n = 2 * (r.y * v.z - r.z * v.y);
  const i = 2 * (r.z * v.x - r.x * v.z);
  const a = 2 * (r.x * v.y - r.y * v.x);
  return { x: v.x + r.w * n + (r.y * a - r.z * i), y: v.y + r.w * i + (r.z * n - r.x * a), z: v.z + r.w * a + (r.x * i - r.y * n) };
};
// Cuaternión que lleva el vector e al vector t
const between = (e: V3, t: V3): Q => {
  const r = normV(e);
  const n = normV(t);
  const d = clamp(r.x * n.x + r.y * n.y + r.z * n.z, -1, 1);
  if (d > 1 - 1e-8) return { x: 0, y: 0, z: 0, w: 1 };
  if (d < -1 + 1e-8) return axisAngle(Math.abs(r.x) < 0.8 ? { x: 0, y: r.z, z: -r.y } : { x: -r.z, y: 0, z: r.x }, Math.PI);
  return normQ({ x: r.y * n.z - r.z * n.y, y: r.z * n.x - r.x * n.z, z: r.x * n.y - r.y * n.x, w: 1 + d });
};
const slerp = (a: Q, b0: Q, t: number): Q => {
  let b = b0;
  let d = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
  if (d < 0) {
    d = -d;
    b = { x: -b.x, y: -b.y, z: -b.z, w: -b.w };
  }
  if (d > 0.9995) return normQ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, w: a.w + (b.w - a.w) * t });
  const th = Math.acos(clamp(d, -1, 1));
  const s = Math.sin(th);
  const k0 = Math.sin((1 - t) * th) / s;
  const k1 = Math.sin(t * th) / s;
  return normQ({ x: a.x * k0 + b.x * k1, y: a.y * k0 + b.y * k1, z: a.z * k0 + b.z * k1, w: a.w * k0 + b.w * k1 });
};
const fibonacci = (n: number): V3[] => {
  const g = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    return { x: Math.cos(i * g) * r, y, z: Math.sin(i * g) * r };
  });
};
const quintic = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const expandEase = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const COMPACT_MQ = "(max-width: 760px), (orientation: landscape) and (max-height: 500px)";

type Drag = {
  id: number;
  type: string;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  committed: boolean;
  samples: (V3 & { time: number })[];
  hasSample: boolean;
};
type Align = { index: number; from: Q; to: Q; start: number; duration: number; handedOff: boolean };
type Open = { index: number; rect: DOMRect };

/** Reloj para animaciones disparadas por eventos (fuera del render). */
const nowMs = () => performance.now();

export function PhotoGlobe({ photos, children }: { photos: GlobePhoto[]; children: ReactNode }) {
  const { t, l } = useT();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [compact, setCompact] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [open, setOpen] = useState<Open | null>(null);

  // Escritorio 17 fotos; compacto 10 muestreadas de forma pareja.
  const list = compact ? Array.from({ length: 10 }, (_, i) => photos[Math.round((i * (photos.length - 1)) / 9)]) : photos;
  const points = useRef<V3[]>(fibonacci(list.length));

  const q = useRef<Q>(axisAngle({ x: 1, y: 0, z: 0 }, -0.07));
  const dims = useRef({ width: 0, rx: 0, ry: 0, rz: 0, offY: 0 });
  const vel = useRef<V3>({ x: 0, y: 0, z: 0 });
  const inertia = useRef(false);
  const inputType = useRef("mouse");
  const idle = useRef(0);
  const resumeAt = useRef(0);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const align = useRef<Align | null>(null);
  const paused = useRef(false); // lightbox abierto
  const visible = useRef(false);
  const frontIdx = useRef(0);
  const rafId = useRef(0);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    points.current = fibonacci(list.length);
    cardRefs.current.length = list.length;
  }, [list.length]);

  useLayoutEffect(() => {
    const mq = window.matchMedia(COMPACT_MQ);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const upd = () => {
      setCompact(mq.matches);
      setReduced(rm.matches);
    };
    upd();
    mq.addEventListener("change", upd);
    rm.addEventListener("change", upd);
    return () => {
      mq.removeEventListener("change", upd);
      rm.removeEventListener("change", upd);
    };
  }, []);

  // Proyección y estilos por tarjeta.
  const render = useCallback(() => {
    const { rx, ry, rz, offY } = dims.current;
    if (rx <= 0 || ry <= 0 || rz <= 0) return;
    const cam = 3.6 * rz;
    const cardW = cardRefs.current[0]?.offsetWidth ?? 160;
    const maxBlur = clamp(0.028 * cardW, 2, 4.5);
    let bestZ = -Infinity;
    let best = 0;
    points.current.forEach((pt, i) => {
      const el = cardRefs.current[i];
      if (!el) return;
      const r = rotate(pt, q.current);
      const x = r.x * rx;
      const y = r.y * ry;
      const z = r.z * rz;
      const k = cam / Math.max(cam - z, 1.6 * rz);
      const px = x * k;
      const py = -y * k + offY;
      const c = clamp((z / rz + 1) / 2, 0, 1);
      const u = clamp((c - 0.12) / 0.44, 0, 1);
      const d = clamp((0.56 - c) / 0.56, 0, 1);
      const blur = d * d * (3 - 2 * d) * maxBlur;
      el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      // Zona del titular: las fotos que pasan detrás del texto se desvanecen para que se lea.
      const ex = px / (dims.current.width * 0.3);
      const ey = (py - offY) / (ry * 0.62);
      const e = clamp((Math.sqrt(ex * ex + ey * ey) - 0.7) / 0.55, 0, 1);
      const safe = 0.14 + 0.86 * e * e * (3 - 2 * e);
      el.style.opacity = ((0.38 + u * u * (3 - 2 * u) * 0.62) * safe).toFixed(3);
      el.style.filter = blur >= 0.45 ? `blur(${blur.toFixed(2)}px)` : "none";
      el.style.zIndex = String(Math.round(200 + 580 * c));
      el.style.pointerEvents = paused.current ? "none" : "auto";
      el.toggleAttribute("data-front", z > 0.12 * rz);
      if (z > bestZ) {
        bestZ = z;
        best = i;
      }
    });
    if (!stageRef.current?.contains(document.activeElement)) frontIdx.current = best;
    cardRefs.current.forEach((el, i) => el && (el.tabIndex = i === frontIdx.current ? 0 : -1));
  }, []);

  // Medidas: radios a partir del escenario y del tamaño de tarjeta.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const s = stage.getBoundingClientRect();
      const isCompact = window.matchMedia(COMPACT_MQ).matches;
      const l0 = cardRefs.current[0]?.offsetWidth ?? clamp(s.width * (isCompact ? 0.345 : 0.15), 108, 216);
      const gap = isCompact ? clamp(0.045 * l0, 6, 14) : clamp(0.08 * l0, 10, 18);
      const halfW = Math.max((s.width - l0 - 2 * gap) / 2, 1);
      const maxH = Math.max(...cardRefs.current.map((e) => e?.offsetHeight ?? 0), l0);
      const p = clamp(s.height * (isCompact ? 0.016 : 0.022), isCompact ? 8 : 12, isCompact ? 14 : 18);
      const g = clamp(s.height * (isCompact ? 0.012 : 0.018), isCompact ? 6 : 10, isCompact ? 12 : 16);
      const halfH = Math.max((s.height - maxH - p - g) / 2, 1);
      const w = 3.6 / Math.sqrt(11.96);
      const rx = halfW / w;
      const ry = halfH / w;
      dims.current = { width: s.width, rx, ry, rz: Math.sqrt(rx * ry), offY: (p - g) / 2 };
      render();
    };
    measure();
    let raf = 0;
    const onResize = () => {
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), measure()));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [render, compact]);

  // Bucle de animación: alineación → inercia → idle.
  const openPhoto = (index: number) => {
    const el = cardRefs.current[index]?.firstElementChild as HTMLElement | null;
    if (!el) return;
    setOpen({ index, rect: el.getBoundingClientRect() });
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let last = performance.now();
    let running = false;
    const shouldRun = () => !!drag.current || !!align.current || (!document.hidden && !paused.current && visible.current && (inertia.current || !reduced));

    const frame = (now: number) => {
      if (!shouldRun()) {
        running = false;
        render();
        return;
      }
      const dt = Math.min(Math.max(now - last, 0), 80);
      last = now;
      const a = align.current;
      if (drag.current) {
        // la rotación la aplica el pointermove
      } else if (a) {
        const r = clamp((now - a.start) / a.duration, 0, 1);
        q.current = slerp(a.from, a.to, quintic(r));
        const z = rotate(points.current[a.index], q.current).z;
        if (!a.handedOff && z >= 0.72) {
          a.handedOff = true;
          openPhoto(a.index);
        }
        if (r >= 1) align.current = null;
      } else if (inertia.current) {
        const tau = inputType.current === "touch" ? 1050 : 900;
        const e = Math.exp(-dt / tau);
        const sp = len(vel.current);
        if (sp > 0) q.current = mul(axisAngle(vel.current, tau * (1 - e) * sp), q.current);
        vel.current = { x: vel.current.x * e, y: vel.current.y * e, z: vel.current.z * e };
        if (len(vel.current) <= 25e-6) {
          inertia.current = false;
          vel.current = { x: 0, y: 0, z: 0 };
          idle.current = 0;
          resumeAt.current = now + 900;
        }
      } else if (!reduced) {
        if (now >= resumeAt.current) idle.current += (1 - idle.current) * (1 - Math.exp(-dt / 420));
        const ang = dt * IDLE_SPEED * idle.current;
        if (ang > 0) q.current = mul(axisAngle({ x: 0, y: 1, z: 0 }, ang), q.current);
      }
      render();
      rafId.current = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || !shouldRun()) return;
      running = true;
      last = performance.now();
      rafId.current = requestAnimationFrame(frame);
    };
    kick.current = start;

    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting && entry.intersectionRatio >= 0.04;
      if (visible.current) start();
    }, { threshold: [0, 0.04, 0.2] });
    io.observe(stage);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    idle.current = reduced ? 0 : 1;
    start();
    return () => {
      cancelAnimationFrame(rafId.current);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      running = false;
    };
  }, [reduced, render]);

  // Rueda: inyecta velocidad angular (deltaY → eje X, deltaX → eje Y).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (reduced || paused.current || drag.current || e.ctrlKey) return;
      let dx = e.deltaX;
      let dy = e.deltaY;
      if (e.deltaMode === 1) {
        dx *= 16;
        dy *= 16;
      }
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= 0.5) e.preventDefault();
      const v = vel.current;
      v.x += 4e-6 * dy;
      v.y += -35e-6 * dx;
      const sp = len(v);
      if (sp > 0.004) {
        const k = 0.004 / sp;
        v.x *= k;
        v.y *= k;
        v.z *= k;
      }
      if (len(v) > 25e-6) {
        inertia.current = true;
        inputType.current = "wheel";
        idle.current = 0;
        resumeAt.current = performance.now() + 900;
        kick.current();
      }
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [reduced]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!e.isPrimary || e.button !== 0 || paused.current) return;
    suppressClick.current = false;
    drag.current = { id: e.pointerId, type: e.pointerType, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, lastTime: performance.now(), committed: false, samples: [], hasSample: false };
  };

  const endDrag = (cancel: boolean) => {
    const d = drag.current;
    drag.current = null;
    stageRef.current?.removeAttribute("data-dragging");
    if (!d || !d.committed) return;
    suppressClick.current = true;
    const now = performance.now();
    if (cancel || reduced) {
      inertia.current = false;
      vel.current = { x: 0, y: 0, z: 0 };
      resumeAt.current = now + 900;
      return;
    }
    const touch = d.type === "touch";
    const boost = touch ? 1.24 : 1.18;
    const cap = touch ? 0.0065 : 0.0085;
    const acc = d.samples.reduce(
      (s, smp) => {
        const w = clamp(1 - (now - smp.time) / 140, 0.15, 1);
        return { x: s.x + smp.x * w, y: s.y + smp.y * w, z: s.z + smp.z * w, w: s.w + w };
      },
      { x: 0, y: 0, z: 0, w: 0 }
    );
    const avg = acc.w > 0 ? { x: acc.x / acc.w, y: acc.y / acc.w, z: acc.z / acc.w } : vel.current;
    const b = { x: avg.x * boost, y: avg.y * boost, z: avg.z * boost };
    const sp = len(b);
    const k = sp > cap ? cap / sp : 1;
    vel.current = { x: b.x * k, y: b.y * k, z: b.z * k };
    inertia.current = len(vel.current) > 25e-6;
    inputType.current = d.type;
    idle.current = 0;
    if (!inertia.current) resumeAt.current = now + 900;
    kick.current();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx0 = e.clientX - d.startX;
    const dy0 = e.clientY - d.startY;
    const threshold = d.type === "touch" ? 10 : 6;
    if (!d.committed) {
      if (Math.hypot(dx0, dy0) < threshold) return;
      // En touch, el gesto mayormente vertical se le cede al scroll de la página.
      if (d.type === "touch" && Math.abs(dy0) > 1.2 * Math.abs(dx0)) {
        drag.current = null;
        return;
      }
      d.committed = true;
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {}
      align.current = null;
      inertia.current = false;
      vel.current = { x: 0, y: 0, z: 0 };
      idle.current = 0;
      resumeAt.current = performance.now() + 900;
      stageRef.current?.setAttribute("data-dragging", "");
      kick.current();
    }
    const now = performance.now();
    const dt = Math.max(now - d.lastTime, 1);
    const mx = e.clientX - d.lastX;
    const my = e.clientY - d.lastY;
    const u = clamp(dims.current.width, 390, 1000);
    const k = clamp(3.45 / u, 0.00345, 0.00885);
    const hx = my * k * (dims.current.rx / Math.max(dims.current.ry, 1)) * 0.9 * (d.type === "touch" ? 0.85 : 1);
    const hy = mx * k;
    const ang = Math.hypot(hx, hy);
    if (ang > 0) q.current = mul(axisAngle({ x: hx, y: hy, z: 0 }, ang), q.current);
    const cap = d.type === "touch" ? 0.0065 : 0.0085;
    const m = { x: hx / dt, y: hy / dt, z: 0 };
    const sp = len(m);
    const f = sp > cap ? cap / sp : 1;
    const R = { x: m.x * f, y: m.y * f, z: 0 };
    d.samples.push({ time: now, ...R });
    while (d.samples[0] && now - d.samples[0].time > 140) d.samples.shift();
    const v = vel.current;
    if (d.hasSample) {
      const a = 1 - Math.exp(-dt / 45);
      v.x += (R.x - v.x) * a;
      v.y += (R.y - v.y) * a;
    } else {
      vel.current = { ...R };
      d.hasSample = true;
    }
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTime = now;
    render();
  };

  // Selección: gira la foto al frente y luego abre el lightbox.
  const select = (index: number) => {
    if (paused.current) return;
    const from = { ...q.current };
    const pt = rotate(points.current[index], from);
    const angle = Math.acos(clamp(pt.z, -1, 1));
    let to = mul(between(pt, { x: 0, y: 0, z: 1 }), from);
    if (from.x * to.x + from.y * to.y + from.z * to.z + from.w * to.w < 0) to = { x: -to.x, y: -to.y, z: -to.z, w: -to.w };
    const duration = reduced ? 0 : clamp(320 + 110 * angle, 340, 560);
    paused.current = true;
    inertia.current = false;
    vel.current = { x: 0, y: 0, z: 0 };
    idle.current = 0;
    frontIdx.current = index;
    if (duration === 0) {
      q.current = to;
      render();
      openPhoto(index);
      return;
    }
    align.current = { index, from, to, start: nowMs(), duration, handedOff: pt.z >= 0.72 };
    if (pt.z >= 0.72) openPhoto(index);
    kick.current();
  };

  const onClose = () => {
    setOpen(null);
    paused.current = false;
    idle.current = reduced ? 0 : 1 - Math.exp(-0.0380952380952381);
    resumeAt.current = reduced ? Infinity : performance.now();
    render();
    kick.current();
    const el = cardRefs.current[frontIdx.current];
    requestAnimationFrame(() => requestAnimationFrame(() => el?.focus({ preventScroll: true })));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    // Rota un paso y enfoca la foto que queda al frente.
    q.current = mul(axisAngle({ x: 0, y: 1, z: 0 }, e.key === "ArrowLeft" ? 0.45 : -0.45), q.current);
    idle.current = 0;
    resumeAt.current = performance.now() + 2000;
    render();
    let best = 0;
    let bz = -Infinity;
    points.current.forEach((p, i) => {
      const z = rotate(p, q.current).z;
      if (z > bz) {
        bz = z;
        best = i;
      }
    });
    frontIdx.current = best;
    cardRefs.current.forEach((el, i) => el && (el.tabIndex = i === best ? 0 : -1));
    cardRefs.current[best]?.focus({ preventScroll: true });
  };

  return (
    <>
      <div
        ref={stageRef}
        className="globe-stage"
        onPointerDownCapture={onPointerDown}
        onPointerMoveCapture={onPointerMove}
        onPointerUpCapture={() => endDrag(false)}
        onPointerCancelCapture={() => endDrag(true)}
        onLostPointerCapture={() => drag.current?.committed && endDrag(true)}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.stopPropagation();
            e.preventDefault();
            suppressClick.current = false;
          }
        }}
        onKeyDown={onKeyDown}
      >
        <div className="globe-sphere" role="group" aria-label={t("home.globeLabel")}>
          {list.map((p, i) => (
            <button
              key={p.src + i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              className="globe-photo"
              aria-label={l(p.caption)}
              style={{ opacity: 0 }}
              onClick={() => select(i)}
              data-hidden={open?.index === i ? "" : undefined}
            >
              <span className="globe-photo-inner" style={{ aspectRatio: `${p.w} / ${p.h}`, visibility: open?.index === i ? "hidden" : "visible" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" draggable={false} loading={i < 8 ? "eager" : "lazy"} decoding="async" />
              </span>
            </button>
          ))}
        </div>
        <div className="globe-center">{children}</div>
      </div>
      {open && (
        <Lightbox
          photos={list}
          index={open.index}
          from={open.rect}
          reduced={reduced}
          getRect={(i) => (cardRefs.current[i]?.firstElementChild as HTMLElement | null)?.getBoundingClientRect() ?? null}
          onIndex={(i) => setOpen((o) => (o ? { ...o, index: i } : o))}
          onClose={onClose}
        />
      )}
    </>
  );
}

function Lightbox({
  photos,
  index,
  from,
  reduced,
  getRect,
  onIndex,
  onClose,
}: {
  photos: GlobePhoto[];
  index: number;
  from: DOMRect;
  reduced: boolean;
  getRect: (i: number) => DOMRect | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { t, l } = useT();
  const ghostRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<"opening" | "open" | "closing">("opening");
  const firstIndex = useRef(index);
  const p = photos[index];

  // Rectángulo destino centrado que respeta la proporción de la foto.
  const target = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxW = Math.min(vw - 32, 1100);
    const maxH = vh - 180;
    const ratio = p.w / p.h;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { left: (vw - w) / 2, top: (vh - h) / 2 + 10, width: w, height: h };
  }, [p.w, p.h]);

  const animate = useCallback(
    (a: { left: number; top: number; width: number; height: number }, b: { left: number; top: number; width: number; height: number }, duration: number, done: () => void, fade?: "in" | "out", reverse?: boolean) => {
      const g = ghostRef.current;
      if (!g) return done();
      Object.assign(g.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
      const start = performance.now();
      const sx = a.width / b.width;
      const sy = a.height / b.height;
      const dx = a.left + a.width / 2 - (b.left + b.width / 2);
      const dy = a.top + a.height / 2 - (b.top + b.height / 2);
      const step = (now: number) => {
        const tt = clamp((now - start) / Math.max(duration, 1), 0, 1);
        const e0 = fade ? tt : expandEase(tt);
        const e = reverse ? 1 - e0 : e0;
        if (fade) {
          g.style.transform = "none";
          g.style.opacity = String(fade === "in" ? e0 : 1 - e0);
        } else {
          const x = dx * (1 - e);
          const y = dy * (1 - e);
          const scx = sx + (1 - sx) * e;
          const scy = sy + (1 - sy) * e;
          g.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scx}, ${scy})`;
          g.style.borderRadius = `${(28 / Math.max(Math.min(scx, scy), 0.001)) * (1 - e) + 24 * e}px`;
        }
        if (tt < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    },
    []
  );

  useLayoutEffect(() => {
    const tr = target();
    if (reduced) animate(tr, tr, 120, () => setPhase("open"), "in");
    else animate({ left: from.left, top: from.top, width: from.width, height: from.height }, tr, 440, () => setPhase("open"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "open" && index !== firstIndex.current) {
      const tr = target();
      const g = ghostRef.current;
      if (g) Object.assign(g.style, { left: `${tr.left}px`, top: `${tr.top}px`, width: `${tr.width}px`, height: `${tr.height}px`, transform: "none" });
    }
  }, [index, phase, target]);

  const close = useCallback(() => {
    if (phase === "closing") return;
    setPhase("closing");
    const tr = target();
    const back = getRect(index);
    if (reduced || !back) animate(tr, tr, 40, onClose, "out");
    else animate({ left: back.left, top: back.top, width: back.width, height: back.height }, tr, 440, onClose, undefined, true);
  }, [phase, target, getRect, index, reduced, animate, onClose]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") onIndex((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + photos.length) % photos.length);
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [close, index, onIndex, photos.length]);

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={l(p.caption)}>
      <div className="lightbox-backdrop" style={{ opacity: phase === "closing" ? 0 : 1, transitionDuration: phase === "closing" ? "280ms" : "220ms" }} onPointerDown={close} />
      <div
        ref={ghostRef}
        className="fixed z-[1001] overflow-hidden bg-crema-hundido shadow-[0_30px_80px_-30px_rgba(19,33,43,0.5)]"
        style={{ transformOrigin: "50% 50%", borderRadius: 24 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.src} alt={l(p.caption)} className="w-full h-full object-cover" />
      </div>
      <p
        className="fixed z-[1002] left-1/2 -translate-x-1/2 text-center text-base font-medium text-tinta px-4 w-full max-w-[720px] transition-[opacity,transform] duration-[280ms]"
        style={{ top: `${target().top - 44}px`, opacity: phase === "open" ? 1 : 0, transform: `translate(-50%, ${phase === "open" ? 0 : 8}px)`, transitionDuration: phase === "closing" ? "60ms" : "280ms" }}
      >
        {l(p.caption)}
      </p>
      <div className="fixed z-[1002] bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2" style={{ opacity: phase === "open" ? 1 : 0, transition: "opacity 200ms" }}>
        <button type="button" onClick={() => onIndex((index - 1 + photos.length) % photos.length)} className="size-11 grid place-items-center rounded-full bg-superficie border border-borde-card text-tinta cursor-pointer" aria-label="←">
          <ChevronLeft size={20} />
        </button>
        <span className="text-sm text-tinta-suave tabular-nums px-2">
          {index + 1} {t("common.of")} {photos.length}
        </span>
        <button type="button" onClick={() => onIndex((index + 1) % photos.length)} className="size-11 grid place-items-center rounded-full bg-superficie border border-borde-card text-tinta cursor-pointer" aria-label="→">
          <ChevronRight size={20} />
        </button>
      </div>
      <button ref={closeRef} type="button" onClick={close} className="fixed z-[1002] top-4 right-4 size-11 grid place-items-center rounded-full bg-superficie border border-borde-card text-tinta cursor-pointer" aria-label={t("common.close")}>
        <X size={20} />
      </button>
    </div>,
    document.body
  );
}
