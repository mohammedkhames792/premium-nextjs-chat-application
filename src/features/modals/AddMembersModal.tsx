import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { addMembers } from "@/services/chatService";
import { useConversationsStore } from "@/stores/conversationsStore";
import { ContactPicker } from "./ContactPicker";

export function AddMembersModal({ conversationId, onClose }: { conversationId: string; onClose: () => void }) {
  const conv = useConversationsStore((s) => s.conversations.find((c) => c.id === conversationId));
  const [selected, setSelected] = useState<string[]>([]);
  if (!conv) return null;

  return (
    <Modal
      open
      onClose={onClose}
      title="Add participants"
      description={`Add people to “${conv.name ?? "group"}”.`}
      footer={
        <>
          <Button variant="secondary" block onClick={onClose}>
            Cancel
          </Button>
          <Button
            block
            disabled={selected.length === 0}
            onClick={() => {
              addMembers(conversationId, selected);
              toast.success(`${selected.length} ${selected.length === 1 ? "person" : "people"} added`);
              onClose();
            }}
          >
            Add {selected.length > 0 ? `(${selected.length})` : ""}
          </Button>
        </>
      }
    >
      <ContactPicker
        selected={selected}
        excludeIds={conv.participantIds}
        onToggle={(id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
      />
    </Modal>
  );
}
