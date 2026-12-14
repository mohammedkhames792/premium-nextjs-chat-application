import {
  Archive,
  ArchiveRestore,
  Bell,
  BellOff,
  Camera,
  Check,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Pin,
  PinOff,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Toggle } from "@/components/ui/Toggle";
import { ME_ID, STATUS_META } from "@/constants";
import { useConversationMeta } from "@/hooks/useConversation";
import { groupSchema } from "@/lib/validation";
import { deleteConversation, renameGroup, setGroupAvatar } from "@/services/chatService";
import { useConversationsStore } from "@/stores/conversationsStore";
import { EMPTY_MESSAGES, useMessagesStore } from "@/stores/messagesStore";
import type { Conversation } from "@/types";
import { cn } from "@/utils/cn";
import { fileToAvatar } from "@/utils/files";
import { formatFullDate, formatLastSeen } from "@/utils/format";
import { ConversationSearch } from "./ConversationSearch";
import { GroupMembers } from "./GroupMembers";
import { SharedMedia } from "./SharedMedia";

function QuickAction({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button onClick={onClick} className="group flex flex-1 flex-col items-center gap-1.5">
      <span
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-2xl transition",
          active ? "bg-primary/20 text-primary" : "bg-ink/5 text-ink group-hover:bg-ink/10",
        )}
      >
        {icon}
      </span>
      <span className="text-[11px] font-medium text-muted">{label}</span>
    </button>
  );
}

function GroupTitle({ conversation, title }: { conversation: Conversation; title: string }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const parsed = groupSchema.safeParse({ name: value });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid name");
    if (parsed.data.name !== title) {
      renameGroup(conversation.id, parsed.data.name);
      toast.success("Group renamed");
    }
    setEditing(false);
    setError(null);
  };

  if (!editing) {
    return (
      <div className="flex items-center justify-center gap-1.5">
        <h2 className="truncate text-lg font-semibold text-ink">{title}</h2>
        {conversation.adminIds.includes(ME_ID) && (
          <IconButton
            label="Edit group name"
            size="sm"
            onClick={() => {
              setValue(title);
              setEditing(true);
            }}
          >
            <Pencil size={14} />
          </IconButton>
        )}
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-center gap-1">
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
          aria-label="Group name"
          className="h-9 min-w-0 flex-1 rounded-lg border border-primary/60 bg-ink/5 px-3 text-center text-sm text-ink"
        />
        <IconButton label="Save name" size="sm" onClick={save}>
          <Check size={16} className="text-success" />
        </IconButton>
        <IconButton
          label="Cancel"
          size="sm"
          onClick={() => {
            setEditing(false);
            setError(null);
          }}
        >
          <X size={16} />
        </IconButton>
      </div>
      {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
    </div>
  );
}

export function InfoPanel({ conversation, onClose }: { conversation: Conversation; onClose: () => void }) {
  const meta = useConversationMeta(conversation);
  const messages = useMessagesStore((s) => s.byConversation[conversation.id] ?? EMPTY_MESSAGES);
  const store = useConversationsStore.getState;
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (!meta) return null;
  const contact = meta.contact;
  const isGroup = conversation.type === "group";

  const onAvatar = async (file?: File) => {
    if (!file) return;
    try {
      setGroupAvatar(conversation.id, await fileToAvatar(file));
      toast.success("Group photo updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update photo");
    }
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-4">
        <h2 className="text-base font-semibold text-ink">{isGroup ? "Group info" : "Contact info"}</h2>
        <IconButton label="Close info panel" onClick={onClose}>
          <X size={19} />
        </IconButton>
      </div>

      <div className="scroll-thin min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
        {/* Profile */}
        <section className="text-center">
          <div className="relative mx-auto w-fit">
            <Avatar
              name={meta.title}
              src={meta.avatar}
              hue={meta.hue}
              group={isGroup && !meta.avatar}
              status={meta.status}
              size={96}
            />
            {isGroup && conversation.adminIds.includes(ME_ID) && (
              <>
                <button
                  aria-label="Change group photo"
                  onClick={() => fileInput.current?.click()}
                  className="brand-gradient absolute right-0 bottom-0 flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-sidebar"
                >
                  <Camera size={16} />
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    void onAvatar(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </>
            )}
          </div>
          <div className="mt-3">
            {isGroup ? (
              <GroupTitle conversation={conversation} title={meta.title} />
            ) : (
              <h2 className="truncate text-lg font-semibold text-ink">{meta.title}</h2>
            )}
            <p className="mt-0.5 text-[13px] text-muted">
              {isGroup
                ? `Group · ${conversation.participantIds.length} members`
                : contact?.status === "offline"
                  ? formatLastSeen(contact.lastSeen)
                  : contact
                    ? `${STATUS_META[contact.status].label} · ${contact.role}`
                    : ""}
            </p>
            {(isGroup ? conversation.description : contact?.bio) && (
              <p className="mx-auto mt-3 max-w-[260px] text-sm leading-relaxed text-ink/80">
                {isGroup ? conversation.description : contact?.bio}
              </p>
            )}
          </div>
          <div className="mt-5 flex gap-2">
            <QuickAction
              icon={conversation.muted ? <BellOff size={19} /> : <Bell size={19} />}
              label={conversation.muted ? "Muted" : "Mute"}
              active={conversation.muted}
              onClick={() => {
                store().toggleMute(conversation.id);
                toast.success(conversation.muted ? "Notifications on" : "Chat muted");
              }}
            />
            <QuickAction
              icon={conversation.pinned ? <PinOff size={19} /> : <Pin size={19} />}
              label={conversation.pinned ? "Unpin" : "Pin"}
              active={conversation.pinned}
              onClick={() => {
                if (conversation.archived) return toast.info("Unarchive the chat to pin it");
                store().togglePin(conversation.id);
              }}
            />
            <QuickAction
              icon={conversation.archived ? <ArchiveRestore size={19} /> : <Archive size={19} />}
              label={conversation.archived ? "Restore" : "Archive"}
              onClick={() => {
                store().toggleArchive(conversation.id);
                toast.success(conversation.archived ? "Chat restored" : "Chat archived");
              }}
            />
          </div>
        </section>

        <ConversationSearch conversationId={conversation.id} />

        {isGroup && <GroupMembers conversation={conversation} />}

        <SharedMedia conversationId={conversation.id} />

        {/* About */}
        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Conversation info</h3>
          <dl className="space-y-3 rounded-2xl bg-ink/[0.04] p-4 text-sm">
            {contact && (
              <>
                <div className="flex items-center gap-3">
                  <Mail size={15} className="shrink-0 text-muted" />
                  <dd className="truncate text-ink">{contact.email}</dd>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={15} className="shrink-0 text-muted" />
                  <dd className="text-ink">{contact.phone}</dd>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={15} className="shrink-0 text-muted" />
                  <dd className="text-ink">{contact.location}</dd>
                </div>
              </>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Created</dt>
              <dd className="text-ink">{formatFullDate(conversation.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Messages</dt>
              <dd className="text-ink">{messages.filter((m) => !m.system && !m.deleted).length}</dd>
            </div>
          </dl>
        </section>

        {/* Notifications */}
        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Notifications</h3>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-ink/[0.04] p-4">
            <div>
              <p className="text-sm font-medium text-ink">
                {isGroup ? "Mute group notifications" : "Mute notifications"}
              </p>
              <p className="text-xs text-muted">No toasts or alerts. Unread counts still update.</p>
            </div>
            <Toggle
              checked={conversation.muted}
              onChange={() => store().toggleMute(conversation.id)}
              label="Mute notifications"
            />
          </div>
        </section>

        {!isGroup && (
          <button
            onClick={() => setConfirmDelete(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 py-3 text-sm font-medium text-rose-400 hover:bg-rose-500/20"
          >
            <Trash2 size={16} /> Delete conversation
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this conversation?"
        description={`“${meta.title}” and all of its messages will be permanently removed from this device.`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteConversation(conversation.id);
          toast.success("Conversation deleted");
        }}
      />
    </div>
  );
}
