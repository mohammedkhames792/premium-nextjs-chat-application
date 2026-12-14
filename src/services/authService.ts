import { useAuthStore } from "@/stores/authStore";
import type { StoredUser } from "@/types";
import { simpleHash, uid } from "@/utils/format";

/**
 * Simulated authentication. There is no server — everything is validated
 * against profiles stored locally. NOT real security.
 *
 * Demo behaviour: the login form reports *which* field is wrong (great for a
 * portfolio walkthrough). A production auth flow should return a generic
 * "invalid email or password" instead, to avoid account enumeration.
 */
const latency = (ms = 700) => new Promise<void>((r) => setTimeout(r, ms + Math.random() * 300));

export class AuthError extends Error {}

export const authService = {
  async login(email: string, password: string): Promise<StoredUser> {
    await latency();
    const user = useAuthStore.getState().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) throw new AuthError("No account found with that email");
    if (user.passwordHash !== simpleHash(password)) throw new AuthError("Incorrect password. Try again.");
    return user;
  },

  async register(input: { name: string; email: string; password: string }): Promise<StoredUser> {
    await latency(900);
    const exists = useAuthStore
      .getState()
      .users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase());
    if (exists) throw new AuthError("An account with this email already exists");
    const user: StoredUser = {
      id: uid("usr"),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: simpleHash(input.password),
      bio: "Hey there! I'm using Lumora.",
      status: "online",
      createdAt: Date.now(),
    };
    useAuthStore.getState().addUser(user);
    return user;
  },

  async requestPasswordReset(email: string): Promise<void> {
    await latency(900);
    void email; // Always succeeds — never reveal whether an account exists.
  },
};
