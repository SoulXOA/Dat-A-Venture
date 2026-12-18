"use client";
// Saves progress in the browser (localStorage) until accounts arrive in
// Milestone 4 (DECISIONS.md D5). Every page that uses this hook updates
// together when progress changes.
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { isProgress, type Progress } from "./progress";

const STORAGE_KEY = "analyst-quest.progress.v1";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const read = () => window.localStorage.getItem(STORAGE_KEY);
// On the server there is no browser storage yet, so we report "not loaded".
const readOnServer = () => undefined;

/**
 * Returns [progress, save].
 * progress is undefined while loading, null if the player hasn't joined yet.
 */
export function useProgress(): [Progress | null | undefined, (next: Progress | null) => void] {
  const raw = useSyncExternalStore(subscribe, read, readOnServer);

  const progress = useMemo(() => {
    if (raw === undefined) return undefined;
    if (raw === null) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      return isProgress(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }, [raw]);

  const save = useCallback((next: Progress | null) => {
    if (next === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  }, []);

  return [progress, save];
}
