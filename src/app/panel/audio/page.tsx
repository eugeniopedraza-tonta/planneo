"use client";
import { useRef, useState } from "react";
import type { AudioClip } from "@/lib/data/providers";
import { useT } from "@/lib/i18n";
import { updateOverride } from "@/lib/store";
import { PageHead } from "@/components/dashboard";
import { AudioSnippet } from "@/components/audio-snippet";
import { Button, Card, Toast, inputClass } from "@/components/ui";
import { Trash, Upload } from "@/components/icons";
import { useDemoProvider } from "../use-demo-provider";

const MAX = 3;
// Muestras libres que se pueden "subir" en la demo.
const DEMO_SAMPLES = [
  { src: "/audio/house.m4a", title: { es: "Set de house", en: "House set" } },
  { src: "/audio/cumbia.m4a", title: { es: "Bloque de cumbia", en: "Cumbia set" } },
  { src: "/audio/mariachi.m4a", title: { es: "Mariachi", en: "Mariachi" } },
];

/** Archivos chicos se guardan como data URL (sobreviven a recargar); los grandes viven solo en esta sesión. */
const toSrc = (file: File) =>
  new Promise<string>((resolve) => {
    if (file.size > 1_500_000) return resolve(URL.createObjectURL(file));
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => resolve(URL.createObjectURL(file));
    r.readAsDataURL(file);
  });

export default function PanelAudio() {
  const { t, l, lang } = useT();
  const { p } = useDemoProvider();
  const clips = p.audio ?? [];
  const fileRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2600);
  };
  const commit = (next: AudioClip[]) => {
    updateOverride(p.id, { audio: next });
    flash(t("panel.saved"));
  };
  const full = clips.length >= MAX;

  return (
    <>
      <PageHead
        title={t("panel.audio")}
        lead={t("panel.audioLead")}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={full} onClick={() => {
              const d = DEMO_SAMPLES.find((x) => !clips.some((c) => c.src === x.src)) ?? DEMO_SAMPLES[0];
              commit([...clips, { id: `${p.id}-a${Date.now()}`, src: d.src, title: d.title }]);
            }}>
              {t("panel.useDemoAudio")}
            </Button>
            <Button variant="primary" disabled={full} onClick={() => fileRef.current?.click()}>
              <Upload size={18} /> {t("panel.uploadAudio")}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file || full) return;
                const name = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
                commit([...clips, { id: `${p.id}-a${Date.now()}`, src: await toSrc(file), title: { es: name, en: name } }]);
              }}
            />
          </div>
        }
      />
      <div className="flex flex-col gap-4 max-w-[760px]">
        {clips.length === 0 && <Card className="p-8 text-center text-[15px] text-tinta-suave">{t("panel.audioEmpty")}</Card>}
        {clips.map((c, i) => (
          <Card key={c.id} className="p-5 rounded-[20px]">
            <div className="flex flex-wrap gap-3 items-end mb-4">
              <label className="flex-1 min-w-[220px]">
                <span className="block text-[13px] font-semibold text-tinta-suave mb-1.5">{t("panel.audioTitle")}</span>
                <input
                  defaultValue={l(c.title)}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (v && v !== l(c.title)) commit(clips.map((x, j) => (j === i ? { ...x, title: { ...x.title, [lang]: v } } : x)));
                  }}
                  className={inputClass}
                />
              </label>
              <Button variant="danger" size="sm" className="h-11" onClick={() => commit(clips.filter((_, j) => j !== i))}>
                <Trash size={15} /> {t("panel.delete")}
              </Button>
            </div>
            <AudioSnippet clip={c} />
          </Card>
        ))}
        {full && <p className="text-sm text-tinta-suave">{t("panel.audioLimit")}</p>}
        <p className="text-[13px] text-tinta-suave">{t("panel.audioTemp")}</p>
      </div>
      {toast && <Toast>{toast}</Toast>}
    </>
  );
}
