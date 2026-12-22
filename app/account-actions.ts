"use server";
// Server Functions for accounts: sign up, log in, reset a password, load and save progress,
// play missions with XP awarded by the database, and delete the account.
// Every input comes from the browser, so every input is checked here.
import { headers } from "next/headers";
import { career } from "@/lib/content";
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
 * Creates an account and signs the player straight in. A guest's name,
 * character, goal, contract and Missions 1–2 come with them.
 *
 * The account is created with the server key and marked as confirmed, so no
 * "confirm your email" message is needed (DECISIONS.md D34). Supabase's
 * built-in email only reaches the project team's own addresses, so friends
 * never received those links and couldn't log in.
 */
export async function signUp(email: unknown, password: unknown, name: unknown, guest: unknown): Promise<AuthResult> {
  if (!accountsEnabled()) return { ok: false, message: "Accounts aren't switched on yet." };
  if (!isEmail(email)) return { ok: false, message: "Please enter a valid email address." };
  if (!isPassword(password)) return { ok: false, message: "Your password needs at least 8 characters." };
  const guestProgress = isProgress(guest) ? guest : null;
  const fields = cleanProfileFields({ ...(guestProgress ?? {}), name: typeof name === "string" && name.trim() ? name : guestProgress?.name });
  if (!fields.display_name) return { ok: false, message: "Please tell us what to call you." };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email: email.trim(), password, email_confirm: true });
  if (error || !data.user) {
    const m = (error?.message ?? "").toLowerCase();
    if (m.includes("already") || m.includes("exists") || m.includes("registered")) {
      return { ok: false, message: "That email already has an account. Log in instead, or use \"Forgot password?\"." };
    }
    return { ok: false, message: friendlyAuthError(error?.message ?? "") };
  }

  const { error: profileError } = await admin.from("profiles").insert({ id: data.user.id, career_id: career.id, ...fields });
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id); // don't leave a half-made account behind
    return { ok: false, message: "We couldn't set up your profile. Please try again." };
  }
  if (guestProgress) await importGuestMissions(data.user.id, guestProgress);
  await admin.from("events").insert({ user_id: data.user.id, name: "account_created", properties: { from_guest: Boolean(guestProgress) } });

  const { error: signInError } = await (await createUserClient()).auth.signInWithPassword({ email: email.trim(), password });
  if (signInError) return { ok: false, message: "Your account is ready. Please log in." };
  return { ok: true, needsConfirmation: false };
}

export async function signIn(email: unknown, password: unknown): Promise<AuthResult> {
  if (!accountsEnabled()) return { ok: false, message: "Accounts aren't switched on yet." };
  if (!isEmail(email) || typeof password !== "string" || !password) {
    return { ok: false, message: "Please enter your email and password." };
  }
  const supabase = await createUserClient();
  let { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  // Players who signed up before D34 may be stuck waiting for a confirmation
  // email that never came. Confirm them, then try once more: the password
  // still has to be right for the second try to work.
  if (error && isUnconfirmed(error) && (await confirmByEmail(email.trim()))) {
    ({ error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }));
  }
  if (error) return { ok: false, message: friendlyAuthError(error.message) };
  return { ok: true, needsConfirmation: false };
}

function isUnconfirmed(error: { message: string; code?: string }): boolean {
  return error.code === "email_not_confirmed" || error.message.toLowerCase().includes("not confirmed");
}

/** Marks an unconfirmed account as confirmed. Looks through the (small) user list. */
async function confirmByEmail(email: string): Promise<boolean> {
  const admin = createAdminClient();
  const wanted = email.toLowerCase();
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return false;
    const user = data.users.find((u) => u.email?.toLowerCase() === wanted);
    if (user) {
      if (user.email_confirmed_at) return false;
      const { error: updateError } = await admin.auth.admin.updateUserById(user.id, { email_confirm: true });
      return !updateError;
    }
    if (data.users.length < 200) return false;
  }
  return false;
}

/**
 * Emails a password-reset link. Always answers the same way, so nobody can use
 * it to find out which emails have accounts.
 */
export async function requestPasswordReset(email: unknown): Promise<{ ok: boolean; message: string }> {
  if (!accountsEnabled()) return { ok: false, message: "Accounts aren't switched on yet." };
  if (!isEmail(email)) return { ok: false, message: "Please enter a valid email address." };
  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createUserClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${origin}/auth/callback?next=/account/reset-password`,
  });
  if (error && /rate limit|too many/i.test(error.message)) {
    return { ok: false, message: "Too many tries. Please wait a few minutes and try again." };
  }
  return {
    ok: true,
    message: "If that email has an account, a reset link is on its way. It can take a minute; check your spam folder too.",
  };
}

/** Sets a new password for the player signed in by a reset link. */
export async function updatePassword(password: unknown): Promise<{ ok: boolean; message: string }> {
  if (!accountsEnabled()) return { ok: false, message: "Accounts aren't switched on yet." };
  if (!isPassword(password)) return { ok: false, message: "Your password needs at least 8 characters." };
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, message: "This reset link has expired. Please ask for a new one." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (/different from the old|same/i.test(error.message)) return { ok: false, message: "Please choose a password you haven't used here before." };
    return { ok: false, message: friendlyAuthError(error.message) };
  }
  return { ok: true, message: "Your password has been changed." };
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
    const { error } = await createAdminClient().from("profiles").insert({ id: userId, career_id: career.id, ...clean });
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

export type EventName =
  | "account_created"
  | "career_selected"
  | "mission_started"
  | "answer_submitted"
  | "mission_completed"
  | "level_increased";
const EVENT_NAMES: EventName[] = ["account_created", "career_selected", "mission_started", "answer_submitted", "mission_completed", "level_increased"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Saves one usage event. Inputs come from the browser, so only known event
 * names, a random-looking id and a few short, flat properties are kept.
 */
export async function trackEvent(name: unknown, properties: unknown, anonymousId: unknown): Promise<void> {
  if (!accountsEnabled() || !EVENT_NAMES.includes(name as EventName)) return;
  const props: Record<string, string | number | boolean> = {};
  if (typeof properties === "object" && properties !== null) {
    for (const [key, value] of Object.entries(properties).slice(0, 8)) {
      if (!/^[a-z_]{1,30}$/.test(key)) continue;
      if (typeof value === "string") props[key] = value.slice(0, 60);
      else if (typeof value === "number" && Number.isFinite(value)) props[key] = value;
      else if (typeof value === "boolean") props[key] = value;
    }
  }
  const userId = await currentUserId();
  const anon = typeof anonymousId === "string" && UUID.test(anonymousId) ? anonymousId : null;
  if (!userId && !anon) return;
  await createAdminClient().from("events").insert({ user_id: userId, anonymous_id: anon, name, properties: props });
}

function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Please try again.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many tries. Please wait a few minutes and try again.";
  if (m.includes("password")) return "Please choose a stronger password (at least 8 characters).";
  return "Something went wrong. Please try again.";
}
