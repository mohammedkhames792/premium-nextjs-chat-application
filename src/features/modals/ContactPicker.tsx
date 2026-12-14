import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { useContactsStore } from "@/stores/contactsStore";
import { cn } from "@/utils/cn";

interface Props {
  selected: string[];
  onToggle: (id: string) => void;
  excludeIds?: string[];
}

export function ContactPicker({ selected, onToggle, excludeIds = [] }: Props) {
  const contacts = useContactsStore((s) => s.contacts);
  const [q, setQ] = useState("");
  const list = useMemo(
    () =>
      contacts
        .filter((c) => !excludeIds.includes(c.id) && c.name.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [contacts, excludeIds, q],
  );

  return (
    <div>
      <div className="mb-2 flex h-10 items-center gap-2 rounded-xl border border-line bg-ink/[0.04] px-3 focus-within:border-primary/60">
        <Search size={15} className="text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search contacts"
          aria-label="Search contacts"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70"
        />
      </div>
      <div className="scroll-thin max-h-64 space-y-0.5 overflow-y-auto">
        {list.length === 0 && <p className="py-6 text-center text-sm text-muted">No contacts found</p>}
        {list.map((c) => {
          const on = selected.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onToggle(c.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-ink/5",
                on && "bg-primary/10",
              )}
            >
              <Avatar name={c.name} src={c.avatar} hue={c.hue} status={c.status} size={38} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{c.name}</span>
                <span className="block truncate text-xs text-muted">{c.role}</span>
              </span>
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border transition",
                  on ? "border-primary bg-primary text-white" : "border-line",
                )}
              >
                {on && <Check size={12} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
