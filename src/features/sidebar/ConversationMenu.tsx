import { Archive, ArchiveRestore, BellOff, Bell, CheckCheck, MailOpen, Mail, Pin, PinOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FloatingMenu, MenuDivider, MenuItem } from "@/components/ui/FloatingMenu";
import { type AnchorRect } from "@/components/ui/anchor";
import { deleteConversation, markConversationUnread } from "@/services/chatService";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import type { Conversation } from "@/types";

interface Props {
  conv: Conversation;
  title: string;
  anchor: AnchorRect | null;
  onClose: () => void;
}

export function ConversationMenu({ conv, title, anchor, onClose }: Props) {
  const store = useConversationsStore.getState;
  const [confirm, setConfirm] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const run = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <>
      <FloatingMenu anchor={anchor} onClose={onClose} className="w-56 py-1.5">
        <MenuItem
          icon={conv.pinned ? <PinOff size={16} /> : <Pin size={16} />}
          label={conv.pinned ? "Unpin chat" : "Pin chat"}
          onClick={run(() => {
            if (conv.archived) return toast.info("Unarchive the chat to pin it");
            store().togglePin(conv.id);
            toast.success(conv.pinned ? "Chat unpinned" : "Chat pinned");
          })}
        />
        <MenuItem
          icon={conv.muted ? <Bell size={16} /> : <BellOff size={16} />}
          label={conv.muted ? "Unmute notifications" : "Mute notifications"}
          onClick={run(() => {
            store().toggleMute(conv.id);
            toast.success(conv.muted ? "Notifications on" : "Chat muted");
          })}
        />
        {conv.unreadCount > 0 ? (
          <MenuItem
            icon={<MailOpen size={16} />}
            label="Mark as read"
            onClick={run(() => {
              store().setUnread(conv.id, 0);
              toast.success("Marked as read");
            })}
          />
        ) : (
          <MenuItem
            icon={<Mail size={16} />}
            label="Mark as unread"
            onClick={run(() => markConversationUnread(conv.id))}
          />
        )}
        <MenuItem
          icon={conv.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
          label={conv.archived ? "Unarchive" : "Archive"}
          onClick={run(() => {
            store().toggleArchive(conv.id);
            toast.success(conv.archived ? "Chat restored" : "Chat archived");
          })}
        />
        <MenuItem
          icon={<CheckCheck size={16} />}
          label="Clear messages"
          onClick={() => {
            onClose();
            setConfirmClear(true);
          }}
        />
        <MenuDivider />
        <MenuItem
          danger
          icon={<Trash2 size={16} />}
          label="Delete chat"
          onClick={() => {
            onClose();
            setConfirm(true);
          }}
        />
      </FloatingMenu>
      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all messages?"
        description={`Every message in “${title}” will be removed from this device. The conversation itself stays in your list.`}
        confirmLabel="Clear"
        onConfirm={() => {
          useMessagesStore.getState().clearConversation(conv.id);
          store().setUnread(conv.id, 0);
          toast.success("Messages cleared");
        }}
      />
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete this conversation?"
        description={`“${title}” and all of its messages will be permanently removed from this device.`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteConversation(conv.id);
          toast.success("Conversation deleted");
        }}
      />
    </>
  );
}
