// Reads the public game content (safe to send to the browser).
// To add a mission: create content/missions/mXX.json, its answer key in
// content/answer-keys/mXX.json, and register both files here and in
// lib/server/answer-keys.ts.
import chapterOne from "@/content/chapter-1.json";
import m01 from "@/content/missions/m01.json";
import m02 from "@/content/missions/m02.json";
import m03 from "@/content/missions/m03.json";
import m04 from "@/content/missions/m04.json";
import m05 from "@/content/missions/m05.json";
import m06 from "@/content/missions/m06.json";
import schema from "@/content/soulmart-schema.json";
import type { Mission, MissionSummary, Rank } from "./types";

export const chapter = chapterOne.chapter;
export const company = chapterOne.company;
export const career = chapterOne.career;
export const ranks: Rank[] = chapterOne.career.ranks;

const missions: Record<string, Mission> = {
  m01: m01 as Mission,
  m02: m02 as Mission,
  m03: m03 as Mission,
  m04: m04 as Mission,
  m05: m05 as Mission,
  m06: m06 as Mission,
};

/** The SoulMart database tables and their columns, shown beside SQL questions. */
export const soulmartSchema: Record<string, { description: string; columns: Record<string, string> }> = schema;

/** Every mission and the boss, in the order they're played. */
export const missionOrder: MissionSummary[] = [...chapter.missions, chapter.boss];

export function getMission(id: string): Mission | undefined {
  return missions[id];
}

export function getMissionSummary(id: string): MissionSummary | undefined {
  return missionOrder.find((m) => m.id === id);
}

/** Missions whose full content has been written, so they can be played. */
export function playableMissionIds(): string[] {
  return Object.keys(missions);
}
