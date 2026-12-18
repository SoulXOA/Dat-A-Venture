"use client";
import Link from "next/link";
import { useProgress } from "@/lib/use-progress";

// New players go to the join screen; returning players go straight to their map.
export function StartButton() {
  const [progress] = useProgress();
  const returning = Boolean(progress);
  return (
    <Link
      href={returning ? "/map" : "/join"}
      className="mt-5 inline-block rounded-full bg-ember px-6 py-3 font-semibold text-white hover:bg-ember/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {returning ? "Back to work" : "Start your first day"}
    </Link>
  );
}
