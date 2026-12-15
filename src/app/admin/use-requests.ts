"use client";
import { SIGNUP_REQUESTS, type SignupRequest } from "@/lib/data/admin";
import { useStore } from "@/lib/store";

/** Solicitudes de ejemplo más la que se haya enviado desde /registrarme en este navegador. */
export function useRequests() {
  const decided = useStore((s) => s.requests);
  const registered = useStore((s) => s.registered);
  const own: SignupRequest[] = registered?.category ? [{ ...registered, category: registered.category, id: "r1" }] : [];
  const all = [...own, ...SIGNUP_REQUESTS].map((r) => ({ ...r, status: decided[r.id] ?? ("pending" as const) }));
  return { all, pending: all.filter((r) => r.status === "pending").length, approved: all.filter((r) => r.status === "approved").length };
}
