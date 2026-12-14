import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { byActivity } from "@/lib/conversationFilters";
import { getConversationMeta, previewText } from "@/lib/conversationMeta";
import { forwardMessages } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { cn } from "@/utils/cn";

interface Props {
  messageIds: string[];
  conversationId: string;
  onClose: () => void;
}

export function ForwardModal({ messageIds, conversationId, onClose }: Props) {
  const conversations = useConversationsStore((s) => s.conversations);
  const contacts = useContactsStore((s) => s.contacts);
  const message = useMessagesStore((s) => s.byConversation[conversationId]?.find((m) => m.id === messageIds[0]));
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const items = useMemo(
    () =>
      conversations
        .filter((conv) => !conv.archived)
        .sort(byActivity)
        .map((conv) => ({ conv, meta: getConversationMeta(conv, contacts) }))
        .filter(({ meta }) => meta.title.toLowerCase().includes(q.trim().toLowerCase())),
    [conversations, contacts, q],
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Forward message"
      footer={
        <>
          <Button variant="secondary" block onClick={onClose}>
            Cancel
          </Button>
          <Button
            block
            disabled={selected.length === 0}
            onClick={() => {
              forwardMessages(conversationId, messageIds, selected);
              toast.success(`Forwarded to ${selected.length} ${selected.length === 1 ? "chat" : "chats"}`);
              onClose();
            }}
          >
            Forward {selected.length > 0 ? `(${selected.length})` : ""}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {message && (
          <p className="line-clamp-2 rounded-xl border-l-[3px] border-primary bg-ink/5 px-3 py-2 text-[13px] text-muted">
            {previewText(message)}
          </p>
        )}
        <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-ink/[0.04] px-3 focus-within:border-primary/60">
          <Search size={15} className="text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search chats"
            aria-label="Search chats"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70"
          />
        </div>
        <div className="scroll-thin max-h-72 space-y-0.5 overflow-y-auto">
          {items.map(({ conv, meta }) => {
            const on = selected.includes(conv.id);
            return (
              <button
                key={conv.id}
                onClick={() => setSelected((s) => (on ? s.filter((x) => x !== conv.id) : [...s, conv.id]))}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-ink/5",
                  on && "bg-primary/10",
                )}
              >
                <Avatar
                  name={meta.title}
                  src={meta.avatar}
                  hue={meta.hue}
                  group={meta.isGroup && !meta.avatar}
                  size={38}
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{meta.title}</span>
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full border",
                    on ? "border-primary bg-primary text-white" : "border-line",
                  )}
                >
                  {on && <Check size={12} strokeWidth={3} />}
                </span>
              </button>
            );
          })}
          {items.length === 0 && <p className="py-6 text-center text-sm text-muted">No chats found</p>}
        </div>
      </div>
    </Modal>
  );
}
