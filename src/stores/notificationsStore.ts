import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/constants";
import { jsonStorage } from "@/lib/storage";
import type { AppNotification } from "@/types";
import { uid } from "@/utils/format";

const MAX_NOTIFICATIONS = 60;

interface NotificationsState {
  items: AppNotification[];
  add: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => AppNotification;
  markRead: (id: string) => void;
  markConversationRead: (conversationId: string) => void;
  markAllRead: () => void;
  clear: () => void;
  removeForConversation: (conversationId: string) => void;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set) => ({
      items: [],
      add: (n) => {
        const item: AppNotification = { ...n, id: uid("ntf"), createdAt: Date.now(), read: false };
        set((s) => ({ items: [item, ...s.items].slice(0, MAX_NOTIFICATIONS) }));
        return item;
      },
      markRead: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),
      markConversationRead: (cid) =>
        set((s) => ({ items: s.items.map((i) => (i.conversationId === cid ? { ...i, read: true } : i)) })),
      markAllRead: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
      clear: () => set({ items: [] }),
      removeForConversation: (cid) => set((s) => ({ items: s.items.filter((i) => i.conversationId !== cid) })),
    }),
    {
      name: STORAGE_KEYS.notifications,
      storage: jsonStorage,
      partialize: (s) => ({ items: s.items }),
      merge: (persisted, current) => {
        const p = persisted as Partial<NotificationsState> | undefined;
        return { ...current, items: Array.isArray(p?.items) ? p.items : current.items };
      },
    },
  ),
);
