import { useSyncExternalStore } from "react";

export type RoutePath = "/login" | "/register" | "/forgot-password" | "/chat";

export const ROUTES: RoutePath[] = ["/login", "/register", "/forgot-password", "/chat"];

function normalize(hash: string): string {
  const path = hash.replace(/^#/, "") || "/";
  return path.startsWith("/") ? path : `/${path}`;
}

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

function getSnapshot(): string {
  return normalize(window.location.hash);
}

function getServerSnapshot(): string {
  return "/";
}

export function useRoute(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Hash-based navigation.
 * - `push` (default) adds a history entry, so the browser Back button returns to
 *   the previous screen instead of leaving the app.
 * - `replace` swaps the current entry (used by redirects).
 */
export function navigate(path: RoutePath, mode: "push" | "replace" = "push") {
  const target = `#${path}`;
  if (window.location.hash === target) return;
  if (mode === "replace") {
    window.history.replaceState(null, "", target);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = path;
  }
}

/** Kept for backwards compatibility with old call sites: `navigate(path, true)` = replace. */
export function navigateReplace(path: RoutePath) {
  navigate(path, "replace");
}
