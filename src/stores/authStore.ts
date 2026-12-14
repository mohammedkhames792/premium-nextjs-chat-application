import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_CREDENTIALS, STORAGE_KEYS } from "@/constants";
import { jsonStorage, readSession, writeSession } from "@/lib/storage";
import type { PresenceStatus, Session, StoredUser } from "@/types";
import { simpleHash } from "@/utils/format";

export const DEMO_USER: StoredUser = {
  id: "u_demo",
  name: "Alex Morgan",
  email: DEMO_CREDENTIALS.email,
  passwordHash: simpleHash(DEMO_CREDENTIALS.password),
  bio: "Product lead at Lumora. Coffee, clean UI and good conversations.",
  status: "online",
  createdAt: Date.now() - 90 * 24 * 3600 * 1000,
};

interface AuthState {
  users: StoredUser[];
  session: Session | null;
  signIn: (userId: string, remember: boolean) => void;
  signOut: () => void;
  addUser: (user: StoredUser) => void;
  updateUser: (id: string, patch: Partial<Omit<StoredUser, "id">>) => void;
  setStatus: (status: PresenceStatus) => void;
}

interface PersistedAuth {
  users?: StoredUser[];
  session?: Session | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [DEMO_USER],
      session: null,
      signIn: (userId, remember) => {
        writeSession(STORAGE_KEYS.sessionMarker, "1");
        set({ session: { userId, remember } });
      },
      signOut: () => {
        writeSession(STORAGE_KEYS.sessionMarker, null);
        set({ session: null });
      },
      addUser: (user) => set((s) => ({ users: [...s.users, user] })),
      updateUser: (id, patch) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) })),
      setStatus: (status) => {
        const id = get().session?.userId;
        if (id) get().updateUser(id, { status });
      },
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: jsonStorage,
      partialize: (s) => ({ users: s.users, session: s.session }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as PersistedAuth;
        const users = Array.isArray(p.users) && p.users.length ? p.users : current.users;
        // Never lose the demo account, never overwrite an edited one.
        const withDemo = users.some((u) => u.id === DEMO_USER.id) ? users : [DEMO_USER, ...users];
        let session = p.session ?? null;
        // "Remember me" off → session only lasts for the browser tab session.
        if (session && !session.remember && !readSession(STORAGE_KEYS.sessionMarker)) session = null;
        if (session && !withDemo.some((u) => u.id === session!.userId)) session = null;
        return { ...current, users: withDemo, session };
      },
    },
  ),
);

export function useCurrentUser(): StoredUser | null {
  return useAuthStore((s) => (s.session ? (s.users.find((u) => u.id === s.session!.userId) ?? null) : null));
}
