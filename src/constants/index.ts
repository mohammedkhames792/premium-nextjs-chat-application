import type { AppSettings, PresenceStatus } from "@/types";

export const ME_ID = "me";
export const APP_NAME = "Lumora";

export const DEMO_CREDENTIALS = {
  email: "demo@lumora.app",
  password: "Demo1234",
} as const;

export const STORAGE_KEYS = {
  auth: "lumora.auth.v1",
  conversations: "lumora.conversations.v1",
  messages: "lumora.messages.v1",
  contacts: "lumora.contacts.v1",
  notifications: "lumora.notifications.v1",
  ui: "lumora.ui.v1",
  sessionMarker: "lumora.session.active",
  /** Timestamp used to keep seed data ("10 minutes ago"…) stable between reloads. */
  seedStamp: "lumora.seed.v1",
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  toasts: true,
  sound: false,
  enterToSend: true,
  simulate: true,
};

export const STATUS_META: Record<PresenceStatus, { label: string; color: string }> = {
  online: { label: "Online", color: "#10B981" },
  away: { label: "Away", color: "#F59E0B" },
  busy: { label: "Do not disturb", color: "#F43F5E" },
  offline: { label: "Offline", color: "#64748B" },
};

export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export const EMOJI_GROUPS: { id: string; label: string; icon: string; emojis: string[] }[] = [
  {
    id: "smileys",
    label: "Smileys",
    icon: "😀",
    emojis:
      "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😛 😜 🤪 🤗 🤔 🤨 😐 😑 😶 🙄 😏 😴 😮 😯 😲 🥺 😢 😭 😤 😡 🤯 😳 🥳 😎 🤓 🫡 🤝".split(
        " ",
      ),
  },
  {
    id: "gestures",
    label: "Gestures",
    icon: "👍",
    emojis: "👍 👎 👌 ✌️ 🤞 🤟 🤘 👏 🙌 🙏 💪 👋 🤙 ☝️ 👀 🫶 💅 ✍️".split(" "),
  },
  {
    id: "hearts",
    label: "Hearts",
    icon: "❤️",
    emojis: "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 ❣️ 💕 💞 💖 💘 ✨ ⭐ 🌟 💫 🔥 💯".split(" "),
  },
  {
    id: "objects",
    label: "Objects",
    icon: "🎉",
    emojis: "🎉 🎊 🎁 🏆 🚀 💡 📌 📎 📷 🎧 💻 📱 ☕ 🍕 🍔 🍰 🍻 🌮 🎮 🎵 📅 ✅ ❌ ⚡ 🌈 🌍".split(" "),
  },
];

export const SEARCH_SUGGESTIONS = ["design", "launch", "photos", "invoice", "weekend", "meeting"];

export const AVATAR_HUES = [235, 262, 190, 160, 330, 25, 285, 210];
