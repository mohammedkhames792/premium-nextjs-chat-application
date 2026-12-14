import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { ChatPanel } from "@/features/conversation/ChatPanel";
import { Lightbox } from "@/features/conversation/Lightbox";
import { InfoPanel } from "@/features/info/InfoPanel";
import { ModalHost } from "@/features/modals/ModalHost";
import { Sidebar } from "@/features/sidebar/Sidebar";
import { useActiveConversation } from "@/hooks/useConversation";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useIsDesktop, useIsWide } from "@/hooks/useMediaQuery";
import { openConversation } from "@/services/chatService";
import { startSimulation } from "@/services/simulationService";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useUiStore } from "@/stores/uiStore";
import { cn } from "@/utils/cn";

export function ChatShell() {
  const conversation = useActiveConversation();
  const activeId = useConversationsStore((s) => s.activeId);
  const leftCollapsed = useUiStore((s) => s.leftCollapsed);
  const mobileScreen = useUiStore((s) => s.mobileScreen);
  const infoOpen = useUiStore((s) => s.infoOpen);
  const infoDrawer = useUiStore((s) => s.infoDrawer);
  const setInfoDrawer = useUiStore((s) => s.setInfoDrawer);
  const setInfoOpen = useUiStore((s) => s.setInfoOpen);
  const simulate = useUiStore((s) => s.settings.simulate);
  const wide = useIsWide();
  const desktop = useIsDesktop();

  // Global shortcuts: ⌘/Ctrl+K focuses search, Esc clears reply/edit state.
  useHotkeys();

  // Simulated incoming activity (controlled, local-only). Strict-mode safe:
  // the cleanup stops every pending timer and typing flag.
  useEffect(() => {
    if (!simulate) return;
    return startSimulation();
  }, [simulate]);

  // Restore the last active conversation after a refresh (desktop only).
  useEffect(() => {
    useUiStore.getState().initLeftForViewport();
    const id = useConversationsStore.getState().activeId;
    if (id && window.matchMedia("(min-width: 768px)").matches) openConversation(id);
    else if (id) useUiStore.getState().setMobileScreen("chat");
  }, []);

  // Esc closes the mobile info drawer.
  useEffect(() => {
    if (!infoDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInfoDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [infoDrawer, setInfoDrawer]);

  // Back to the list whenever nothing is selected (archived, deleted, marked unread…).
  useEffect(() => {
    if (!activeId) useUiStore.getState().setMobileScreen("list");
  }, [activeId]);

  // Messages that arrived while the tab was hidden count as read once it's visible again.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      const { activeId: id, conversations, setUnread } = useConversationsStore.getState();
      const conv = conversations.find((c) => c.id === id);
      const onScreen = window.matchMedia("(min-width: 768px)").matches || useUiStore.getState().mobileScreen === "chat";
      if (conv && conv.unreadCount > 0 && onScreen) setUnread(conv.id, 0);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-app supports-[height:100svh]:h-svh">
      <aside
        className={cn(
          "h-full shrink-0 border-r border-line bg-sidebar transition-[width] duration-300 max-md:w-full",
          mobileScreen === "chat" && "max-md:hidden",
          leftCollapsed ? "md:w-[76px]" : "md:w-[320px] xl:w-[380px]",
        )}
      >
        <Sidebar collapsed={leftCollapsed && desktop} />
      </aside>

      <main className={cn("h-full min-w-0 flex-1", mobileScreen === "list" && "max-md:hidden")}>
        <ChatPanel />
      </main>

      {/* Info panel: docked on wide screens… */}
      <AnimatePresence initial={false}>
        {wide && infoOpen && conversation && (
          <motion.aside
            key="info-docked"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 350, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="h-full shrink-0 overflow-hidden border-l border-line bg-sidebar"
          >
            <div className="h-full w-[350px]">
              <InfoPanel conversation={conversation} onClose={() => setInfoOpen(false)} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* …and as a slide-over drawer elsewhere. */}
      <AnimatePresence>
        {!wide && infoDrawer && conversation && (
          <motion.div
            key="info-drawer"
            className="fixed inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={() => setInfoDrawer(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="absolute inset-y-0 right-0 w-[min(92vw,380px)] border-l border-line bg-sidebar shadow-2xl"
            >
              <InfoPanel conversation={conversation} onClose={() => setInfoDrawer(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <ModalHost />
      <Lightbox />
    </div>
  );
}
