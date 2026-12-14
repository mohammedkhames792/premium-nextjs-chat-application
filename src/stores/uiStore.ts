import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, STORAGE_KEYS } from "@/constants";
import { jsonStorage } from "@/lib/storage";
import type { AppSettings, ConversationFilter, LightboxItem, Message, ModalState, ThemeMode } from "@/types";

export type SidebarTab = "chats" | "contacts";

interface UiState {
  // ── persisted ──
  theme: ThemeMode;
  leftCollapsed: boolean;
  infoOpen: boolean;
  filter: ConversationFilter;
  recentSearches: string[];
  settings: AppSettings;
  // ── transient ──
  mobileScreen: "list" | "chat";
  /** True once the app has picked the initial sidebar state for this screen size. */
  leftAutoSized: boolean;
  sidebarTab: SidebarTab;
  modal: ModalState;
  lightbox: { items: LightboxItem[]; index: number } | null;
  replyingTo: Message | null;
  editing: Message | null;
  infoDrawer: boolean;
  convSearch: string;
  scrollTarget: { id: string; nonce: number } | null;
  unreadAnchor: { conversationId: string; messageId: string; count: number } | null;

  setTheme: (t: ThemeMode) => void;
  toggleLeft: () => void;
  setInfoOpen: (open: boolean) => void;
  setFilter: (f: ConversationFilter) => void;
  addRecentSearch: (q: string) => void;
  removeRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setMobileScreen: (s: "list" | "chat") => void;
  /** Collapses the sidebar once on tablet widths (768–1279px) where space is tight. */
  initLeftForViewport: () => void;
  setSidebarTab: (t: SidebarTab) => void;
  openModal: (m: ModalState) => void;
  closeModal: () => void;
  openLightbox: (items: LightboxItem[], index: number) => void;
  closeLightbox: () => void;
  setReplyingTo: (m: Message | null) => void;
  setEditing: (m: Message | null) => void;
  setInfoDrawer: (open: boolean) => void;
  setConvSearch: (q: string) => void;
  scrollToMessage: (id: string) => void;
  setUnreadAnchor: (a: UiState["unreadAnchor"]) => void;
}

const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

/** Single source of truth for the <html> theme class (dark is the default). */
export function applyThemeClass(theme: ThemeMode) {
  if (typeof window === "undefined") return;
  const resolved = theme === "system" ? (prefersDark() ? "dark" : "light") : theme;
  document.documentElement.classList.toggle("light", resolved === "light");
  document.documentElement.style.colorScheme = resolved;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", resolved === "dark" ? "#080D1A" : "#EEF1F8");
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      leftCollapsed: false,
      infoOpen: true,
      filter: "all",
      recentSearches: [],
      settings: DEFAULT_SETTINGS,
      mobileScreen: "list",
      leftAutoSized: false,
      sidebarTab: "chats",
      modal: null,
      lightbox: null,
      replyingTo: null,
      editing: null,
      infoDrawer: false,
      convSearch: "",
      scrollTarget: null,
      unreadAnchor: null,

      setTheme: (theme) => {
        // Re-apply immediately so the class flips even before the effect runs.
        applyThemeClass(theme);
        set({ theme });
      },
      toggleLeft: () => set((s) => ({ leftCollapsed: !s.leftCollapsed })),
      setInfoOpen: (infoOpen) => set({ infoOpen }),
      setFilter: (filter) => set({ filter }),
      addRecentSearch: (q) => {
        const query = q.trim();
        if (query.length < 2) return;
        set((s) => {
          const next = [query, ...s.recentSearches.filter((r) => r.toLowerCase() !== query.toLowerCase())].slice(0, 6);
          if (next.length === s.recentSearches.length && next.every((v, i) => v === s.recentSearches[i])) return {};
          return { recentSearches: next };
        });
      },
      removeRecentSearch: (q) => set((s) => ({ recentSearches: s.recentSearches.filter((r) => r !== q) })),
      clearRecentSearches: () => set({ recentSearches: [] }),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setMobileScreen: (mobileScreen) => set({ mobileScreen }),
      initLeftForViewport: () => {
        if (get().leftAutoSized) return;
        const medium = window.matchMedia("(min-width: 768px) and (max-width: 1279px)").matches;
        set({ leftAutoSized: true, ...(medium ? { leftCollapsed: true } : {}) });
      },
      setSidebarTab: (sidebarTab) => set({ sidebarTab }),
      openModal: (modal) => set({ modal }),
      closeModal: () => set({ modal: null }),
      openLightbox: (items, index) => set({ lightbox: { items, index } }),
      closeLightbox: () => set({ lightbox: null }),
      setReplyingTo: (replyingTo) => set({ replyingTo, editing: null }),
      setEditing: (editing) => set({ editing, replyingTo: null }),
      setInfoDrawer: (infoDrawer) => set({ infoDrawer }),
      setConvSearch: (convSearch) => set({ convSearch }),
      scrollToMessage: (id) => set({ scrollTarget: { id, nonce: Date.now() } }),
      setUnreadAnchor: (unreadAnchor) => set({ unreadAnchor }),
    }),
    {
      name: STORAGE_KEYS.ui,
      storage: jsonStorage,
      partialize: (s) => ({
        theme: s.theme,
        leftCollapsed: s.leftCollapsed,
        infoOpen: s.infoOpen,
        filter: s.filter,
        recentSearches: s.recentSearches,
        settings: s.settings,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<UiState>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } };
      },
    },
  ),
);
