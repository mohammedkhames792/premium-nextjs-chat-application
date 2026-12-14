import { create } from "zustand";

/** Transient (never persisted) record of who is currently typing in each conversation. */
interface TypingState {
  typing: Record<string, string[]>;
  setTyping: (conversationId: string, contactId: string, on: boolean) => void;
  clearAll: () => void;
}

export const useTypingStore = create<TypingState>((set) => ({
  typing: {},
  setTyping: (cid, contactId, on) =>
    set((s) => {
      const current = s.typing[cid] ?? [];
      const next = on ? Array.from(new Set([...current, contactId])) : current.filter((c) => c !== contactId);
      return { typing: { ...s.typing, [cid]: next } };
    }),
  clearAll: () => set({ typing: {} }),
}));

export const NO_TYPING: string[] = [];
