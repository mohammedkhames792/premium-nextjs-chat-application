import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AVATAR_HUES, ME_ID, STORAGE_KEYS } from "@/constants";
import { buildSeed } from "@/constants/mockData";
import { jsonStorage, removeLocal } from "@/lib/storage";
import type { Conversation } from "@/types";
import { pick, uid } from "@/utils/format";

interface ConversationsState {
  conversations: Conversation[];
  activeId: string | null;
  setActive: (id: string | null) => void;
  /** Returns the id of an existing or newly created direct conversation. */
  ensureDirect: (contactId: string, hue: number) => string;
  createGroup: (input: { name: string; memberIds: string[]; avatar?: string }) => Conversation;
  update: (id: string, patch: Partial<Conversation>) => void;
  togglePin: (id: string) => void;
  toggleArchive: (id: string) => void;
  toggleMute: (id: string) => void;
  setUnread: (id: string, count: number) => void;
  incrementUnread: (id: string) => void;
  touch: (id: string, at: number) => void;
  addParticipants: (id: string, ids: string[]) => void;
  removeParticipant: (id: string, participantId: string) => void;
  remove: (id: string) => void;
  reset: () => void;
}

const seed = () => buildSeed().conversations;

const patchOne = (list: Conversation[], id: string, fn: (c: Conversation) => Partial<Conversation>) =>
  list.map((c) => (c.id === id ? { ...c, ...fn(c) } : c));

/** Only keep fields that really changed so persisted state stays lean. */
const changed = <T extends object>(next: Partial<T>, prev: Partial<T>) =>
  Object.entries(next).some(([k, v]) => (prev as Record<string, unknown>)[k] !== v) ? next : null;

export const useConversationsStore = create<ConversationsState>()(
  persist(
    (set, get) => ({
      conversations: seed(),
      activeId: null,
      setActive: (id) => {
        if (get().activeId !== id) set({ activeId: id });
      },
      ensureDirect: (contactId, hue) => {
        const existing = get().conversations.find((c) => c.type === "direct" && c.contactId === contactId);
        if (existing) {
          // Un-archive an archived chat so it is visible after opening it from search.
          if (existing.archived) {
            set((s) => ({ conversations: patchOne(s.conversations, existing.id, () => ({ archived: false })) }));
          }
          return existing.id;
        }
        const now = Date.now();
        const conv: Conversation = {
          id: uid("dm"),
          type: "direct",
          contactId,
          hue,
          participantIds: [ME_ID, contactId],
          adminIds: [],
          pinned: false,
          archived: false,
          muted: false,
          unreadCount: 0,
          createdAt: now,
          lastActivity: now,
        };
        set((s) => ({ conversations: [conv, ...s.conversations] }));
        return conv.id;
      },
      createGroup: ({ name, memberIds, avatar }) => {
        const now = Date.now();
        const conv: Conversation = {
          id: uid("grp"),
          type: "group",
          name,
          avatar,
          hue: pick(AVATAR_HUES),
          description: "A new group conversation.",
          participantIds: [ME_ID, ...memberIds],
          adminIds: [ME_ID],
          pinned: false,
          archived: false,
          muted: false,
          unreadCount: 0,
          createdAt: now,
          lastActivity: now,
        };
        set((s) => ({ conversations: [conv, ...s.conversations] }));
        return conv;
      },
      update: (id, patch) =>
        set((s) => {
          const next = patchOne(s.conversations, id, () => patch);
          return { conversations: next };
        }),
      togglePin: (id) => set((s) => ({ conversations: patchOne(s.conversations, id, (c) => ({ pinned: !c.pinned })) })),
      toggleArchive: (id) =>
        set((s) => {
          const conv = s.conversations.find((c) => c.id === id);
          const archiving = conv ? !conv.archived : false;
          return {
            conversations: patchOne(s.conversations, id, (c) => ({
              archived: !c.archived,
              // Archiving also un-pins: pinned chats must not linger in "Pinned".
              pinned: archiving ? false : c.pinned,
            })),
            ...(archiving && s.activeId === id ? { activeId: null } : {}),
          };
        }),
      toggleMute: (id) => set((s) => ({ conversations: patchOne(s.conversations, id, (c) => ({ muted: !c.muted })) })),
      setUnread: (id, count) =>
        set((s) => {
          const conv = s.conversations.find((c) => c.id === id);
          const next = Math.max(0, Math.trunc(count));
          if (!conv || conv.unreadCount === next) return {};
          return { conversations: patchOne(s.conversations, id, () => ({ unreadCount: next })) };
        }),
      incrementUnread: (id) =>
        set((s) => ({
          conversations: patchOne(s.conversations, id, (c) => ({ unreadCount: c.unreadCount + 1 })),
        })),
      touch: (id, at) =>
        set((s) => {
          const conv = s.conversations.find((c) => c.id === id);
          if (!conv || conv.lastActivity >= at) return {};
          const patch = changed({ lastActivity: at }, conv);
          if (!patch) return {};
          return { conversations: patchOne(s.conversations, id, () => patch) };
        }),
      addParticipants: (id, ids) =>
        set((s) => ({
          conversations: patchOne(s.conversations, id, (c) => ({
            participantIds: Array.from(new Set([...c.participantIds, ...ids])),
          })),
        })),
      removeParticipant: (id, participantId) =>
        set((s) => ({
          conversations: patchOne(s.conversations, id, (c) => ({
            participantIds: c.participantIds.filter((p) => p !== participantId),
            adminIds: c.adminIds.filter((p) => p !== participantId),
          })),
        })),
      remove: (id) =>
        set((s) => ({
          conversations: s.conversations.filter((c) => c.id !== id),
          activeId: s.activeId === id ? null : s.activeId,
        })),
      reset: () => {
        removeLocal(STORAGE_KEYS.seedStamp);
        set({ conversations: buildSeed().conversations, activeId: null });
      },
    }),
    {
      name: STORAGE_KEYS.conversations,
      storage: jsonStorage,
      partialize: (s) => ({ conversations: s.conversations, activeId: s.activeId }),
      merge: (persisted, current) => {
        const p = persisted as Partial<ConversationsState> | undefined;
        if (!p || !Array.isArray(p.conversations) || p.conversations.length === 0) return current;
        const activeId = p.conversations.some((c) => c.id === p.activeId) ? (p.activeId ?? null) : null;
        return { ...current, conversations: p.conversations, activeId };
      },
    },
  ),
);

export const selectConversation = (id: string | null) => (s: ConversationsState) =>
  id ? s.conversations.find((c) => c.id === id) : undefined;
