"use client";
import { useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/hooks";
import { updateOverride } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { Button, Toast } from "@/components/ui";
import { ChevronLeft, ChevronRight, Grip, Trash, Upload } from "@/components/icons";
import { useDemoProvider } from "../use-demo-provider";

// Fotos de stock que se "suben" en la demo (las de archivo local solo viven en memoria).
const DEMO_UPLOADS = ["/photos/centro-mesa-rosas.jpg", "/photos/boda-noche-baile.jpg", "/photos/salon-lila.jpg", "/photos/sillas-flores.jpg"];

export default function PanelPhotos() {
  const { t } = useT();
  const { p } = useDemoProvider();
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [toast, setToast] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const photos = p.photos;

  const commit = (next: string[]) => {
    updateOverride(p.id, { photos: next });
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    commit(next);
  };

  return (
    <>
      <PageHead
        title={t("panel.photos")}
        lead={t("panel.photosLead")}
        action={
          <>
            <Button variant="signal" onClick={() => fileRef.current?.click()}>
              <Upload size={18} /> {t("panel.upload")}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                // Archivos locales → object URLs; si no eligen nada útil, se agrega una foto de demo.
                const added = files.length ? files.map((f) => URL.createObjectURL(f)) : [DEMO_UPLOADS[photos.length % DEMO_UPLOADS.length]];
                commit([...photos, ...added]);
                e.target.value = "";
              }}
            />
          </>
        }
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
        {photos.map((src, i) => (
          <div
            key={src + i}
            draggable
            onDragStart={() => setDragIdx(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIdx !== null) move(dragIdx, i);
              setDragIdx(null);
            }}
            onDragEnd={() => setDragIdx(null)}
            className={cn("group relative aspect-[4/3] rounded-[18px] overflow-hidden bg-crema-hundido border-2 cursor-grab", dragIdx === i ? "border-cian opacity-60" : "border-transparent")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="w-full h-full object-cover pointer-events-none" />
            <span className="absolute top-2 left-2 size-8 grid place-items-center rounded-full bg-superficie/95 text-tinta-suave"><Grip size={16} /></span>
            {i === 0 && <span className="absolute bottom-2 left-2 bg-cian text-tinta text-xs font-bold px-2.5 py-1 rounded-full">{t("panel.cover")}</span>}
            <div className="absolute top-2 right-2 flex gap-1.5">
              <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="size-8 grid place-items-center rounded-full bg-superficie/95 disabled:opacity-40 cursor-pointer" aria-label="←"><ChevronLeft size={16} /></button>
              <button type="button" onClick={() => move(i, i + 1)} disabled={i === photos.length - 1} className="size-8 grid place-items-center rounded-full bg-superficie/95 disabled:opacity-40 cursor-pointer" aria-label="→"><ChevronRight size={16} /></button>
              <button type="button" onClick={() => commit(photos.filter((_, j) => j !== i))} disabled={photos.length <= 1} className="size-8 grid place-items-center rounded-full bg-superficie/95 text-peligro disabled:opacity-40 cursor-pointer" aria-label={t("panel.delete")}><Trash size={15} /></button>
            </div>
            {i !== 0 && (
              <button type="button" onClick={() => move(i, 0)} className="absolute bottom-2 left-2 bg-superficie/95 text-tinta text-xs font-semibold px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer">
                {t("panel.makeCover")}
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => commit([...photos, DEMO_UPLOADS[photos.length % DEMO_UPLOADS.length]])} className="aspect-[4/3] rounded-[18px] border-2 border-dashed border-borde-input text-tinta-suave flex flex-col items-center justify-center gap-2 text-sm font-semibold hover:bg-crema-hundido cursor-pointer">
          <Upload size={22} />
          {t("panel.upload")}
        </button>
      </div>
      {toast && <Toast>{t("panel.saved")}</Toast>}
    </>
  );
}
