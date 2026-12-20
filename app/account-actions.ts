"use server";
// Server Functions for accounts: sign up, log in, load and save progress,
// play missions with XP awarded by the database, and delete the account.
// Every input comes from the browser, so every input is checked here.
import { headers } from "next/headers";
import { isProgress, type Progress } from "@/lib/progress";
import {
  cleanProfileFields,
  finishPlay,
  importGuestMissions,
  loadProgress,
  startPlay as createPlay,
  type PlayResult,
} from "@/lib/server/player";
import { accountsEnabled, createAdminClient, createUserClient, currentUserId } from "@/lib/supabase/server";

export type PlayerState = {
  /** False when the server has no Supabase settings: the game runs guest-only. */
  accountsEnabled: boolean;
  signedIn: boolean;
  email?: string;
  /** Null for a signed-in player who hasn't set up their profile yet. */
  progress: Progress | null;
};

export async function loadPlayer(): Promise<PlayerState> {
  if (!accountsEnabled()) return { accountsEnabled: false, signedIn: false, progress: null };
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { accountsEnabled: true, signedIn: false, progress: null };
  return {
    accountsEnabled: true,
    signedIn: true,
    email: data.user.email,
    progress: await loadProgress(supabase, data.user.id),
  };
}

type AuthResult = { ok: true; needsConfirmation: boolean } | { ok: false; message: string };

const isEmail = (v: unknown): v is string => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;
const isPassword = (v: unknown): v is string => typeof v === "string" && v.length >= 8 && v.length <= 72;

/**
 * Creates an account. A guest's name, character, goal, contract and
 * Missions 1–2 come with them.
 */
export async function signUp(email: unknown, password: unknown, name: unknown, guest: unknown): Promise<AuthResult> {
  if (!accountsEnabled()) return { ok: false, message: "Accounts aren't switched on yet." };
  if (!isEmail(email)) return { ok: false, message: "Please enter a valid email address." };
  if (!isPassword(password)) return { ok: false, message: "Your password needs at least 8 characters." };
  const guestProgress = isProgress(guest) ? guest : null;
  const fields = cleanProfileFields({ ...(guestProgress ?? {}), name: typeof name === "string" && name.trim() ? name : guestProgress?.name });
  if (!fields.display_name) return { ok: false, message: "Please tell us what to call you." };

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { ok: false, message: friendlyAuthError(error.message) };
  // Supabase hides whether an email is already registered: it returns a user with no identities.
  if (!data.user || data.user.identities?.length === 0) {
    return { ok: false, message: "That email may already have an account. Try logging in instead." };
  }

  const { error: profileError } = await createAdminClient().from("profiles").insert({ id: data.user.id, ...fields });
  if (profileError) return { ok: false, message: "We couldn't set up your profile. Please try again." };
  if (guestProgress) await importGuestMissions(data.user.id, guestProgress);
  return { ok: true, needsConfirmation: !data.session };
}

export async function signIn(email: unknown, password: unknown): Promise<AuthResult> {
  if (!accountsEnabled()) return { ok: false, message: "Accounts aren't switched on yet." };
  if (!isEmail(email) || typeof password !== "string" || !password) {
    return { ok: false, message: "Please enter your email and password." };
  }
  const supabase = await createUserClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: friendlyAuthError(error.message) };
  return { ok: true, needsConfirmation: false };
}

export async function signOut(): Promise<void> {
  if (!accountsEnabled()) return;
  const supabase = await createUserClient();
  await supabase.auth.signOut();
}

/** Saves the cosmetic parts of the profile. Uses the player's own client, so RLS applies. */
export async function updateProfile(fields: unknown): Promise<boolean> {
  const userId = await currentUserId();
  if (!userId) return false;
  const clean = cleanProfileFields(fields);
  if (Object.keys(clean).length === 0) return true;
  const supabase = await createUserClient();
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (!existing) {
    // Signed in but no profile yet (rare): create it with the server key.
    if (!clean.display_name) return false;
    const { error } = await createAdminClient().from("profiles").insert({ id: userId, ...clean });
    return !error;
  }
  const { error } = await supabase.from("profiles").update(clean).eq("id", userId);
  return !error;
}

export async function startPlay(missionId: unknown): Promise<string | null> {
  if (typeof missionId !== "string") return null;
  const userId = await currentUserId();
  return userId ? createPlay(userId, missionId) : null;
}

export async function completePlay(
  playId: unknown,
  missionId: unknown,
): Promise<(PlayResult & { progress: Progress | null }) | null> {
  if (typeof playId !== "string" || typeof missionId !== "string") return null;
  const userId = await currentUserId();
  if (!userId) return null;
  const result = await finishPlay(userId, playId, missionId);
  if (!result) return null;
  return { ...result, progress: await loadProgress(await createUserClient(), userId) };
}

/** Deletes the player's sign-in and, through the database's cascade, all their data. */
export async function deleteAccount(): Promise<boolean> {
  const userId = await currentUserId();
  if (!userId) return false;
  const { error } = await createAdminClient().auth.admin.deleteUser(userId);
  if (error) return false;
  await (await createUserClient()).auth.signOut();
  return true;
}

function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Please try again.";
  if (m.includes("email not confirmed")) return "Please confirm your email first: check your inbox for our link.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many tries. Please wait a few minutes and try again.";
  if (m.includes("password")) return "Please choose a stronger password (at least 8 characters).";
  return "Something went wrong. Please try again.";
}
