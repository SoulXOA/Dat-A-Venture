// The two places a player can start (DECISIONS.md D29). Both play the same missions.
import type { Pathway } from "./progress";

export const PATHWAYS: Record<Pathway, { label: string; company: string; blurb: string }> = {
  startup: {
    label: "Start-up",
    company: "SoulMart Labs",
    blurb: "SoulMart's new online start-up. Small team, bean bags, everyone does a bit of everything.",
  },
  corporate: {
    label: "Big Corporation",
    company: "SoulMart Retail Group",
    blurb: "The head office tower. 200 staff, 25 stores, a proper Business Intelligence team.",
  },
};
