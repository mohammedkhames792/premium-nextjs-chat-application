import { toast } from "sonner";
import { getConversationMeta, previewText, senderName } from "@/lib/conversationMeta";
import { useAuthStore } from "@/stores/authStore";
import { useContactsStore } from "@/stores/contactsStore";
import { useNotificationsStore } from "@/stores/notificationsStore";
import { useUiStore } from "@/stores/uiStore";
import type { Conversation, Message } from "@/types";

let audioCtx: AudioContext | null = null;

export function playBeep() {
  try {
    const Ctx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx ?? new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.26);
  } catch {
    /* audio is optional */
  }
}

/** Records an in-app notification and (optionally) shows a toast for a new incoming message. */
export function notifyIncoming(conv: Conversation, message: Message, openConversation: (id: string) => void) {
  if (conv.muted) return;
  const contacts = useContactsStore.getState().contacts;
  const meta = getConversationMeta(conv, contacts);
  const auth = useAuthStore.getState();
  const myName = auth.users.find((u) => u.id === auth.session?.userId)?.name ?? "You";
  const who = senderName(message.senderId, contacts, myName);
  const body = previewText(message);
  const title = conv.type === "group" ? `${who} in ${meta.title}` : meta.title;

  useNotificationsStore.getState().add({ conversationId: conv.id, messageId: message.id, title, body });

  const { settings } = useUiStore.getState();
  if (settings.toasts) {
    toast(title, {
      description: body.length > 90 ? `${body.slice(0, 90)}…` : body,
      action: { label: "View", onClick: () => openConversation(conv.id) },
    });
  }
  if (settings.sound) playBeep();
}
