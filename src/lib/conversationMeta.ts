import { ME_ID } from "@/constants";
import type { Contact, Conversation, Message, PresenceStatus } from "@/types";

export interface ConversationMeta {
  title: string;
  avatar?: string;
  hue: number;
  status?: PresenceStatus;
  contact?: Contact;
  isGroup: boolean;
}

export function getConversationMeta(conv: Conversation, contacts: Contact[]): ConversationMeta {
  if (conv.type === "group") {
    return { title: conv.name ?? "Group", avatar: conv.avatar, hue: conv.hue, isGroup: true };
  }
  const contact = contacts.find((c) => c.id === conv.contactId);
  return {
    title: contact?.name ?? "Unknown contact",
    avatar: contact?.avatar,
    hue: contact?.hue ?? conv.hue,
    status: contact?.status,
    contact,
    isGroup: false,
  };
}

export function previewText(message: Message | undefined): string {
  if (!message) return "No messages yet";
  if (message.deleted) return "🚫 This message was deleted";
  if (message.text) return message.text;
  const img = message.attachments.filter((a) => a.kind === "image").length;
  if (img > 0) return img > 1 ? `📷 ${img} photos` : "📷 Photo";
  if (message.attachments.length > 0) return `📎 ${message.attachments[0].name}`;
  return "";
}

export function senderName(senderId: string, contacts: Contact[], myName: string): string {
  if (senderId === ME_ID) return myName;
  return contacts.find((c) => c.id === senderId)?.name ?? "Unknown";
}
