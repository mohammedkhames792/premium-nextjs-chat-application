import { BellOff, ChevronDown, Pin } from "lucide-react";
import { memo, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { pointAnchor, rectOf, type AnchorRect } from "@/components/ui/anchor";
import { useConversationMeta } from "@/hooks/useConversation";
import { useLongPress } from "@/hooks/useLongPress";
import { previewText } from "@/lib/conversationMeta";
import { openConversation } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useTypingStore } from "@/stores/typingStore";
import { ME_ID } from "@/constants";
import type { Conversation } from "@/types";
import { cn } from "@/utils/cn";
import { formatListTime } from "@/utils/format";
import { ConversationMenu } from "./ConversationMenu";

interface Props {
  conv: Conversation;
  active: boolean;
  compact?: boolean;
}

function ConversationItemBase({ conv, active, compact }: Props) {
  const meta = useConversationMeta(conv);
  const last = useMessagesStore((s) => {
    const list = s.byConversation[conv.id];
    return list ? list[list.length - 1] : undefined;
  });
  const typingIds = useTypingStore((s) => s.typing[conv.id]);
  const contacts = useContactsStore((s) => s.contacts);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const longPress = useLongPress((x, y) => setAnchor(pointAnchor(x, y)));

  if (!meta) return null;
  const unread = conv.unreadCount;
  const typing = typingIds && typingIds.length > 0;

  let preview = previewText(last);
  if (last && !last.deleted && !last.system) {
    if (last.senderId === ME_ID) preview = `You: ${preview}`;
    else if (conv.type === "group")
      preview = `${contacts.find((c) => c.id === last.senderId)?.name.split(" ")[0] ?? ""}: ${preview}`;
  }
  let typingLabel = "typing…";
  if (typing && conv.type === "group") {
    typingLabel = `${contacts.find((c) => c.id === typingIds[0])?.name.split(" ")[0] ?? "Someone"} is typing…`;
  }

  const openMenu = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAnchor(pointAnchor(e.clientX, e.clientY));
  };

  if (compact) {
    return (
      <>
        <button
          onClick={() => openConversation(conv.id)}
          onContextMenu={openMenu}
          title={meta.title}
          aria-label={meta.title}
          aria-current={active ? "true" : undefined}
          className={cn(
            "relative flex w-full justify-center rounded-2xl py-2 transition hover:bg-ink/5",
            active && "bg-primary/15",
          )}
        >
          <Avatar
            name={meta.title}
            src={meta.avatar}
            hue={meta.hue}
            group={meta.isGroup && !meta.avatar}
            status={meta.status}
            size={44}
          />
          {unread > 0 && (
            <span className="absolute top-1 right-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ring-2 ring-sidebar">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
        <ConversationMenu conv={conv} title={meta.title} anchor={anchor} onClose={() => setAnchor(null)} />
      </>
    );
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => openConversation(conv.id)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openConversation(conv.id)}
        onContextMenu={openMenu}
        aria-current={active ? "true" : undefined}
        aria-label={`${meta.title}${unread > 0 ? `, ${unread} unread` : ""}`}
        {...longPress}
        className={cn(
          "group relative flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors select-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none",
          active ? "bg-primary/15 ring-1 ring-primary/30" : "hover:bg-ink/5",
        )}
      >
        {active && <span className="brand-gradient absolute top-3 bottom-3 left-0 w-1 rounded-r-full" />}
        <Avatar
          name={meta.title}
          src={meta.avatar}
          hue={meta.hue}
          group={meta.isGroup && !meta.avatar}
          status={meta.status}
          size={48}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={cn("truncate text-[15px]", unread > 0 ? "font-semibold text-ink" : "font-medium text-ink")}
            >
              {meta.title}
            </span>
            {conv.pinned && <Pin size={12} className="shrink-0 rotate-45 text-muted" />}
            {conv.muted && <BellOff size={12} className="shrink-0 text-muted" />}
            <span className={cn("ml-auto shrink-0 text-xs", unread > 0 ? "font-medium text-accent" : "text-muted")}>
              {formatListTime(conv.lastActivity)}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <p
              className={cn(
                "min-w-0 flex-1 truncate text-sm",
                typing ? "font-medium text-accent" : unread > 0 ? "text-ink/90" : "text-muted",
              )}
            >
              {typing ? typingLabel : preview}
            </p>
            {unread > 0 && (
              <span
                className={cn(
                  "flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white",
                  conv.muted ? "bg-muted/60" : "brand-gradient",
                )}
              >
                {unread > 99 ? "99+" : unread}
              </span>
            )}
            <button
              aria-label="Conversation options"
              onClick={(e) => {
                e.stopPropagation();
                setAnchor(rectOf(e.currentTarget));
              }}
              className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted hover:bg-ink/10 hover:text-ink group-hover:flex"
            >
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </div>
      <ConversationMenu conv={conv} title={meta.title} anchor={anchor} onClose={() => setAnchor(null)} />
    </>
  );
}

export const ConversationItem = memo(ConversationItemBase);
