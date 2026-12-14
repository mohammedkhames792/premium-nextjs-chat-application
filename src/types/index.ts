export type PresenceStatus = "online" | "away" | "busy" | "offline";
export type Tone = "friendly" | "formal" | "witty" | "techy";
export type ThemeMode = "dark" | "light" | "system";
export type ConversationFilter = "all" | "unread" | "groups" | "archived";
export type DeliveryStatus = "sending" | "sent" | "delivered" | "read";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  bio: string;
  status: PresenceStatus;
  createdAt: number;
}

export interface Session {
  userId: string;
  remember: boolean;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  hue: number;
  status: PresenceStatus;
  lastSeen: number;
  bio: string;
  role: string;
  phone: string;
  location: string;
  tone: Tone;
}

export interface Conversation {
  id: string;
  type: "direct" | "group";
  /** Direct chats: the other person. */
  contactId?: string;
  /** Groups only */
  name?: string;
  avatar?: string;
  hue: number;
  description?: string;
  participantIds: string[];
  adminIds: string[];
  pinned: boolean;
  archived: boolean;
  muted: boolean;
  unreadCount: number;
  createdAt: number;
  lastActivity: number;
}

export interface Attachment {
  id: string;
  kind: "image" | "file";
  name: string;
  size: number;
  mime: string;
  dataUrl: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: number;
  editedAt?: number;
  deleted?: boolean;
  system?: boolean;
  replyToId?: string;
  forwarded?: boolean;
  reactions: Record<string, string[]>;
  pinned: boolean;
  status: DeliveryStatus;
  attachments: Attachment[];
}

export interface AppNotification {
  id: string;
  conversationId: string;
  messageId: string;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
}

export interface AppSettings {
  toasts: boolean;
  sound: boolean;
  enterToSend: boolean;
  simulate: boolean;
}

export interface LightboxItem {
  src: string;
  name: string;
}

export type ModalState =
  | { type: "newChat" }
  | { type: "newGroup" }
  | { type: "profile" }
  | { type: "settings" }
  | { type: "forward"; messageIds: string[]; conversationId: string }
  | { type: "addMembers"; conversationId: string }
  | null;
