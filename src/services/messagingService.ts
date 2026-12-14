import { ME_ID } from "@/constants";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import type { Attachment } from "@/types";
import { scheduleReply } from "./simulationService";

interface SendInput {
  conversationId: string;
  text: string;
  attachments?: Attachment[];
  replyToId?: string;
}

/** Sends the user's message, advances its delivery state and triggers simulated replies. */
export function sendMessage({ conversationId, text, attachments = [], replyToId }: SendInput) {
  const clean = text.trim();
  if (!clean && attachments.length === 0) return;
  const messages = useMessagesStore.getState();
  const message = messages.append({
    conversationId,
    senderId: ME_ID,
    text: clean,
    attachments,
    replyToId,
    status: "sending",
  });
  useConversationsStore.getState().touch(conversationId, message.createdAt);
  // Opening/sending in a chat means "seen" — keeps the badge honest if it was still set.
  useConversationsStore.getState().setUnread(conversationId, 0);
  window.setTimeout(() => useMessagesStore.getState().setStatusFor(conversationId, message.id, "sent"), 350);
  scheduleReply(conversationId, message);
}
