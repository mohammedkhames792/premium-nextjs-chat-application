import { useEffect } from "react";
import { useUiStore } from "@/stores/uiStore";

/**
 * Small set of global keyboard shortcuts:
 * - ⌘K / Ctrl+K → focus the conversation search box
 * - Esc          → clear reply / edit state
 */
export function useHotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const input = document.getElementById("global-search-input") as HTMLInputElement | null;
        input?.focus();
        input?.select();
        return;
      }
      if (e.key === "Escape") {
        const ui = useUiStore.getState();
        if (ui.replyingTo) ui.setReplyingTo(null);
        if (ui.editing) ui.setEditing(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
