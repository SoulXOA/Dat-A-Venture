/** Only same-site paths are allowed after an email link, never another website. */
export function safeNext(next: string | null, fallback = "/map"): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : fallback;
}
