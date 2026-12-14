import { Copy, Forward, Mail, Pencil, Pin, PinOff, Plus, Reply, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmojiPicker } from "@/components/EmojiPicker";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FloatingMenu, MenuDivider, MenuItem } from "@/components/ui/FloatingMenu";
import { type AnchorRect } from "@/components/ui/anchor";
import { ME_ID, QUICK_REACTIONS } from "@/constants";
import { markConversationUnread } from "@/services/chatService";
import { useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import type { Message } from "@/types";
import { cn } from "@/utils/cn";
import { copyText } from "@/utils/clipboard";

interface Props {
  message: Message;
  anchor: AnchorRect | null;
  onClose: () => void;
  /** Open directly on the emoji picker (used by the quick-react button). */
  startWithEmoji?: boolean;
}

export function MessageMenu({ message, anchor, onClose, startWithEmoji }: Props) {
  const [view, setView] = useState<"menu" | "emoji">("menu");
  const [confirm, setConfirm] = useState(false);
  // Re-opening the menu always starts from the requested view (adjusted during
  // render instead of in an effect → no cascading render).
  const [openedFor, setOpenedFor] = useState<AnchorRect | null>(null);
  if (anchor !== openedFor) {
    setOpenedFor(anchor);
    if (anchor) setView(startWithEmoji ? "emoji" : "menu");
  }
  const store = useMessagesStore.getState;
  const ui = useUiStore.getState;
  const mine = message.senderId === ME_ID;

  const react = (emoji: string) => {
    store().toggleReaction(message.conversationId, message.id, emoji, ME_ID);
    onClose();
  };
  const run = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <>
      <FloatingMenu
        anchor={anchor}
        onClose={onClose}
        align={mine ? "end" : "start"}
        className={cn(view === "emoji" ? "" : "w-60")}
      >
        {view === "emoji" ? (
          <EmojiPicker onPick={react} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-0.5 px-2 pt-2 pb-1">
              {QUICK_REACTIONS.map((e) => (
                <button
                  key={e}
                  aria-label={`React ${e}`}
                  onClick={() => react(e)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:scale-125 hover:bg-ink/10",
                    message.reactions[e]?.includes(ME_ID) && "bg-primary/20",
                  )}
                >
                  {e}
                </button>
              ))}
              <button
                aria-label="More reactions"
                onClick={() => setView("emoji")}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/5 text-muted hover:bg-ink/10 hover:text-ink"
              >
                <Plus size={16} />
              </button>
            </div>
            <MenuDivider />
            <MenuItem icon={<Reply size={16} />} label="Reply" onClick={run(() => ui().setReplyingTo(message))} />
            {message.text && (
              <MenuItem
                icon={<Copy size={16} />}
                label="Copy text"
                onClick={run(() => {
                  void copyText(message.text).then((ok) =>
                    ok ? toast.success("Copied to clipboard") : toast.error("Couldn't copy text"),
                  );
                })}
              />
            )}
            <MenuItem
              icon={<Forward size={16} />}
              label="Forward"
              onClick={run(() =>
                ui().openModal({ type: "forward", messageIds: [message.id], conversationId: message.conversationId }),
              )}
            />
            <MenuItem
              icon={message.pinned ? <PinOff size={16} /> : <Pin size={16} />}
              label={message.pinned ? "Unpin message" : "Pin message"}
              onClick={run(() => {
                store().togglePin(message.conversationId, message.id);
                toast.success(message.pinned ? "Message unpinned" : "Message pinned");
              })}
            />
            {!mine && (
              <MenuItem
                icon={<Mail size={16} />}
                label="Mark as unread"
                onClick={run(() => markConversationUnread(message.conversationId, message.id))}
              />
            )}
            {mine && message.text && (
              <MenuItem icon={<Pencil size={16} />} label="Edit" onClick={run(() => ui().setEditing(message))} />
            )}
            <MenuDivider />
            <MenuItem
              danger
              icon={<Trash2 size={16} />}
              label="Delete"
              onClick={() => {
                onClose();
                setConfirm(true);
              }}
            />
          </>
        )}
      </FloatingMenu>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete message?"
        description="This message will be removed from the conversation for everyone."
        confirmLabel="Delete"
        onConfirm={() => {
          store().remove(message.conversationId, message.id);
          if (ui().editing?.id === message.id) ui().setEditing(null);
          if (ui().replyingTo?.id === message.id) ui().setReplyingTo(null);
          toast.success("Message deleted");
        }}
      />
    </>
  );
}
