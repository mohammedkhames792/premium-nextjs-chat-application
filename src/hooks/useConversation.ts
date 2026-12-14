import { useMemo } from "react";
import { getConversationMeta, type ConversationMeta } from "@/lib/conversationMeta";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import type { Conversation } from "@/types";

export function useConversationMeta(conv: Conversation | undefined): ConversationMeta | null {
  const contacts = useContactsStore((s) => s.contacts);
  return useMemo(() => (conv ? getConversationMeta(conv, contacts) : null), [conv, contacts]);
}

export function useActiveConversation(): Conversation | undefined {
  return useConversationsStore((s) => s.conversations.find((c) => c.id === s.activeId));
}
