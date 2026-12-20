// The landing page's picture: SoulMart's head office in Melbourne, with two
// new interns arriving for their first day. Pure SVG, no image files.
import { InternAvatar } from "./intern-avatar";

const windows = (x0: number, y0: number, cols: number, rows: number, lit: (c: number, r: number) => boolean) =>
  Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return (
      <rect
        key={i}
        x={x0 + c * 14}
        y={y0 + r * 16}
        width="9"
        height="10"
        rx="1.5"
        fill={lit(c, r) ? "#ffd27a" : "#4fb3e8"}
        opacity={lit(c, r) ? 0.95 : 0.55}
      />
    );
  });

export function OfficeScene() {
  return (
    <div
      role="img"
      aria-label="Two new interns, a woman and a man, arrive at SoulMart's head office tower in Melbourne."
      className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-sky/40 to-mist ring-1 ring-sky/30"
    >
      <svg viewBox="0 0 360 200" className="block h-auto w-full" aria-hidden="true">
        {/* Sun and clouds */}
        <circle cx="300" cy="40" r="18" fill="#ffd27a" />
        <ellipse cx="70" cy="38" rx="26" ry="8" fill="#ffffff" opacity="0.8" />
        <ellipse cx="215" cy="26" rx="20" ry="6" fill="#ffffff" opacity="0.7" />

        {/* City behind */}
        <rect x="8" y="96" width="44" height="84" fill="#10223a" opacity="0.25" />
        <rect x="56" y="76" width="34" height="104" fill="#10223a" opacity="0.3" />
        <rect x="262" y="86" width="40" height="94" fill="#10223a" opacity="0.3" />
        <rect x="306" y="110" width="48" height="70" fill="#10223a" opacity="0.25" />

        {/* SoulMart HQ */}
        <rect x="112" y="36" width="134" height="144" rx="4" fill="#10223a" />
        <rect x="112" y="36" width="134" height="20" rx="4" fill="#ff7a1a" />
        <text x="179" y="50.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff" fontFamily="sans-serif">
          SoulMart
        </text>
        {windows(124, 64, 9, 6, (c, r) => (c * 3 + r * 5) % 7 === 0)}
        <rect x="166" y="160" width="26" height="20" rx="2" fill="#4fb3e8" />
        <line x1="179" y1="160" x2="179" y2="180" stroke="#10223a" strokeWidth="1.5" />

        {/* Street */}
        <rect x="0" y="180" width="360" height="20" fill="#cfe3f0" />
        <rect x="0" y="180" width="360" height="3" fill="#10223a" opacity="0.15" />
      </svg>
      <div className="absolute bottom-[3%] left-[6%] w-[16%] max-w-24">
        <InternAvatar variant="woman" size={120} className="h-auto w-full" />
      </div>
      <div className="absolute bottom-[3%] right-[6%] w-[16%] max-w-24">
        <InternAvatar variant="man" size={120} className="h-auto w-full" />
      </div>
    </div>
  );
}
