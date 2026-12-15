"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { EVENT_TYPES, type EventTypeSlug } from "@/lib/data/catalog";
import { useFlash, useToday, useZones } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { patchState, resetDemo, setLang, useStore, type MyEvent } from "@/lib/store";
import { Breadcrumbs } from "@/components/catalog";
import { DateField } from "@/components/date-field";
import { ConfirmButton, SettingsCard } from "@/components/settings";
import { Button, ButtonLink, Chip, Container, Field, Toast, inputClass } from "@/components/ui";

export function PreferencesView() {
  const { t, lang } = useT();
  const [toast, flash] = useFlash();
  const favorites = useStore((s) => s.favorites);
  // Lo guardado solo se conoce en el navegador: el formulario se arma hasta entonces.
  const ready = !!useToday();
  const [version, setVersion] = useState(0);

  const share = () => {
    const url = `${window.location.origin}/favoritos?lista=${favorites.join(",")}`;
    const fail = () => flash(t("adm.copyFailed"));
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(url).then(() => flash(t("prefs.shared")), fail);
  };

  return (
    <section className="pt-9 pb-20">
      <Container className="max-w-[784px]">
        <Breadcrumbs items={[{ href: "/", label: t("nav.home") }, { href: "/favoritos", label: t("nav.favorites") }, { label: t("prefs.title") }]} />
        <h1 className="mt-3.5 text-[32px] sm:text-3xl font-bold tracking-[-0.025em]">{t("prefs.title")}</h1>
        <p className="mt-3 text-base sm:text-[17px] text-tinta-suave">{t("prefs.lead")}</p>
        <div className="mt-8 flex flex-col gap-5 min-h-[900px]">
          {ready && (
            <>
              <EventForm key={version} onDone={() => flash(t("cfg.saved"))} />
              <SettingsCard title={t("prefs.favs")} lead={favorites.length ? (favorites.length === 1 ? t("prefs.favsOne") : t("prefs.favsN", { n: favorites.length })) : t("prefs.favsNone")}>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {favorites.length ? (
                    <>
                      <Button variant="secondary" onClick={share}>{t("prefs.share")}</Button>
                      <ConfirmButton label={t("prefs.clearFavs")} ask={t("prefs.clearFavsAsk")} yes={t("prefs.yes")} onConfirm={() => { patchState({ favorites: [] }); flash(t("prefs.cleared")); }} />
                    </>
                  ) : (
                    <ButtonLink href="/catalogo" variant="secondary">{t("home.seeAll")}</ButtonLink>
                  )}
                </div>
              </SettingsCard>
              <SettingsCard title={t("cfg.language")} lead={t("prefs.languageText")}>
                <div className="mt-4 flex gap-2" role="group" aria-label={t("cfg.language")}>
                  <Chip active={lang === "es"} onClick={() => setLang("es")}>Español</Chip>
                  <Chip active={lang === "en"} onClick={() => setLang("en")}>English</Chip>
                </div>
              </SettingsCard>
              <SettingsCard title={t("prefs.data")} lead={t("prefs.dataText")}>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <ConfirmButton label={t("prefs.wipe")} ask={t("prefs.wipeAsk")} yes={t("prefs.yes")} onConfirm={() => { resetDemo(); setVersion((v) => v + 1); flash(t("prefs.wiped")); }} />
                  <ButtonLink href="/privacidad" variant="ghost">{t("footer.privacy")}</ButtonLink>
                </div>
              </SettingsCard>
            </>
          )}
        </div>
      </Container>
      {toast && <Toast>{toast}</Toast>}
    </section>
  );
}

function EventForm({ onDone }: { onDone: () => void }) {
  const { t, l } = useT();
  const router = useRouter();
  const zones = useZones();
  const saved = useStore((s) => s.myEvent);
  const [d, setD] = useState<MyEvent>(saved);
  const dirty = (Object.keys(d) as (keyof MyEvent)[]).some((k) => d[k] !== saved[k]);
  const any = Object.values(d).some(Boolean);

  const search = () => {
    patchState({ myEvent: d });
    const sp = new URLSearchParams(Object.entries({ zona: d.zone, evento: d.event, fecha: d.date, invitados: d.guests }).filter(([, v]) => v));
    router.push(`/catalogo${sp.size ? `?${sp}` : ""}`);
  };

  return (
    <SettingsCard title={t("prefs.event")} lead={t("prefs.eventLead")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          patchState({ myEvent: d });
          onDone();
        }}
        className="mt-5"
      >
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={t("search.event")} htmlFor="me-e">
            <select id="me-e" value={d.event} onChange={(e) => setD({ ...d, event: e.target.value as EventTypeSlug | "" })} className={inputClass}>
              <option value="">{t("search.anyEvent")}</option>
              {EVENT_TYPES.map((x) => <option key={x.slug} value={x.slug}>{l(x.name)}</option>)}
            </select>
          </Field>
          <Field label={t("search.date")} htmlFor="me-d">
            <DateField id="me-d" value={d.date} onChange={(v) => setD((x) => ({ ...x, date: v }))} />
          </Field>
          <Field label={t("search.zone")} htmlFor="me-z">
            <select id="me-z" value={d.zone} onChange={(e) => setD({ ...d, zone: e.target.value })} className={inputClass}>
              <option value="">{t("search.anyZone")}</option>
              {zones.map((z) => <option key={z}>{z}</option>)}
            </select>
          </Field>
          <Field label={t("prefs.guests")} htmlFor="me-g">
            <input id="me-g" inputMode="numeric" value={d.guests} onChange={(e) => setD({ ...d, guests: e.target.value.replace(/\D/g, "").slice(0, 4).replace(/^0+/, "") })} className={inputClass} />
          </Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button type="submit" disabled={!dirty}>{t("prefs.save")}</Button>
          <Button variant="secondary" disabled={!any} onClick={search}>{t("prefs.search")}</Button>
        </div>
      </form>
    </SettingsCard>
  );
}
