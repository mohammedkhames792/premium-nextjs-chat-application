import { useUiStore } from "@/stores/uiStore";
import { AddMembersModal } from "./AddMembersModal";
import { ForwardModal } from "./ForwardModal";
import { NewChatModal } from "./NewChatModal";
import { NewGroupModal } from "./NewGroupModal";
import { ProfileModal } from "./ProfileModal";
import { SettingsModal } from "./SettingsModal";

/** Renders whichever global modal is active in the UI store. */
export function ModalHost() {
  const modal = useUiStore((s) => s.modal);
  const close = useUiStore((s) => s.closeModal);
  if (!modal) return null;
  switch (modal.type) {
    case "newChat":
      return <NewChatModal onClose={close} />;
    case "newGroup":
      return <NewGroupModal onClose={close} />;
    case "profile":
      return <ProfileModal onClose={close} />;
    case "settings":
      return <SettingsModal onClose={close} />;
    case "forward":
      return <ForwardModal messageIds={modal.messageIds} conversationId={modal.conversationId} onClose={close} />;
    case "addMembers":
      return <AddMembersModal conversationId={modal.conversationId} onClose={close} />;
  }
}
