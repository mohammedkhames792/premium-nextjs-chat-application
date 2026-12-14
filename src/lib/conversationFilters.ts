import type { Conversation, ConversationFilter } from "@/types";

export function filterConversations(list: Conversation[], filter: ConversationFilter): Conversation[] {
  switch (filter) {
    case "archived":
      return list.filter((c) => c.archived);
    case "unread":
      return list.filter((c) => !c.archived && c.unreadCount > 0);
    case "groups":
      return list.filter((c) => !c.archived && c.type === "group");
    default:
      return list.filter((c) => !c.archived);
  }
}

export const byActivity = (a: Conversation, b: Conversation) => b.lastActivity - a.lastActivity;

export function countByFilter(list: Conversation[]): Record<ConversationFilter, number> {
  return {
    all: list.filter((c) => !c.archived).length,
    unread: list.filter((c) => !c.archived && c.unreadCount > 0).length,
    groups: list.filter((c) => !c.archived && c.type === "group").length,
    archived: list.filter((c) => c.archived).length,
  };
}
