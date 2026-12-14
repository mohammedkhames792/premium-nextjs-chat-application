import { ArrowDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { ME_ID } from "@/constants";
import { useContactsStore } from "@/stores/contactsStore";
import { EMPTY_MESSAGES, useMessagesStore } from "@/stores/messagesStore";
import { NO_TYPING, useTypingStore } from "@/stores/typingStore";
import { useUiStore } from "@/stores/uiStore";
import type { Attachment, Conversation } from "@/types";
import { formatDayDivider } from "@/utils/format";
import { MessageBubble } from "./MessageBubble";
import { isSameDay } from "date-fns";

const RUN_GAP = 5 * 60_000;

export function TypingBubble({ ids, isGroup }: { ids: string[]; isGroup: boolean }) {
  const contacts = useContactsStore((s) => s.contacts);
  const who = contacts.find((c) => c.id === ids[0]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="mt-3 flex items-end gap-2 px-1"
    >
      {isGroup && who && <Avatar name={who.name} src={who.avatar} hue={who.hue} size={32} ringClass="border-surface" />}
      <div
        className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-bubble px-4 py-3.5"
        aria-label="Typing"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="typing-dot h-2 w-2 rounded-full bg-muted"
            style={{ animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </div>
      {isGroup && ids.length > 1 && <span className="mb-1 text-xs text-muted">+{ids.length - 1} typing</span>}
    </motion.div>
  );
}

export function MessageList({ conversation }: { conversation: Conversation }) {
  const convId = conversation.id;
  const isGroup = conversation.type === "group";
  const messages = useMessagesStore((s) => s.byConversation[convId] ?? EMPTY_MESSAGES);
  const typingIds = useTypingStore((s) => s.typing[convId] ?? NO_TYPING);
  const contacts = useContactsStore((s) => s.contacts);
  const query = useUiStore((s) => s.convSearch);
  const scrollTarget = useUiStore((s) => s.scrollTarget);
  const anchorInfo = useUiStore((s) => s.unreadAnchor);
  const openLightbox = useUiStore((s) => s.openLightbox);

  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const lastCount = useRef(messages.length);
  const [showJump, setShowJump] = useState(false);
  const [newBelow, setNewBelow] = useState(0);
  const [flashId, setFlashId] = useState<string | null>(null);

  const images = useMemo(
    () => messages.flatMap((m) => (m.deleted ? [] : m.attachments.filter((a) => a.kind === "image"))),
    [messages],
  );
  const byId = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);

  const authorOf = (senderId?: string) =>
    !senderId ? undefined : senderId === ME_ID ? "You" : contacts.find((c) => c.id === senderId)?.name;

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const jumpTo = useCallback((id: string) => {
    const el = document.getElementById(`msg-${id}`);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    setFlashId(id);
    window.setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 1900);
  }, []);

  // Initial position when the conversation opens: first unread message, else bottom.
  useLayoutEffect(() => {
    const target =
      anchorInfo && anchorInfo.conversationId === convId
        ? document.getElementById(`msg-${anchorInfo.messageId}`)
        : null;
    if (target) target.scrollIntoView({ block: "center" });
    else scrollToBottom(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convId]);

  // Jump to a specific message (search results, reply quotes…)
  useEffect(() => {
    if (!scrollTarget) return;
    const t = window.setTimeout(() => jumpTo(scrollTarget.id), 60);
    return () => window.clearTimeout(t);
  }, [scrollTarget, jumpTo]);

  // New messages: follow if the user is at the bottom (or sent it), otherwise show a badge.
  useEffect(() => {
    const added = messages.length - lastCount.current;
    lastCount.current = messages.length;
    if (added <= 0) return;
    const last = messages[messages.length - 1];
    if (atBottom.current || last.senderId === ME_ID) scrollToBottom(true);
    else setNewBelow((n) => n + added);
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (typingIds.length && atBottom.current) scrollToBottom(true);
  }, [typingIds.length, scrollToBottom]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    atBottom.current = near;
    setShowJump(!near);
    if (near) setNewBelow(0);
  };

  const onOpenImage = useCallback(
    (att: Attachment) => {
      const items = images.map((a) => ({ src: a.dataUrl, name: a.name }));
      openLightbox(
        items,
        Math.max(
          0,
          images.findIndex((a) => a.id === att.id),
        ),
      );
    },
    [images, openLightbox],
  );

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scroller}
        onScroll={onScroll}
        className="scroll-thin h-full overflow-y-auto px-3 pt-1 pb-5 md:px-6"
        role="log"
        aria-live="polite"
        aria-label="Messages"
      >
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/15 text-3xl">👋</span>
            <div>
              <p className="text-base font-semibold text-ink">Say hello</p>
              <p className="mt-1 max-w-xs text-sm text-muted">
                This is the beginning of your conversation. Messages stay on this device.
              </p>
            </div>
          </div>
        )}
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const next = messages[i + 1];
          const newDay = !prev || !isSameDay(prev.createdAt, m.createdAt);
          const joinsPrev =
            !!prev &&
            !newDay &&
            !prev.system &&
            !m.system &&
            prev.senderId === m.senderId &&
            m.createdAt - prev.createdAt < RUN_GAP;
          const joinsNext =
            !!next &&
            !next.system &&
            !m.system &&
            next.senderId === m.senderId &&
            isSameDay(next.createdAt, m.createdAt) &&
            next.createdAt - m.createdAt < RUN_GAP;
          const showUnread = anchorInfo?.conversationId === convId && anchorInfo.messageId === m.id;
          return (
            <Fragment key={m.id}>
              {newDay && (
                // Sticky day chip with a solid backdrop that matches the chat surface,
                // so scrolled messages never show through behind it.
                <div
                  className="sticky top-0 z-30 -mx-3 flex justify-center pt-2 pb-2.5 md:-mx-6"
                  style={{ background: "var(--surface)" }}
                >
                  <span className="rounded-full border border-line bg-elevated/95 px-3 py-1 text-xs font-medium text-muted shadow-sm">
                    {formatDayDivider(m.createdAt)}
                  </span>
                </div>
              )}
              {showUnread && (
                <div className="my-3 flex items-center gap-3 text-xs font-semibold text-accent">
                  <span className="h-px flex-1 bg-accent/30" />
                  {anchorInfo.count} unread {anchorInfo.count === 1 ? "message" : "messages"}
                  <span className="h-px flex-1 bg-accent/30" />
                </div>
              )}
              <MessageBubble
                message={m}
                replyTarget={m.replyToId ? byId.get(m.replyToId) : undefined}
                replyAuthor={authorOf(m.replyToId ? byId.get(m.replyToId)?.senderId : undefined)}
                sender={contacts.find((c) => c.id === m.senderId)}
                isGroup={isGroup}
                firstInRun={!joinsPrev}
                lastInRun={!joinsNext}
                query={query}
                flash={flashId === m.id}
                onOpenImage={onOpenImage}
                onJumpTo={jumpTo}
              />
            </Fragment>
          );
        })}
        <AnimatePresence>
          {typingIds.length > 0 && <TypingBubble key="typing" ids={typingIds} isGroup={isGroup} />}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showJump && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => scrollToBottom(true)}
            aria-label="Scroll to latest message"
            className="absolute right-5 bottom-4 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-elevated text-ink shadow-xl hover:bg-primary hover:text-white"
          >
            <ArrowDown size={18} />
            {newBelow > 0 && (
              <span className="brand-gradient absolute -top-2 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white">
                {newBelow}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
