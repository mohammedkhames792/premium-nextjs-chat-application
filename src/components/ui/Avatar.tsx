import { Users } from "lucide-react";
import { useState } from "react";
import { STATUS_META } from "@/constants";
import { cn } from "@/utils/cn";
import type { PresenceStatus } from "@/types";
import { initials } from "@/utils/format";

interface AvatarProps {
  name: string;
  src?: string;
  hue?: number;
  size?: number;
  status?: PresenceStatus;
  group?: boolean;
  className?: string;
  ringClass?: string;
}

/**
 * Image or gradient initials. Broken images fall back to initials instead of a
 * blank circle; the subcomponent is keyed by `src` so the fallback resets when
 * the picture changes (no effects, no cascading renders).
 */
function AvatarVisual({
  src,
  name,
  hue,
  size,
  group,
}: Required<Pick<AvatarProps, "name" | "hue" | "size">> & Pick<AvatarProps, "src" | "group">) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      <img
        src={src}
        alt={name}
        draggable={false}
        onError={() => setBroken(true)}
        className="h-full w-full rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-label={name}
      className="flex h-full w-full select-none items-center justify-center rounded-full font-semibold text-white"
      style={{
        fontSize: Math.max(11, size * 0.36),
        background: `linear-gradient(135deg, hsl(${hue} 80% 60%), hsl(${(hue + 40) % 360} 75% 42%))`,
      }}
    >
      {group ? <Users size={size * 0.46} strokeWidth={2.2} /> : initials(name)}
    </span>
  );
}

export function Avatar({
  name,
  src,
  hue = 235,
  size = 44,
  status,
  group,
  className,
  ringClass = "border-sidebar",
}: AvatarProps) {
  const dot = Math.max(10, Math.round(size * 0.28));
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <AvatarVisual key={src ?? "initials"} src={src} name={name} hue={hue} size={size} group={group} />
      {status && (
        <span
          title={STATUS_META[status].label}
          className={cn("absolute right-0 bottom-0 rounded-full border-2", ringClass)}
          style={{ width: dot, height: dot, background: STATUS_META[status].color }}
        />
      )}
    </span>
  );
}
