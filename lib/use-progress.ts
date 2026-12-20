"use client";
// Where the player's progress lives:
//  * Signed-in players: in Supabase. The server sends it (loadPlayer) and the
//    database awards XP, so the browser can't change it (DECISIONS.md D24).
//  * Guests: in this browser (localStorage), for Missions 1–2 (D5).
// Every page that uses these hooks updates together when progress changes.
import { useCallback, useSyncExternalStore } from "react";
import { loadPlayer, updateProfile, type PlayerState } from "@/app/account-actions";
import { isProgress, type Progress } from "./progress";

const STORAGE_KEY = "analyst-quest.progress.v1";
const listeners = new Set<() => void>();
const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const guestOnly: PlayerState = { accountsEnabled: false, signedIn: false, progress: null };

// undefined while we ask the server who is signed in.
let player: PlayerState | undefined = configured ? undefined : guestOnly;
let loading: Promise<void> | null = null;
let guestRaw: string | null | undefined;
let guestProgress: Progress | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

/** Asks the server again who is signed in and what their progress is. */
export function refreshPlayer(): Promise<void> {
  loading = loadPlayer()
    .then((state) => {
      player = state;
    })
    .catch(() => {
      // Server unreachable: carry on as a guest rather than show nothing.
      player = guestOnly;
    })
    .finally(emit);
  return loading;
}

/** Replaces a signed-in player's progress with what the server just returned. */
export function setAccountProgress(progress: Progress | null) {
  if (player?.signedIn) {
    player = { ...player, progress };
    emit();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  if (player === undefined && !loading) void refreshPlayer();
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readGuest(): Progress | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== guestRaw) {
    guestRaw = raw;
    try {
      const parsed: unknown = raw === null ? null : JSON.parse(raw);
      guestProgress = isProgress(parsed) ? parsed : null;
    } catch {
      guestProgress = null;
    }
  }
  return guestProgress;
}

function progressSnapshot(): Progress | null | undefined {
  if (player === undefined) return undefined;
  return player.signedIn ? player.progress : readGuest();
}

/** The guest progress saved in this browser, even when someone is signed in. */
export function guestSave(): Progress | null {
  return readGuest();
}

export function clearGuestSave() {
  window.localStorage.removeItem(STORAGE_KEY);
  emit();
}

/**
 * Returns [progress, save].
 * progress is undefined while loading, null if the player hasn't joined yet.
 * save() changes the player's name, character, goal or contract. XP and
 * missions for signed-in players change only through completePlay().
 */
export function useProgress(): [Progress | null | undefined, (next: Progress | null) => void] {
  const progress = useSyncExternalStore(subscribe, progressSnapshot, () => undefined);

  const save = useCallback((next: Progress | null) => {
    if (player?.signedIn) {
      if (!next) return;
      player = { ...player, progress: player.progress ? { ...player.progress, ...profilePart(next) } : next };
      emit();
      void updateProfile(profilePart(next)).then((ok) => {
        if (!ok) void refreshPlayer(); // put back what the server has
      });
      return;
    }
    if (next === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    emit();
  }, []);

  return [progress, save];
}

/** Who is playing: undefined while loading. */
export function useAccount(): PlayerState | undefined {
  return useSyncExternalStore(subscribe, () => player, () => undefined);
}

function profilePart(p: Progress) {
  return { name: p.name, avatar: p.avatar, goal: p.goal, pathway: p.pathway, contract: p.contract };
}
