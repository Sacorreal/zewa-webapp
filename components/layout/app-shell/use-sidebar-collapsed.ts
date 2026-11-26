"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
/** Respaldo cuando el navegador bloquea `localStorage`: la preferencia dura lo que dure la pestaña. */
const inMemoryCollapsed = new Map<string, boolean>();

function readCollapsed(storageKey: string): boolean {
  try {
    return window.localStorage.getItem(storageKey) === "true";
  } catch {
    return inMemoryCollapsed.get(storageKey) ?? false;
  }
}

function writeCollapsed(storageKey: string, collapsed: boolean): void {
  inMemoryCollapsed.set(storageKey, collapsed);
  try {
    window.localStorage.setItem(storageKey, String(collapsed));
  } catch {
    // Se conserva en memoria (`inMemoryCollapsed`).
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

const getServerSnapshot = () => false;

/** Preferencia del usuario (por navegador y por zona) de barra lateral colapsada en escritorio. */
export function useSidebarCollapsed(storageKey: string) {
  const collapsed = useSyncExternalStore(
    subscribe,
    () => readCollapsed(storageKey),
    getServerSnapshot,
  );
  const toggle = useCallback(
    () => writeCollapsed(storageKey, !readCollapsed(storageKey)),
    [storageKey],
  );
  return { collapsed, toggle };
}
