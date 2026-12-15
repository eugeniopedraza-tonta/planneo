"use client";
// Estado mock persistido en localStorage. Sin backend: sirve para que la demo "se sienta real"
// (favoritos, sesión, ediciones del panel, reseñas nuevas, decisiones del admin, clicks a WhatsApp).
import { useSyncExternalStore } from "react";
import type { EventTypeSlug, L, Zone } from "./data/catalog";
import type { AudioClip, Faq, Package, Review, ServiceHours, ResponseTime } from "./data/providers";
import type { RequestStatus } from "./data/admin";
import type { DayStatus } from "./data/providers";

export type Lang = "es" | "en";
export type Role = "provider" | "admin";
export type ProviderStatus = "published" | "draft" | "pending" | "paused";

export type ProviderOverride = {
  name?: string;
  /** Texto por idioma. Las demos guardadas antes de dic 2026 traen un solo string. */
  description?: L | string;
  sub?: string;
  since?: number;
  eventTypes?: EventTypeSlug[];
  services?: L[];
  zones?: Zone[];
  address?: string;
  /** null = el proveedor la borró. */
  capacity?: number | null;
  facebook?: string;
  tiktok?: string;
  website?: string;
  faqs?: Faq[];
  waMessage?: string;
  hours?: ServiceHours;
  responseTime?: ResponseTime;
  whatsapp?: string;
  instagram?: string;
  zone?: string;
  tier?: 1 | 2 | 3;
  photos?: string[];
  packages?: Package[];
  days?: Record<string, DayStatus>;
  audio?: AudioClip[];
};

export type PauseReason = "vacation" | "full" | "other";
/** Pausa del perfil. `until` (ISO) vacío = hasta que el proveedor lo reactive. */
export type Pause = { reason: PauseReason; until: string };
/** Datos privados de la cuenta: nunca se muestran en el perfil público. */
export type Account = { email?: string; contactName?: string; contactPhone?: string };

/** Click anónimo a WhatsApp: proveedor, momento (ms) y página de origen. Sin datos del cliente. */
export type Click = { id: string; at: number; from: string };

export type State = {
  lang: Lang;
  session: { email: string; role: Role; providerId?: string } | null;
  favorites: string[];
  overrides: Record<string, ProviderOverride>;
  extraReviews: Record<string, Review[]>;
  replies: Record<string, string>;
  requests: Record<string, RequestStatus>;
  providerStatus: Record<string, ProviderStatus>;
  pauses: Record<string, Pause>;
  accounts: Record<string, Account>;
  clickLog: Click[];
  registered: { business: string; email: string } | null;
};

const KEY = "planneo-mvp-v1";
const initial: State = {
  lang: "es",
  session: null,
  favorites: [],
  overrides: {},
  extraReviews: {},
  replies: {},
  requests: {},
  providerStatus: {},
  pauses: {},
  accounts: {},
  clickLog: [],
  registered: null,
};

let state: State = initial;
let loaded = false;
const listeners = new Set<() => void>();

/** Reactiva los perfiles cuya pausa ya venció. */
function resumeExpired(s: State): State {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const due = Object.keys(s.pauses).filter((id) => s.pauses[id].until && s.pauses[id].until <= today);
  if (!due.length) return s;
  const pauses = { ...s.pauses };
  const providerStatus = { ...s.providerStatus };
  for (const id of due) {
    delete pauses[id];
    if (providerStatus[id] === "paused") providerStatus[id] = "published";
  }
  return { ...s, pauses, providerStatus };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = resumeExpired({ ...initial, ...JSON.parse(raw) });
  } catch {
    /* almacenamiento bloqueado: la demo sigue funcionando en memoria */
  }
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignorar */
  }
}

export function setState(fn: (s: State) => State) {
  load();
  state = fn(state);
  save();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const getServer = () => initial;
function getClient() {
  load();
  return state;
}

export function useStore<T>(selector: (s: State) => T): T {
  const s = useSyncExternalStore(subscribe, getClient, getServer);
  return selector(s);
}

export function resetDemo() {
  setState(() => ({ ...initial, lang: state.lang }));
}

// Acciones
export const toggleFavorite = (id: string) =>
  setState((s) => ({
    ...s,
    favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
  }));

export const setLang = (lang: Lang) => setState((s) => ({ ...s, lang }));

export const login = (email: string, role: Role, providerId?: string) => setState((s) => ({ ...s, session: { email, role, providerId } }));
export const logout = () => setState((s) => ({ ...s, session: null }));

export const updateOverride = (id: string, patch: ProviderOverride) =>
  setState((s) => ({ ...s, overrides: { ...s.overrides, [id]: { ...s.overrides[id], ...patch } } }));

export const addReview = (providerId: string, review: Review) =>
  setState((s) => ({
    ...s,
    extraReviews: { ...s.extraReviews, [providerId]: [review, ...(s.extraReviews[providerId] ?? [])] },
  }));

export const setReply = (reviewId: string, text: string) =>
  setState((s) => ({ ...s, replies: { ...s.replies, [reviewId]: text } }));

export const setRequestStatus = (id: string, status: RequestStatus) =>
  setState((s) => ({ ...s, requests: { ...s.requests, [id]: status } }));

export const setProviderStatus = (id: string, status: ProviderStatus) =>
  setState((s) => ({ ...s, providerStatus: { ...s.providerStatus, [id]: status } }));

export const pauseProvider = (id: string, pause: Pause) =>
  setState((s) => ({ ...s, providerStatus: { ...s.providerStatus, [id]: "paused" }, pauses: { ...s.pauses, [id]: pause } }));

export const resumeProvider = (id: string) =>
  setState((s) => {
    const pauses = { ...s.pauses };
    delete pauses[id];
    return { ...s, pauses, providerStatus: { ...s.providerStatus, [id]: "published" } };
  });

export const updateAccount = (id: string, patch: Account) =>
  setState((s) => ({
    ...s,
    accounts: { ...s.accounts, [id]: { ...s.accounts[id], ...patch } },
    session: s.session && patch.email ? { ...s.session, email: patch.email } : s.session,
  }));

// Provisional: se guarda en el navegador. Con base de datos, aquí se llama al servidor (decide Pedraza).
export const recordClick = (id: string, from: string) =>
  setState((s) => ({ ...s, clickLog: [...s.clickLog.slice(-999), { id, at: Date.now(), from }] }));

export const setRegistered = (r: State["registered"]) => setState((s) => ({ ...s, registered: r }));
