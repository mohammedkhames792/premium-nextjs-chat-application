import { describe, expect, it } from "vitest";
import { byActivity, countByFilter, filterConversations } from "@/lib/conversationFilters";
import type { Conversation } from "@/types";

const base: Omit<Conversation, "id" | "type"> = {
  hue: 200,
  participantIds: ["me", "c1"],
  adminIds: [],
  pinned: false,
  archived: false,
  muted: false,
  unreadCount: 0,
  createdAt: 1,
  lastActivity: 1,
};

const conv = (id: string, patch: Partial<Conversation>): Conversation => ({ ...base, id, type: "direct", ...patch });

const list: Conversation[] = [
  conv("a", { unreadCount: 3, lastActivity: 10 }),
  conv("b", { type: "group", lastActivity: 5 }),
  conv("c", { archived: true, lastActivity: 50 }),
  conv("d", { type: "group", unreadCount: 1, lastActivity: 1 }),
];

describe("filterConversations", () => {
  it("hides archived chats outside the archived filter", () => {
    expect(filterConversations(list, "all").map((c) => c.id)).toEqual(["a", "b", "d"]);
    expect(filterConversations(list, "unread").map((c) => c.id)).toEqual(["a", "d"]);
    expect(filterConversations(list, "groups").map((c) => c.id)).toEqual(["b", "d"]);
    expect(filterConversations(list, "archived").map((c) => c.id)).toEqual(["c"]);
  });
});

describe("countByFilter", () => {
  it("counts each filter bucket", () => {
    expect(countByFilter(list)).toEqual({ all: 3, unread: 2, groups: 2, archived: 1 });
  });
});

describe("byActivity", () => {
  it("sorts newest activity first", () => {
    expect([...list].sort(byActivity).map((c) => c.id)).toEqual(["c", "a", "b", "d"]);
  });
});
