// The player's intern character, drawn in SVG so it stays sharp at any size
// and needs no image files. `walking` swings the legs (see globals.css); the
// animation switches off for people who ask their device for less motion.
import type { Avatar } from "@/lib/progress";

type Props = {
  variant: Avatar;
  /** Height in pixels. The width follows (2 : 3). */
  size?: number;
  walking?: boolean;
  /** Describe the character for screen readers. Leave out when it's decoration. */
  label?: string;
  className?: string;
};

const skin = "#e8b48f";
const hair = "#2b1d14";
const suit = "#10223a"; // ink
const shirt = "#ffffff";
const tie = "#ff7a1a"; // ember
const lanyard = "#4fb3e8"; // sky

export function InternAvatar({ variant, size = 96, walking = false, label, className }: Props) {
  const woman = variant === "woman";
  return (
    <svg
      viewBox="0 0 64 96"
      width={(size * 2) / 3}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`${walking ? "aq-walking" : ""} ${className ?? ""}`}
    >
      {/* Shadow */}
      <ellipse cx="32" cy="92" rx="16" ry="3" fill="#10223a" opacity="0.15" />

      {/* Legs and shoes */}
      <g className="aq-leg aq-leg-left">
        <rect x="23" y="62" width="8" height="26" rx="3" fill={suit} />
        <rect x="21" y="86" width="11" height="5" rx="2.5" fill="#1d1d1d" />
      </g>
      <g className="aq-leg aq-leg-right">
        <rect x="33" y="62" width="8" height="26" rx="3" fill={suit} />
        <rect x="32" y="86" width="11" height="5" rx="2.5" fill="#1d1d1d" />
      </g>

      {/* Long hair sits behind the body */}
      {woman && <path d="M17 26 C15 44 18 52 22 54 L42 54 C46 52 49 44 47 26 Z" fill={hair} />}

      {/* Arms */}
      <g className="aq-arm aq-arm-left">
        <rect x="12" y="38" width="8" height="24" rx="4" fill={suit} />
        <circle cx="16" cy="63" r="3.5" fill={skin} />
      </g>
      <g className="aq-arm aq-arm-right">
        <rect x="44" y="38" width="8" height="24" rx="4" fill={suit} />
        <circle cx="48" cy="63" r="3.5" fill={skin} />
      </g>

      {/* Blazer, shirt and tie or collar */}
      <path d="M18 40 Q18 34 26 34 L38 34 Q46 34 46 40 L46 66 L18 66 Z" fill={suit} />
      <path d="M27 34 L37 34 L35 52 L29 52 Z" fill={shirt} />
      {woman ? (
        <circle cx="32" cy="40" r="2" fill={tie} />
      ) : (
        <path d="M31 36 L33 36 L34.5 48 L32 51 L29.5 48 Z" fill={tie} />
      )}

      {/* Lanyard and SoulMart staff badge */}
      <path d="M26 34 L30 50 M38 34 L34 50" stroke={lanyard} strokeWidth="1.6" fill="none" />
      <rect x="28" y="50" width="8" height="10" rx="1.5" fill="#ffffff" stroke={lanyard} strokeWidth="1.2" />
      <rect x="29.5" y="52" width="5" height="2" rx="1" fill={tie} />

      {/* Neck and head */}
      <rect x="29" y="28" width="6" height="7" fill={skin} />
      <circle cx="32" cy="20" r="12" fill={skin} />

      {/* Hair on top */}
      {woman ? (
        <path d="M19 20 C19 8 26 5 32 5 C40 5 46 9 45 21 C42 15 36 12 30 13 C25 14 22 17 19 20 Z" fill={hair} />
      ) : (
        <path d="M20 17 C20 9 26 6 33 6 C40 6 45 10 44 18 C41 14 36 12 31 12 C26 12 23 14 20 17 Z" fill={hair} />
      )}

      {/* Face */}
      <circle cx="27.5" cy="21" r="1.4" fill="#1d1d1d" />
      <circle cx="36.5" cy="21" r="1.4" fill="#1d1d1d" />
      <path d="M28.5 25.5 Q32 28.5 35.5 25.5" stroke="#1d1d1d" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
