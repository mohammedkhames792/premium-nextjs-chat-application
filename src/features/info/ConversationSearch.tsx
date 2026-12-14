import { Search, X } from "lucide-react";
import { useMemo } from "react";
import { Highlight } from "@/components/ui/Highlight";
import { ME_ID } from "@/constants";
import { useContactsStore } from "@/stores/contactsStore";
import { EMPTY_MESSAGES, useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import { formatListTime } from "@/utils/format";

export function ConversationSearch({ conversationId }: { conversationId: string }) {
  const query = useUiStore((s) => s.convSearch);
  const setQuery = useUiStore((s) => s.setConvSearch);
  const scrollToMessage = useUiStore((s) => s.scrollToMessage);
  const setInfoDrawer = useUiStore((s) => s.setInfoDrawer);
  const messages = useMessagesStore((s) => s.byConversation[conversationId] ?? EMPTY_MESSAGES);
  const contacts = useContactsStore((s) => s.contacts);
  const q = query.trim().toLowerCase();

  const matches = useMemo(
    () => (q ? messages.filter((m) => !m.deleted && !m.system && m.text.toLowerCase().includes(q)).reverse() : []),
    [messages, q],
  );

  return (
    <section>
      <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-ink/[0.04] px-3 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
        <Search size={15} className="text-muted" />
        <input
          id="conv-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search in conversation"
          aria-label="Search in conversation"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70"
        />
        {query && (
          <button aria-label="Clear" onClick={() => setQuery("")} className="text-muted hover:text-ink">
            <X size={14} />
          </button>
        )}
      </div>
      {q && (
        <div className="mt-2">
          <p className="px-1 pb-1 text-xs text-muted">
            {matches.length} {matches.length === 1 ? "result" : "results"}
          </p>
          <div className="scroll-thin max-h-56 space-y-0.5 overflow-y-auto">
            {matches.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  scrollToMessage(m.id);
                  setInfoDrawer(false);
                }}
                className="block w-full rounded-xl px-3 py-2 text-left hover:bg-ink/5"
              >
                <span className="flex justify-between gap-2 text-xs">
                  <span className="font-medium text-ink">
                    {m.senderId === ME_ID ? "You" : (contacts.find((c) => c.id === m.senderId)?.name ?? "Unknown")}
                  </span>
                  <span className="text-muted">{formatListTime(m.createdAt)}</span>
                </span>
                <span className="line-clamp-2 text-[13px] text-muted">
                  <Highlight text={m.text} query={query} />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
