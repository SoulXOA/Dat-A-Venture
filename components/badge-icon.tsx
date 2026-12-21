// Simple line icons for badges, in place of emoji, to keep the look professional.
const paths: Record<string, string> = {
  // target
  "first-day": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  // rising chart
  promoted: "M3 20h18M5 16l5-5 4 3 6-7M16 7h4v4",
  // database
  "hello-database": "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  // flame
  "on-a-roll": "M12 21c-3.9 0-7-2.8-7-6.5 0-3.2 2.4-5.4 4-7.5.4 2 1.5 3.3 3 4 0-3.5 1.5-6.4 4-8 0 4 4 6.2 4 11 0 4-3.1 7-8 7Z",
  // magnifier
  detective: "M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM16 16l5 5",
};

export function BadgeIcon({ id, earned = true, size = 32 }: { id: string; earned?: boolean; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={earned ? "text-ember" : "text-ink/35"}
    >
      <path d={paths[id] ?? paths["first-day"]} />
    </svg>
  );
}
