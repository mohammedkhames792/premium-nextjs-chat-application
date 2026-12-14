import { Archive, Inbox, MessageSquarePlus } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { byActivity, countByFilter, filterConversations } from "@/lib/conversationFilters";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useUiStore } from "@/stores/uiStore";
import type { ConversationFilter } from "@/types";
import { cn } from "@/utils/cn";
import { ConversationItem } from "./ConversationItem";

const FILTERS: { id: ConversationFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "groups", label: "Groups" },
  { id: "archived", label: "Archived" },
];

export function FilterTabs() {
  const filter = useUiStore((s) => s.filter);
  const setFilter = useUiStore((s) => s.setFilter);
  const conversations = useConversationsStore((s) => s.conversations);
  const counts = useMemo(() => countByFilter(conversations), [conversations]);

  return (
    <div
      className="scroll-thin -mb-1 flex gap-1.5 overflow-x-auto px-4 pb-3 [mask-image:linear-gradient(to_right,black_92%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="Conversation filters"
    >
      {FILTERS.map((f) => (
        <button
          key={f.id}
          role="tab"
          aria-selected={filter === f.id}
          onClick={() => setFilter(f.id)}
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition",
            filter === f.id
              ? "brand-gradient text-white shadow-md shadow-primary/25"
              : "bg-ink/5 text-muted hover:bg-ink/10 hover:text-ink",
          )}
        >
          {f.label}
          {f.id !== "all" && counts[f.id] > 0 && (
            <span
              className={cn(
                "rounded-full px-1.5 text-[10px] leading-4 font-bold",
                filter === f.id ? "bg-white/25" : "bg-ink/10",
              )}
            >
              {counts[f.id]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function Section({ label, compact }: { label: string; compact?: boolean }) {
  return compact ? (
    <div className="mx-3 my-1.5 h-px bg-line" />
  ) : (
    <p className="px-4 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">{label}</p>
  );
}

export function ConversationList({ compact }: { compact?: boolean }) {
  const conversations = useConversationsStore((s) => s.conversations);
  const activeId = useConversationsStore((s) => s.activeId);
  const filter = useUiStore((s) => s.filter);
  const openModal = useUiStore((s) => s.openModal);

  const { pinned, others } = useMemo(() => {
    const list = filterConversations(conversations, filter).sort(byActivity);
    return filter === "all"
      ? { pinned: list.filter((c) => c.pinned), others: list.filter((c) => !c.pinned) }
      : { pinned: [], others: list };
  }, [conversations, filter]);

  if (pinned.length + others.length === 0) {
    const Icon = filter === "archived" ? Archive : Inbox;
    const text = {
      all: "No conversations yet",
      unread: "You're all caught up",
      groups: "No group chats",
      archived: "No archived chats",
    }[filter];
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink/5 text-muted">
          <Icon size={26} />
        </span>
        {!compact && <p className="text-sm text-muted">{text}</p>}
        {filter === "all" && !compact && (
          <Button icon={<MessageSquarePlus size={16} />} onClick={() => openModal({ type: "newChat" })}>
            Start a chat
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-3">
      {pinned.length > 0 && (
        <>
          <Section label="Pinned" compact={compact} />
          {pinned.map((c) => (
            <ConversationItem key={c.id} conv={c} active={c.id === activeId} compact={compact} />
          ))}
        </>
      )}
      {others.length > 0 && (
        <>
          {(pinned.length > 0 || filter === "archived") && (
            <Section label={filter === "archived" ? "Archived" : "All chats"} compact={compact} />
          )}
          {others.map((c) => (
            <ConversationItem key={c.id} conv={c} active={c.id === activeId} compact={compact} />
          ))}
        </>
      )}
    </div>
  );
}
