import { ArrowLeft, MoreVertical, PanelRight, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/Button";
import { rectOf, type AnchorRect } from "@/components/ui/anchor";
import { ME_ID, STATUS_META } from "@/constants";
import { useConversationMeta } from "@/hooks/useConversation";
import { useIsWide } from "@/hooks/useMediaQuery";
import { closeConversation } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { NO_TYPING, useTypingStore } from "@/stores/typingStore";
import { useUiStore } from "@/stores/uiStore";
import type { Conversation } from "@/types";
import { formatLastSeen } from "@/utils/format";
import { ConversationMenu } from "@/features/sidebar/ConversationMenu";

export function ChatHeader({ conversation }: { conversation: Conversation }) {
  const meta = useConversationMeta(conversation);
  const contacts = useContactsStore((s) => s.contacts);
  const typingIds = useTypingStore((s) => s.typing[conversation.id] ?? NO_TYPING);
  const wide = useIsWide();
  const infoOpen = useUiStore((s) => s.infoOpen);
  const infoDrawer = useUiStore((s) => s.infoDrawer);
  const setInfoOpen = useUiStore((s) => s.setInfoOpen);
  const setInfoDrawer = useUiStore((s) => s.setInfoDrawer);
  const [menu, setMenu] = useState<AnchorRect | null>(null);
  if (!meta) return null;

  const open = wide ? infoOpen : infoDrawer;
  const setOpen = (v: boolean) => (wide ? setInfoOpen(v) : setInfoDrawer(v));

  let subtitle: string;
  let accent = false;
  if (typingIds.length > 0) {
    const names = typingIds.map((id) => contacts.find((c) => c.id === id)?.name.split(" ")[0] ?? "Someone");
    subtitle =
      conversation.type === "group" ? `${names.join(", ")} ${names.length > 1 ? "are" : "is"} typing…` : "typing…";
    accent = true;
  } else if (meta.isGroup) {
    const members = conversation.participantIds
      .filter((id) => id !== ME_ID)
      .map((id) => contacts.find((c) => c.id === id)?.name.split(" ")[0])
      .filter(Boolean);
    subtitle = `You, ${members.slice(0, 3).join(", ")}${members.length > 3 ? ` +${members.length - 3}` : ""}`;
  } else if (meta.contact) {
    subtitle =
      meta.contact.status === "offline"
        ? formatLastSeen(meta.contact.lastSeen)
        : STATUS_META[meta.contact.status].label;
    accent = meta.contact.status === "online";
  } else subtitle = "";

  return (
    <header className="flex h-[68px] shrink-0 items-center gap-2 border-b border-line bg-sidebar/70 px-2 backdrop-blur-xl md:px-4">
      <IconButton label="Back to conversations" className="md:hidden" onClick={closeConversation}>
        <ArrowLeft size={20} />
      </IconButton>
      <button
        onClick={() => setOpen(true)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 text-left"
        aria-label="Open conversation info"
      >
        <Avatar
          name={meta.title}
          src={meta.avatar}
          hue={meta.hue}
          group={meta.isGroup && !meta.avatar}
          status={meta.status}
          size={42}
        />
        <span className="min-w-0">
          <span className="block truncate text-base font-semibold text-ink">{meta.title}</span>
          <span className={`block truncate text-[13px] ${accent ? "text-accent" : "text-muted"}`}>{subtitle}</span>
        </span>
      </button>
      <IconButton
        label="Search in conversation"
        onClick={() => {
          setOpen(true);
          window.setTimeout(() => document.getElementById("conv-search-input")?.focus(), 250);
        }}
      >
        <Search size={19} />
      </IconButton>
      <IconButton label={open ? "Hide info panel" : "Show info panel"} active={open} onClick={() => setOpen(!open)}>
        <PanelRight size={19} />
      </IconButton>
      <IconButton label="Conversation options" onClick={(e) => setMenu(rectOf(e.currentTarget))}>
        <MoreVertical size={19} />
      </IconButton>
      <ConversationMenu conv={conversation} title={meta.title} anchor={menu} onClose={() => setMenu(null)} />
    </header>
  );
}
