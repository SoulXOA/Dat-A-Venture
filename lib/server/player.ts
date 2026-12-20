import "server-only";
// Reading and writing a signed-in player's data in Supabase. Called only from
// Server Functions in app/account-actions.ts and app/actions.ts.
import type { SupabaseClient } from "@supabase/supabase-js";
import { contracts, getMission, getMissionSummary, ladder } from "@/lib/content";
import { avatars, GUEST_MISSIONS, pathways, type Avatar, type Pathway, type Progress } from "@/lib/progress";
import { createAdminClient } from "@/lib/supabase/server";

type ProfileRow = {
  display_name: string;
  career_id: string;
  avatar: Avatar | null;
  goal: string | null;
  pathway: Pathway | null;
  contract_id: string | null;
  contract_rank: string | null;
};

/**
 * Builds the same Progress shape the browser uses, from the database.
 * Uses the player's own client, so Row Level Security limits it to their rows.
 */
export async function loadProgress(supabase: SupabaseClient, userId: string): Promise<Progress | null> {
  const [profile, completions, xp, streak] = await Promise.all([
    supabase.from("profiles").select("display_name, career_id, avatar, goal, pathway, contract_id, contract_rank").eq("id", userId).maybeSingle<ProfileRow>(),
    supabase.from("mission_completions").select("mission_id, completed_at, xp_awarded").eq("user_id", userId),
    supabase.from("player_xp").select("xp").eq("user_id", userId).maybeSingle<{ xp: number }>(),
    supabase
      .rpc("streak_stats", { p_user_id: userId })
      .maybeSingle<{ current_streak: number; longest_streak: number; played_today: boolean; freeze_used_this_week: boolean }>(),
  ]);
  if (profile.error || completions.error || xp.error) throw new Error("Could not load progress");
  if (!profile.data) return null;
  const p = profile.data;
  return {
    version: 1,
    name: p.display_name,
    careerId: p.career_id,
    xp: xp.data?.xp ?? 0,
    completed: Object.fromEntries(
      (completions.data ?? []).map((c) => [c.mission_id, { completedAt: c.completed_at, xpAwarded: c.xp_awarded }]),
    ),
    ...(p.avatar ? { avatar: p.avatar } : {}),
    ...(p.goal ? { goal: p.goal } : {}),
    ...(p.pathway ? { pathway: p.pathway } : {}),
    ...(p.contract_id && p.contract_rank ? { contract: { id: p.contract_id, rank: p.contract_rank } } : {}),
    // Streaks need the second database script; without it, carry on without one.
    ...(streak.data && !streak.error
      ? {
          streak: {
            current: streak.data.current_streak,
            longest: streak.data.longest_streak,
            playedToday: streak.data.played_today,
            freezeUsed: streak.data.freeze_used_this_week,
          },
        }
      : {}),
  };
}

export type ProfileFields = {
  name?: string;
  avatar?: Avatar;
  goal?: string;
  pathway?: Pathway;
  contract?: { id: string; rank: string };
};

/** Keeps only valid profile fields, in database column names. Never trust the browser. */
export function cleanProfileFields(input: unknown): Record<string, string> {
  const f = (typeof input === "object" && input !== null ? input : {}) as ProfileFields;
  const out: Record<string, string> = {};
  if (typeof f.name === "string" && f.name.trim()) out.display_name = f.name.trim().slice(0, 40);
  if (typeof f.avatar === "string" && avatars.includes(f.avatar)) out.avatar = f.avatar;
  if (typeof f.goal === "string" && ladder.some((r) => r.title === f.goal)) out.goal = f.goal;
  if (typeof f.pathway === "string" && pathways.includes(f.pathway)) out.pathway = f.pathway;
  const c = f.contract;
  if (c && typeof c.id === "string" && typeof c.rank === "string" && contracts.some((k) => k.id === c.id) && ladder.some((r) => r.title === c.rank)) {
    out.contract_id = c.id;
    out.contract_rank = c.rank;
  }
  return out;
}

/**
 * A guest's Missions 1–2 come with them when they create an account. Only
 * those two count, and never for more than the mission's XP.
 */
export async function importGuestMissions(userId: string, guest: Progress): Promise<void> {
  const admin = createAdminClient();
  for (const missionId of GUEST_MISSIONS) {
    const done = guest.completed[missionId];
    const summary = getMissionSummary(missionId);
    if (!done || !summary) continue;
    const xp = Math.max(0, Math.min(summary.xp, Math.floor(Number(done.xpAwarded) || 0)));
    const { error } = await admin.from("mission_completions").insert({ user_id: userId, mission_id: missionId, xp_awarded: xp });
    if (error) continue; // already there
    if (xp > 0) await admin.from("reward_transactions").insert({ user_id: userId, amount: xp, source_key: `guest-import:${missionId}` });
  }
}

/** Starts a play of a mission for a signed-in player. Returns the play id. */
export async function startPlay(userId: string, missionId: string): Promise<string | null> {
  if (!getMission(missionId)) return null;
  const { data, error } = await createAdminClient()
    .from("mission_plays")
    .insert({ user_id: userId, mission_id: missionId })
    .select("id")
    .single<{ id: string }>();
  return error ? null : data.id;
}

/** True when the play belongs to this player, is this mission, and is still open. */
async function isOpenPlay(userId: string, playId: string, missionId: string): Promise<boolean> {
  const { data } = await createAdminClient()
    .from("mission_plays")
    .select("user_id, mission_id, completed_at")
    .eq("id", playId)
    .maybeSingle<{ user_id: string; mission_id: string; completed_at: string | null }>();
  return Boolean(data && data.user_id === userId && data.mission_id === missionId && data.completed_at === null);
}

/** Saves one graded answer, or one "Show answer", against an open play. */
export async function recordAttempt(
  userId: string,
  playId: string,
  missionId: string,
  questionId: string,
  attempt: { answer: unknown; correct: boolean; revealed: boolean },
): Promise<void> {
  if (!(await isOpenPlay(userId, playId, missionId))) return;
  await createAdminClient().from("mission_attempts").insert({
    user_id: userId,
    play_id: playId,
    mission_id: missionId,
    question_id: questionId,
    answer: attempt.answer ?? null,
    is_correct: attempt.correct,
    revealed: attempt.revealed,
  });
}

export type PlayResult = { xpGained: number; xpEarned: number; isReplay: boolean; practiceXp: number };

/** Finishes a play. The database works out and awards the XP (complete_play). */
export async function finishPlay(userId: string, playId: string, missionId: string): Promise<PlayResult | null> {
  const mission = getMission(missionId);
  const summary = getMissionSummary(missionId);
  if (!mission || !summary || !(await isOpenPlay(userId, playId, missionId))) return null;
  const { data, error } = await createAdminClient()
    .rpc("complete_play", {
      p_play_id: playId,
      p_mission_xp: summary.xp,
      p_question_ids: mission.questions.map((q) => q.id),
    })
    .single<{ xp_gained: number; xp_earned: number; is_replay: boolean; practice_xp?: number }>();
  if (error || !data) return null;
  return { xpGained: data.xp_gained, xpEarned: data.xp_earned, isReplay: data.is_replay, practiceXp: data.practice_xp ?? 0 };
}
