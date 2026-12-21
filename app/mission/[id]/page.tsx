// /mission/m01, /mission/m02 ... Loads the mission's public content on the
// server and hands it to the MissionPlayer, which runs in the browser.
import Link from "next/link";
import { notFound } from "next/navigation";
import { MissionPlayer } from "@/components/mission-player";
import { cases, getMission, getMissionSummary, missionOrder } from "@/lib/content";

export function generateStaticParams() {
  return [...missionOrder, ...cases].map((m) => ({ id: m.id }));
}

export default async function MissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const summary = getMissionSummary(id);
  if (!summary) notFound();

  const mission = getMission(id);
  if (!mission) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl font-bold">{summary.title}</h1>
        <p className="mt-3">This mission is still being written. Check back soon!</p>
        <Link href="/map" className="mt-6 inline-block rounded-lg bg-ember px-6 py-3 font-semibold text-white">
          Back to the map
        </Link>
      </main>
    );
  }
  return <MissionPlayer mission={mission} xp={summary.xp} />;
}
