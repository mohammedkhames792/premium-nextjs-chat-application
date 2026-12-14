import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/constants";
import { buildContacts } from "@/constants/mockData";
import { jsonStorage } from "@/lib/storage";
import type { Contact, PresenceStatus } from "@/types";

interface ContactsState {
  contacts: Contact[];
  addContact: (contact: Contact) => void;
  setStatus: (id: string, status: PresenceStatus) => void;
  reset: () => void;
}

export const useContactsStore = create<ContactsState>()(
  persist(
    (set) => ({
      contacts: buildContacts(),
      addContact: (contact) => set((s) => ({ contacts: [...s.contacts, contact] })),
      setStatus: (id, status) =>
        set((s) => ({
          contacts: s.contacts.map((c) =>
            c.id === id ? { ...c, status, lastSeen: status === "offline" ? Date.now() : c.lastSeen } : c,
          ),
        })),
      reset: () => set({ contacts: buildContacts() }),
    }),
    {
      name: STORAGE_KEYS.contacts,
      storage: jsonStorage,
      partialize: (s) => ({ contacts: s.contacts }),
      merge: (persisted, current) => {
        const p = persisted as Partial<ContactsState> | undefined;
        return {
          ...current,
          contacts: Array.isArray(p?.contacts) && p.contacts.length ? p.contacts : current.contacts,
        };
      },
    },
  ),
);
