import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ME_ID, STORAGE_KEYS } from "@/constants";
import { buildSeed, resetSeedStamp } from "@/constants/mockData";
import { jsonStorage } from "@/lib/storage";
import type { Attachment, DeliveryStatus, Message } from "@/types";
import { uid } from "@/utils/format";

const RANK: Record<DeliveryStatus, number> = { sending: 0, sent: 1, delivered: 2, read: 3 };

interface NewMessageInput {
  conversationId: string;
  senderId: string;
  text: string;
  attachments?: Attachment[];
  replyToId?: string;
  forwarded?: boolean;
  system?: boolean;
  status?: DeliveryStatus;
}

interface MessagesState {
  byConversation: Record<string, Message[]>;
  append: (input: NewMessageInput) => Message;
  edit: (conversationId: string, id: string, text: string) => void;
  remove: (conversationId: string, id: string) => void;
  toggleReaction: (conversationId: string, id: string, emoji: string, userId: string) => void;
  togglePin: (conversationId: string, id: string) => void;
  setOwnStatus: (conversationId: string, status: DeliveryStatus, only?: DeliveryStatus) => void;
  setStatusFor: (conversationId: string, id: string, status: DeliveryStatus) => void;
  clearConversation: (conversationId: string) => void;
  reset: () => void;
}

const mapOne = (list: Message[] | undefined, id: string, fn: (m: Message) => Message) =>
  (list ?? []).map((m) => (m.id === id ? fn(m) : m));

export const useMessagesStore = create<MessagesState>()(
  persist(
    (set) => ({
      byConversation: buildSeed().messages,
      append: (input) => {
        const message: Message = {
          id: uid("msg"),
          conversationId: input.conversationId,
          senderId: input.senderId,
          text: input.text,
          createdAt: Date.now(),
          reactions: {},
          pinned: false,
          status: input.status ?? (input.senderId === ME_ID ? "sending" : "read"),
          attachments: input.attachments ?? [],
          replyToId: input.replyToId,
          forwarded: input.forwarded,
          system: input.system,
        };
        set((s) => ({
          byConversation: {
            ...s.byConversation,
            [input.conversationId]: [...(s.byConversation[input.conversationId] ?? []), message],
          },
        }));
        return message;
      },
      edit: (cid, id, text) =>
        set((s) => ({
          byConversation: {
            ...s.byConversation,
            [cid]: mapOne(s.byConversation[cid], id, (m) => ({ ...m, text, editedAt: Date.now() })),
          },
        })),
      remove: (cid, id) =>
        set((s) => ({
          byConversation: {
            ...s.byConversation,
            [cid]: mapOne(s.byConversation[cid], id, (m) => ({
              ...m,
              deleted: true,
              text: "",
              attachments: [],
              reactions: {},
              pinned: false,
            })),
          },
        })),
      toggleReaction: (cid, id, emoji, userId) =>
        set((s) => ({
          byConversation: {
            ...s.byConversation,
            [cid]: mapOne(s.byConversation[cid], id, (m) => {
              const current = m.reactions[emoji] ?? [];
              const next = current.includes(userId) ? current.filter((u) => u !== userId) : [...current, userId];
              const reactions = { ...m.reactions };
              if (next.length) reactions[emoji] = next;
              else delete reactions[emoji];
              return { ...m, reactions };
            }),
          },
        })),
      togglePin: (cid, id) =>
        set((s) => ({
          byConversation: {
            ...s.byConversation,
            [cid]: mapOne(s.byConversation[cid], id, (m) => ({ ...m, pinned: !m.pinned })),
          },
        })),
      setOwnStatus: (cid, status, only) =>
        set((s) => {
          const list = s.byConversation[cid] ?? [];
          const eligible = list.some(
            (m) => m.senderId === ME_ID && !m.system && RANK[m.status] < RANK[status] && (!only || m.status === only),
          );
          if (!eligible) return {};
          return {
            byConversation: {
              ...s.byConversation,
              [cid]: list.map((m) =>
                m.senderId === ME_ID && !m.system && RANK[m.status] < RANK[status] && (!only || m.status === only)
                  ? { ...m, status }
                  : m,
              ),
            },
          };
        }),
      setStatusFor: (cid, id, status) =>
        set((s) => {
          const list = s.byConversation[cid] ?? [];
          const target = list.find((m) => m.id === id);
          if (!target || RANK[target.status] >= RANK[status]) return {};
          return {
            byConversation: {
              ...s.byConversation,
              [cid]: mapOne(list, id, (m) => (RANK[m.status] < RANK[status] ? { ...m, status } : m)),
            },
          };
        }),
      clearConversation: (cid) =>
        set((s) => {
          const rest = { ...s.byConversation };
          delete rest[cid];
          return { byConversation: rest };
        }),
      reset: () => {
        resetSeedStamp();
        set({ byConversation: buildSeed().messages });
      },
    }),
    {
      name: STORAGE_KEYS.messages,
      storage: jsonStorage,
      partialize: (s) => ({ byConversation: s.byConversation }),
      merge: (persisted, current) => {
        const p = persisted as Partial<MessagesState> | undefined;
        if (!p?.byConversation || typeof p.byConversation !== "object") return current;
        return { ...current, byConversation: p.byConversation };
      },
    },
  ),
);

export const EMPTY_MESSAGES: Message[] = [];
