import { Crown, LogOut, UserMinus, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ME_ID } from "@/constants";
import { leaveGroup, removeMember } from "@/services/chatService";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useContactsStore } from "@/stores/contactsStore";
import { useUiStore } from "@/stores/uiStore";
import type { Conversation } from "@/types";
import { cn } from "@/utils/cn";

export function GroupMembers({ conversation }: { conversation: Conversation }) {
  const contacts = useContactsStore((s) => s.contacts);
  const me = useCurrentUser();
  const openModal = useUiStore((s) => s.openModal);
  const status = useAuthStore((s) => s.users.find((u) => u.id === s.session?.userId)?.status);
  const [removing, setRemoving] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const isAdmin = conversation.adminIds.includes(ME_ID);
  const members = conversation.participantIds
    .filter((id) => id !== ME_ID)
    .map((id) => contacts.find((c) => c.id === id))
    .filter((c) => c !== undefined);
  const removeTarget = contacts.find((c) => c.id === removing);

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">
          Members <span className="text-muted">({conversation.participantIds.length})</span>
        </h3>
        {isAdmin && (
          <button
            onClick={() => openModal({ type: "addMembers", conversationId: conversation.id })}
            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <UserPlus size={14} /> Add
          </button>
        )}
      </div>
      <ul className="space-y-0.5">
        {me && (
          <li className="flex items-center gap-3 rounded-xl p-2">
            <Avatar name={me.name} src={me.avatar} hue={235} status={status} size={36} ringClass="border-sidebar" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
              {me.name} <span className="text-muted">(You)</span>
            </span>
            {isAdmin && (
              <span className="flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                <Crown size={10} /> Admin
              </span>
            )}
          </li>
        )}
        {members.map((c) => (
          <li key={c.id} className="group flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5">
            <Avatar name={c.name} src={c.avatar} hue={c.hue} status={c.status} size={36} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink">{c.name}</span>
              <span className="block truncate text-xs text-muted">{c.role}</span>
            </span>
            {conversation.adminIds.includes(c.id) && (
              <span className="flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                <Crown size={10} /> Admin
              </span>
            )}
            {isAdmin && (
              <button
                aria-label={`Remove ${c.name}`}
                title="Remove from group"
                onClick={() => setRemoving(c.id)}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-rose-500/15 hover:text-rose-400",
                  "[@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus:opacity-100",
                )}
              >
                <UserMinus size={15} />
              </button>
            )}
          </li>
        ))}
      </ul>
      <button
        onClick={() => setLeaving(true)}
        className="mt-2 flex w-full items-center gap-3 rounded-xl p-2 text-sm font-medium text-rose-400 hover:bg-rose-500/10"
      >
        <LogOut size={16} /> Leave group
      </button>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title="Remove member?"
        description={`${removeTarget?.name ?? "This person"} will no longer receive messages from this group.`}
        confirmLabel="Remove"
        onConfirm={() => {
          if (removing) removeMember(conversation.id, removing);
          toast.success("Member removed");
        }}
      />
      <ConfirmDialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title="Leave this group?"
        description="The conversation and its history will be removed from this device."
        confirmLabel="Leave"
        onConfirm={() => leaveGroup(conversation.id)}
      />
    </section>
  );
}
