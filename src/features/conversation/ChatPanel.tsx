import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MessageSquarePlus, Pin, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { Logo } from "@/features/auth/AuthLayout";
import { previewText } from "@/lib/conversationMeta";
import { useActiveConversation } from "@/hooks/useConversation";
import { useCurrentUser } from "@/stores/authStore";
import { EMPTY_MESSAGES, useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import { ChatHeader } from "./ChatHeader";
import { Composer, type ComposerHandle } from "./Composer";
import { MessageList } from "./MessageList";

function EmptyChat() {
  const user = useCurrentUser();
  const openModal = useUiStore((s) => s.openModal);
  const firstName = user?.name.split(" ")[0] ?? "there";

  return (
    <div className="chat-surface relative flex h-full flex-col items-center justify-center gap-6 overflow-hidden px-6 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 15 }}
      >
        <Logo size={76} />
      </motion.div>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          Hey {firstName}, welcome to <span className="text-gradient">Lumora</span>
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Pick a conversation from the list, or start a fresh chat. Everything is stored privately in this browser.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => openModal({ type: "newChat" })}
          className="brand-gradient inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:brightness-110 active:brightness-95"
        >
          <MessageSquarePlus size={17} /> Start a conversation <ArrowRight size={15} />
        </button>
        <button
          type="button"
          onClick={() => openModal({ type: "newGroup" })}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-ink/5 px-5 text-sm font-semibold text-ink transition hover:bg-ink/10"
        >
          <Sparkles size={16} className="text-accent" /> New group
        </button>
      </div>
      <div className="flex flex-col items-center gap-2 text-xs text-muted">
        <p className="flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-success" /> No backend, no tracking — data lives in your browser only.
        </p>
        <p className="hidden md:block">
          Tip: right-click a message for quick actions ·{" "}
          <kbd className="rounded-md border border-line bg-ink/5 px-1.5 py-0.5 font-sans text-[10px]">Ctrl</kbd> +{" "}
          <kbd className="rounded-md border border-line bg-ink/5 px-1.5 py-0.5 font-sans text-[10px]">K</kbd> to search
        </p>
      </div>
    </div>
  );
}

function PinnedBar({ conversationId }: { conversationId: string }) {
  const messages = useMessagesStore((s) => s.byConversation[conversationId] ?? EMPTY_MESSAGES);
  const scrollToMessage = useUiStore((s) => s.scrollToMessage);
  const pinned = useMemo(() => messages.filter((m) => m.pinned && !m.deleted), [messages]);
  const last = pinned[pinned.length - 1];
  if (!last) return null;
  return (
    <button
      onClick={() => scrollToMessage(last.id)}
      className="flex shrink-0 items-center gap-3 border-b border-line bg-sidebar/60 px-4 py-2 text-left backdrop-blur hover:bg-sidebar"
    >
      <Pin size={15} className="shrink-0 rotate-45 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold text-accent">
          Pinned message{pinned.length > 1 ? `s · ${pinned.length}` : ""}
        </span>
        <span className="block truncate text-[13px] text-ink/90">{previewText(last)}</span>
      </span>
    </button>
  );
}

export function ChatPanel() {
  const conversation = useActiveConversation();
  const composer = useRef<ComposerHandle>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);

  // A drag that ends outside the window never fires dragleave/drop inside it.
  useEffect(() => {
    if (!dragging) return;
    const reset = () => {
      depth.current = 0;
      setDragging(false);
    };
    window.addEventListener("dragend", reset);
    window.addEventListener("drop", reset);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("dragend", reset);
      window.removeEventListener("drop", reset);
      window.removeEventListener("blur", reset);
    };
  }, [dragging]);

  if (!conversation) return <EmptyChat />;

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setDragging(false);
    composer.current?.addFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div
      className="chat-surface relative flex h-full min-w-0 flex-1 flex-col"
      onDragEnter={(e) => {
        e.preventDefault();
        depth.current += 1;
        setDragging(true);
      }}
      onDragLeave={() => {
        depth.current -= 1;
        if (depth.current <= 0) setDragging(false);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <ChatHeader conversation={conversation} />
      <PinnedBar conversationId={conversation.id} />
      <MessageList key={`list-${conversation.id}`} conversation={conversation} />
      <Composer key={`composer-${conversation.id}`} conversationId={conversation.id} handleRef={composer} />
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-3 z-30 flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-accent bg-app/80 backdrop-blur-sm"
          >
            <UploadCloud size={44} className="text-accent" />
            <p className="font-medium text-ink">Drop files to attach</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
