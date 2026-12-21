// The player's character: a portrait of their 3D intro character (rendered
// once from the Mixamo model into public/avatars/, about 8 KB each).
// `walking` adds a gentle bob while the character moves along the map; it
// switches off for people who ask their device for less motion.
import type { Avatar } from "@/lib/progress";

type Props = {
  variant: Avatar;
  /** Diameter in pixels. */
  size?: number;
  walking?: boolean;
  /** Describe the character for screen readers. Leave out when it's decoration. */
  label?: string;
  className?: string;
};

export function InternAvatar({ variant, size = 96, walking = false, label, className }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny local image; next/image adds nothing here
    <img
      src={`/avatars/${variant}.webp`}
      width={size}
      height={size}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      className={`aq-avatar shrink-0 rounded-full bg-gradient-to-b from-slate-200 to-slate-400 object-cover ring-2 ring-white ${
        walking ? "aq-walking" : ""
      } ${className ?? ""}`}
      style={{ width: size, height: size }}
    />
  );
}
