import { UserPlus } from "lucide-react";
import { useMemo } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { STATUS_META } from "@/constants";
import { formatLastSeen } from "@/utils/format";
import { startDirectChat } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { useUiStore } from "@/stores/uiStore";
import type { Contact } from "@/types";

function ContactRow({ c }: { c: Contact }) {
  return (
    <button
      onClick={() => startDirectChat(c.id)}
      className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-ink/5"
    >
      <Avatar name={c.name} src={c.avatar} hue={c.hue} status={c.status} size={42} />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium text-ink">{c.name}</p>
        <p className="truncate text-xs text-muted">
          {c.status === "offline" ? formatLastSeen(c.lastSeen) : `${STATUS_META[c.status].label} · ${c.role}`}
        </p>
      </div>
    </button>
  );
}

export function ContactList() {
  const contacts = useContactsStore((s) => s.contacts);
  const openModal = useUiStore((s) => s.openModal);

  const sorted = useMemo(() => {
    const online = contacts.filter((c) => c.status !== "offline").sort((a, b) => a.name.localeCompare(b.name));
    const offline = contacts.filter((c) => c.status === "offline").sort((a, b) => a.name.localeCompare(b.name));
    return { online, offline };
  }, [contacts]);

  return (
    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-3">
      <button
        onClick={() => openModal({ type: "newChat" })}
        className="mb-1 flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-ink/5"
      >
        <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-primary/15 text-primary">
          <UserPlus size={18} />
        </span>
        <span className="text-[15px] font-medium text-ink">Add new contact</span>
      </button>
      <p className="px-4 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">
        Available — {sorted.online.length}
      </p>
      {sorted.online.map((c) => (
        <ContactRow key={c.id} c={c} />
      ))}
      <p className="px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">
        Offline — {sorted.offline.length}
      </p>
      {sorted.offline.map((c) => (
        <ContactRow key={c.id} c={c} />
      ))}
    </div>
  );
}
