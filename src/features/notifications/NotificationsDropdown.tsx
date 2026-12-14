import { Bell, BellOff, CheckCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { FloatingMenu } from "@/components/ui/FloatingMenu";
import { rectOf, type AnchorRect } from "@/components/ui/anchor";
import { IconButton } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { getConversationMeta } from "@/lib/conversationMeta";
import { openConversation } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useNotificationsStore } from "@/stores/notificationsStore";
import { formatListTime } from "@/utils/format";
import { cn } from "@/utils/cn";

export function NotificationsDropdown() {
  const items = useNotificationsStore((s) => s.items);
  const markRead = useNotificationsStore((s) => s.markRead);
  const markAll = useNotificationsStore((s) => s.markAllRead);
  const clear = useNotificationsStore((s) => s.clear);
  const conversations = useConversationsStore((s) => s.conversations);
  const contacts = useContactsStore((s) => s.contacts);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const unread = items.filter((i) => !i.read).length;

  return (
    <>
      <span className="relative">
        <IconButton
          label={unread ? `Notifications (${unread} unread)` : "Notifications"}
          onClick={(e) => setAnchor(anchor ? null : rectOf(e.currentTarget))}
          active={Boolean(anchor)}
        >
          <Bell size={19} />
        </IconButton>
        {unread > 0 && (
          <span className="pointer-events-none absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-sidebar">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </span>
      <FloatingMenu anchor={anchor} onClose={() => setAnchor(null)} align="start" className="w-[min(92vw,360px)]">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h3 className="text-sm font-semibold text-ink">Notifications</h3>
          <div className="flex gap-1">
            <button
              onClick={markAll}
              disabled={unread === 0}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-accent hover:bg-accent/10 disabled:opacity-40"
            >
              <CheckCheck size={14} /> Mark all read
            </button>
            <button
              onClick={clear}
              disabled={items.length === 0}
              aria-label="Clear notifications"
              className="rounded-lg p-1.5 text-muted hover:bg-ink/10 hover:text-ink disabled:opacity-40"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        <div className="scroll-thin max-h-[380px] overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <BellOff size={28} className="text-muted" />
              <p className="text-sm text-muted">You're all caught up. New message alerts will show up here.</p>
            </div>
          ) : (
            items.map((n) => {
              const conv = conversations.find((c) => c.id === n.conversationId);
              const meta = conv ? getConversationMeta(conv, contacts) : null;
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    markRead(n.id);
                    if (conv) openConversation(conv.id);
                    setAnchor(null);
                  }}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-ink/5",
                    !n.read && "bg-primary/[0.07]",
                  )}
                >
                  <Avatar
                    name={meta?.title ?? n.title}
                    src={meta?.avatar}
                    hue={meta?.hue}
                    group={meta?.isGroup && !meta.avatar}
                    size={38}
                    ringClass="border-elevated"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn("truncate text-sm", n.read ? "text-ink/80" : "font-semibold text-ink")}>
                        {n.title}
                      </p>
                      <span className="shrink-0 text-[11px] text-muted">{formatListTime(n.createdAt)}</span>
                    </div>
                    <p className="line-clamp-2 text-[13px] text-muted">{n.body}</p>
                  </div>
                  {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />}
                </button>
              );
            })
          )}
        </div>
      </FloatingMenu>
    </>
  );
}
