// The slim dark bar on the Casework and Resources pages.
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-white/10 bg-ink text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="font-display text-lg font-bold tracking-tight">
          Dat-A <span className="text-sky">Venture</span>
        </Link>
        <nav aria-label="Main" className="flex gap-5 text-sm text-white/80">
          <Link href="/map" className="hover:text-white">
            Missions
          </Link>
          <Link href="/casework" className="hover:text-white">
            Casework
          </Link>
          <Link href="/resources" className="hover:text-white">
            Resources
          </Link>
        </nav>
      </div>
    </header>
  );
}
