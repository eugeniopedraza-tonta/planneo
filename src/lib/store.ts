"use client";
// Estado mock persistido en localStorage. Sin backend: sirve para que la demo "se sienta real"
// (favoritos, sesión, ediciones del panel, reseñas nuevas, decisiones del admin, clicks a WhatsApp).
import { useSyncExternalStore } from "react";
import type { AudioClip, Package, Review } from "./data/providers";
import type { RequestStatus } from "./data/admin";
import type { DayStatus } from "./data/providers";

export type Lang = "es" | "en";
export type Role = "provider" | "admin";
export type ProviderStatus = "published" | "draft" | "pending" | "paused";

export type ProviderOverride = {
  name?: string;
  description?: string;
  whatsapp?: string;
  instagram?: string;
  zone?: string;
  tier?: 1 | 2 | 3;
  photos?: string[];
  packages?: Package[];
  days?: Record<string, DayStatus>;
  audio?: AudioClip[];
};

export type State = {
  lang: Lang;
  session: { email: string; role: Role; providerId?: string } | null;
  favorites: string[];
  overrides: Record<string, ProviderOverride>;
  extraReviews: Record<string, Review[]>;
  replies: Record<string, string>;
  requests: Record<string, RequestStatus>;
  providerStatus: Record<string, ProviderStatus>;
  clicks: Record<string, number>;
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
  clicks: {},
  registered: null,
};

let state: State = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...initial, ...JSON.parse(raw) };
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

export const recordClick = (id: string) =>
  setState((s) => ({ ...s, clicks: { ...s.clicks, [id]: (s.clicks[id] ?? 0) + 1 } }));

export const setRegistered = (r: State["registered"]) => setState((s) => ({ ...s, registered: r }));
