import { useState } from "react";
import { EMOJI_GROUPS } from "@/constants";
import { cn } from "@/utils/cn";

export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const [active, setActive] = useState(EMOJI_GROUPS[0].id);
  const group = EMOJI_GROUPS.find((g) => g.id === active) ?? EMOJI_GROUPS[0];

  return (
    <div className="w-[min(88vw,320px)]">
      <div className="flex border-b border-line px-1.5" role="tablist">
        {EMOJI_GROUPS.map((g) => (
          <button
            key={g.id}
            role="tab"
            aria-selected={active === g.id}
            aria-label={g.label}
            title={g.label}
            onClick={() => setActive(g.id)}
            className={cn(
              "flex-1 border-b-2 py-2.5 text-lg transition",
              active === g.id ? "border-primary" : "border-transparent opacity-60 hover:opacity-100",
            )}
          >
            {g.icon}
          </button>
        ))}
      </div>
      <p className="px-3 pt-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">{group.label}</p>
      <div className="scroll-thin grid max-h-[220px] grid-cols-8 gap-0.5 overflow-y-auto px-2 pb-2.5">
        {group.emojis.map((e) => (
          <button
            key={e}
            type="button"
            aria-label={`Insert ${e} emoji`}
            onClick={() => onPick(e)}
            className="flex aspect-square items-center justify-center rounded-lg text-xl transition hover:scale-110 hover:bg-ink/10"
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}
