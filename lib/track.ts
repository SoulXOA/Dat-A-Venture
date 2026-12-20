"use client";
// Records a usage event (DECISIONS.md D28). Fire and forget: a failed event
// never interrupts the game. Guests get a random id kept in this browser, so
// we can count returning visitors without knowing who they are.
import { trackEvent, type EventName } from "@/app/account-actions";

const ANON_KEY = "analyst-quest.anon-id";

function anonymousId(): string {
  let id = window.localStorage.getItem(ANON_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(ANON_KEY, id);
  }
  return id;
}

export function track(name: EventName, properties: Record<string, string | number | boolean> = {}) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
  try {
    void trackEvent(name, properties, anonymousId()).catch(() => {});
  } catch {
    // localStorage blocked (private mode on some browsers): skip the event.
  }
}
