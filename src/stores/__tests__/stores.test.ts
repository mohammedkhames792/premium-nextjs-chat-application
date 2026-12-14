import { beforeEach, describe, expect, it } from "vitest";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import { ME_ID } from "@/constants";

const convs = () => useConversationsStore.getState();

const resetStores = () => {
  useConversationsStore.getState().reset();
  useMessagesStore.getState().reset();
};

describe("conversationsStore", () => {
  beforeEach(resetStores);

  it("seeds demo conversations with messages", () => {
    expect(convs().conversations.length).toBeGreaterThan(0);
    const first = convs().conversations[0];
    expect(useMessagesStore.getState().byConversation[first.id]?.length).toBeGreaterThan(0);
  });

  it("reuses an existing direct conversation", () => {
    const seeded = convs().conversations.find((c) => c.type === "direct" && !c.archived)!;
    const first = convs().ensureDirect(seeded.contactId!, seeded.hue);
    const second = convs().ensureDirect(seeded.contactId!, seeded.hue);
    expect(first).toBe(second);
    expect(first).toBe(seeded.id);
  });

  it("creates a direct conversation exactly once", () => {
    const before = convs().conversations.length;
    const id = convs().ensureDirect("brand-new-contact", 200);
    expect(convs().conversations.length).toBe(before + 1);
    expect(convs().conversations.find((c) => c.id === id)?.participantIds).toEqual([ME_ID, "brand-new-contact"]);
  });

  it("unpins when archiving and clears the active chat", () => {
    const target = convs().conversations[0];
    convs().setActive(target.id);
    convs().update(target.id, { pinned: true });
    convs().toggleArchive(target.id);
    const after = convs().conversations.find((c) => c.id === target.id)!;
    expect(after.archived).toBe(true);
    expect(after.pinned).toBe(false);
    expect(convs().activeId).toBeNull();
  });

  it("never stores a negative unread count", () => {
    convs().setUnread("d1", -5);
    expect(convs().conversations.find((c) => c.id === "d1")?.unreadCount).toBe(0);
  });

  it("creates groups with the current user as admin", () => {
    const group = convs().createGroup({ name: "Testers", memberIds: ["c1", "c2"] });
    expect(group.type).toBe("group");
    expect(group.adminIds).toContain(ME_ID);
    expect(group.participantIds).toEqual([ME_ID, "c1", "c2"]);
  });
});

describe("messagesStore", () => {
  beforeEach(resetStores);

  it("appends, edits, reacts and soft-deletes messages", () => {
    const store = useMessagesStore.getState();
    const msg = store.append({ conversationId: "d1", senderId: ME_ID, text: "Hello" });
    expect(useMessagesStore.getState().byConversation.d1.at(-1)?.id).toBe(msg.id);

    store.edit("d1", msg.id, "Hello again");
    expect(useMessagesStore.getState().byConversation.d1.at(-1)?.text).toBe("Hello again");

    store.toggleReaction("d1", msg.id, "👍", ME_ID);
    expect(useMessagesStore.getState().byConversation.d1.at(-1)?.reactions["👍"]).toEqual([ME_ID]);
    store.toggleReaction("d1", msg.id, "👍", ME_ID);
    expect(useMessagesStore.getState().byConversation.d1.at(-1)?.reactions["👍"]).toBeUndefined();

    store.remove("d1", msg.id);
    const deleted = useMessagesStore.getState().byConversation.d1.at(-1)!;
    expect(deleted.deleted).toBe(true);
    expect(deleted.text).toBe("");
  });

  it("only moves delivery status forward", () => {
    const store = useMessagesStore.getState();
    const msg = store.append({ conversationId: "d1", senderId: ME_ID, text: "Status" });
    store.setStatusFor("d1", msg.id, "delivered");
    store.setStatusFor("d1", msg.id, "sent"); // older state must not win
    const current = useMessagesStore.getState().byConversation.d1.at(-1)!;
    expect(current.status).toBe("delivered");
  });
});

describe("uiStore", () => {
  it("keeps recent searches unique and limited", () => {
    const ui = useUiStore.getState();
    ui.clearRecentSearches();
    for (const q of ["design", "launch", "DESIGN", "photos", "invoice", "weekend", "meeting", "extra"]) {
      useUiStore.getState().addRecentSearch(q);
    }
    const recent = useUiStore.getState().recentSearches;
    expect(recent.length).toBeLessThanOrEqual(6);
    expect(recent.filter((q) => q.toLowerCase() === "design")).toHaveLength(1);
  });

  it("does not record single-character queries", () => {
    useUiStore.getState().clearRecentSearches();
    useUiStore.getState().addRecentSearch("a");
    expect(useUiStore.getState().recentSearches).toHaveLength(0);
  });
});
