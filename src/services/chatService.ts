import { toast } from "sonner";
import { ME_ID } from "@/constants";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useNotificationsStore } from "@/stores/notificationsStore";
import { useUiStore } from "@/stores/uiStore";
import type { Attachment, Conversation } from "@/types";
import { notifyIncoming } from "./notificationService";

const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

/** Selects a conversation, clears its unread state and remembers where the unread block started. */
export function openConversation(id: string) {
  const convs = useConversationsStore.getState();
  const conv = convs.conversations.find((c) => c.id === id);
  if (!conv) return;
  const ui = useUiStore.getState();
  const msgs = useMessagesStore.getState().byConversation[id] ?? [];

  if (conv.unreadCount > 0) {
    const incoming = msgs.filter((m) => m.senderId !== ME_ID && !m.system);
    const first = incoming[Math.max(0, incoming.length - conv.unreadCount)];
    ui.setUnreadAnchor(first ? { conversationId: id, messageId: first.id, count: conv.unreadCount } : null);
  } else if (ui.unreadAnchor && !(ui.unreadAnchor.conversationId === id && convs.activeId === id)) {
    ui.setUnreadAnchor(null);
  }

  convs.setUnread(id, 0);
  convs.setActive(id);
  useNotificationsStore.getState().markConversationRead(id);
  ui.setMobileScreen("chat");
  ui.setInfoDrawer(false);
  ui.setReplyingTo(null);
  ui.setEditing(null);
  ui.setConvSearch("");
}

/** Leaves the thread: clears the active chat and returns to the conversation list. */
export function closeConversation() {
  const convs = useConversationsStore.getState();
  if (convs.activeId) convs.setUnread(convs.activeId, 0);
  convs.setActive(null);
  const ui = useUiStore.getState();
  ui.setMobileScreen("list");
  ui.setInfoDrawer(false);
  ui.setReplyingTo(null);
  ui.setEditing(null);
  ui.setConvSearch("");
  ui.setUnreadAnchor(null);
}

export function startDirectChat(contactId: string) {
  const contact = useContactsStore.getState().contacts.find((c) => c.id === contactId);
  if (!contact) return;
  const id = useConversationsStore.getState().ensureDirect(contactId, contact.hue);
  useUiStore.getState().setFilter("all");
  openConversation(id);
}

/** Delivers a message from someone else into a conversation and handles unread/notifications. */
export function receiveMessage(conversationId: string, senderId: string, text: string, attachments: Attachment[] = []) {
  const conv = useConversationsStore.getState().conversations.find((c) => c.id === conversationId);
  if (!conv) return;
  const message = useMessagesStore.getState().append({ conversationId, senderId, text, attachments, status: "read" });
  const store = useConversationsStore.getState();
  store.touch(conversationId, message.createdAt);

  const ui = useUiStore.getState();
  const visible = typeof document === "undefined" || document.visibilityState === "visible";
  const viewing = store.activeId === conversationId && visible && (isDesktop() || ui.mobileScreen === "chat");
  if (!viewing) {
    store.incrementUnread(conversationId);
    notifyIncoming(conv, message, openConversation);
  }
}

export function markConversationUnread(conversationId: string, fromMessageId?: string) {
  const msgs = useMessagesStore.getState().byConversation[conversationId] ?? [];
  let count = 1;
  if (fromMessageId) {
    const idx = msgs.findIndex((m) => m.id === fromMessageId);
    if (idx >= 0) count = Math.max(1, msgs.slice(idx).filter((m) => m.senderId !== ME_ID && !m.system).length);
  }
  const convs = useConversationsStore.getState();
  convs.setUnread(conversationId, count);
  if (convs.activeId === conversationId) closeConversation();
  toast.success("Marked as unread");
}

export function deleteConversation(id: string) {
  useMessagesStore.getState().clearConversation(id);
  useNotificationsStore.getState().removeForConversation(id);
  useConversationsStore.getState().remove(id);
  if (useConversationsStore.getState().activeId === null) useUiStore.getState().setMobileScreen("list");
}

export function forwardMessages(fromConversationId: string, messageIds: string[], targetIds: string[]) {
  const source = (useMessagesStore.getState().byConversation[fromConversationId] ?? [])
    .filter((m) => messageIds.includes(m.id) && !m.deleted)
    .sort((a, b) => a.createdAt - b.createdAt);
  const store = useMessagesStore.getState();
  const validTargets = targetIds.filter((id) =>
    useConversationsStore.getState().conversations.some((c) => c.id === id),
  );
  for (const target of validTargets) {
    for (const m of source) {
      const sent = store.append({
        conversationId: target,
        senderId: ME_ID,
        text: m.text,
        attachments: m.attachments,
        forwarded: true,
        status: "sent",
      });
      useConversationsStore.getState().touch(target, sent.createdAt);
    }
  }
}

// ── Group management ────────────────────────────────────────────────────────

const system = (conversationId: string, text: string) =>
  useMessagesStore.getState().append({ conversationId, senderId: "system", text, system: true, status: "read" });

function names(ids: string[]): string {
  const contacts = useContactsStore.getState().contacts;
  return ids.map((id) => contacts.find((c) => c.id === id)?.name ?? "Someone").join(", ");
}

export function createGroup(name: string, memberIds: string[], avatar?: string): Conversation {
  const conv = useConversationsStore.getState().createGroup({ name, memberIds, avatar });
  system(conv.id, `You created the group “${name}”`);
  system(conv.id, `You added ${names(memberIds)}`);
  return conv;
}

export function renameGroup(id: string, name: string) {
  useConversationsStore.getState().update(id, { name });
  system(id, `You renamed the group to “${name}”`);
}

export function setGroupAvatar(id: string, avatar: string) {
  useConversationsStore.getState().update(id, { avatar });
  system(id, "You changed the group photo");
}

export function addMembers(id: string, ids: string[]) {
  if (!ids.length) return;
  useConversationsStore.getState().addParticipants(id, ids);
  system(id, `You added ${names(ids)}`);
}

export function removeMember(id: string, memberId: string) {
  useConversationsStore.getState().removeParticipant(id, memberId);
  system(id, `You removed ${names([memberId])}`);
}

export function leaveGroup(id: string) {
  deleteConversation(id);
  toast.success("You left the group");
}
