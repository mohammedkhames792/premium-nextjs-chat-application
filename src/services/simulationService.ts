import { ME_ID } from "@/constants";
import { generateAmbient, generateReply } from "@/lib/replies";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useTypingStore } from "@/stores/typingStore";
import { useUiStore } from "@/stores/uiStore";
import type { Contact, Message, PresenceStatus } from "@/types";
import { pick, rand } from "@/utils/format";
import { receiveMessage } from "./chatService";

/**
 * Controlled, local-only simulation of other people: delivery/read receipts,
 * typing indicators, replies, ambient incoming messages and presence changes.
 */
const timers = new Set<number>();

function later(fn: () => void, ms: number) {
  const t = window.setTimeout(() => {
    timers.delete(t);
    fn();
  }, ms);
  timers.add(t);
}

function typeThenSend(conversationId: string, contact: Contact, text: string, startIn: number) {
  const duration = Math.min(4200, Math.max(1300, text.length * 45));
  later(() => {
    if (!useConversationsStore.getState().conversations.some((c) => c.id === conversationId)) return;
    useTypingStore.getState().setTyping(conversationId, contact.id, true);
    later(() => {
      useTypingStore.getState().setTyping(conversationId, contact.id, false);
      receiveMessage(conversationId, contact.id, text);
    }, duration);
  }, startIn);
}

export function scheduleReply(conversationId: string, userMessage: Message) {
  // "Simulate" off → behave like a real backend: the message is delivered but nobody replies.
  if (!useUiStore.getState().settings.simulate) {
    later(() => useMessagesStore.getState().setStatusFor(conversationId, userMessage.id, "delivered"), 500);
    return;
  }
  const conv = useConversationsStore.getState().conversations.find((c) => c.id === conversationId);
  if (!conv) return;
  const contacts = useContactsStore.getState().contacts;
  const people = conv.participantIds
    .filter((id) => id !== ME_ID)
    .map((id) => contacts.find((c) => c.id === id))
    .filter((c): c is Contact => Boolean(c));
  const reachable = people.filter((c) => c.status !== "offline");
  const messages = useMessagesStore.getState();

  later(() => messages.setStatusFor(conversationId, userMessage.id, "delivered"), 700);
  if (reachable.length === 0) return; // Everyone's offline: stays "delivered".

  const responders =
    conv.type === "direct"
      ? reachable.slice(0, 1)
      : [...reachable].sort(() => Math.random() - 0.5).slice(0, Math.random() > 0.55 ? 2 : 1);

  const hasImage = userMessage.attachments.some((a) => a.kind === "image");
  const hasFile = userMessage.attachments.some((a) => a.kind === "file");

  later(() => useMessagesStore.getState().setOwnStatus(conversationId, "read"), 1500 + rand(0, 500));

  responders.forEach((contact, i) => {
    const slow = contact.status === "busy" ? 1.7 : contact.status === "away" ? 1.3 : 1;
    const text = generateReply(contact.tone, userMessage.text, hasImage, hasFile);
    typeThenSend(conversationId, contact, text, (2000 + i * 2600 + rand(0, 800)) * slow);
  });
}

function ambientTick() {
  if (!useUiStore.getState().settings.simulate) return;
  const contacts = useContactsStore.getState().contacts;
  const { conversations, activeId } = useConversationsStore.getState();
  const typing = useTypingStore.getState().typing;
  const candidates = conversations.filter((c) => !c.archived && c.id !== activeId && !typing[c.id]?.length);
  if (!candidates.length) return;
  const conv = pick(candidates);
  const pool = conv.participantIds
    .filter((id) => id !== ME_ID)
    .map((id) => contacts.find((c) => c.id === id))
    .filter((c): c is Contact => Boolean(c) && c!.status !== "offline" && c!.status !== "busy");
  if (!pool.length) return;
  const sender = pick(pool);
  typeThenSend(conv.id, sender, generateAmbient(sender.tone), 200);
}

function presenceTick() {
  const { contacts, setStatus } = useContactsStore.getState();
  if (!contacts.length) return;
  const typing = useTypingStore.getState().typing;
  const typingIds = new Set(Object.values(typing).flat());
  const c = pick(contacts.filter((x) => !typingIds.has(x.id)));
  if (!c) return;
  const options: PresenceStatus[] = ["online", "online", "away", "busy", "offline"];
  setStatus(c.id, pick(options));
}

export function stopAllTimers() {
  timers.forEach((t) => window.clearTimeout(t));
  timers.clear();
  useTypingStore.getState().clearAll();
}

export function startSimulation(): () => void {
  const intervals: number[] = [];
  const loop = (fn: () => void, min: number, max: number, first: number) => {
    let handle = 0;
    const run = (delay: number) => {
      handle = window.setTimeout(() => {
        fn();
        run(rand(min, max));
      }, delay);
      intervals.push(handle);
    };
    run(first);
  };
  loop(ambientTick, 32_000, 55_000, 12_000);
  loop(presenceTick, 40_000, 70_000, 30_000);
  return () => {
    intervals.forEach((i) => window.clearTimeout(i));
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
    useTypingStore.getState().clearAll();
  };
}
