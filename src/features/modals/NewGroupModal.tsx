import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, X } from "lucide-react";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { groupSchema, type GroupValues } from "@/lib/validation";
import { createGroup, openConversation } from "@/services/chatService";
import { fileToAvatar } from "@/utils/files";
import { ContactPicker } from "./ContactPicker";

export function NewGroupModal({ onClose }: { onClose: () => void }) {
  const [members, setMembers] = useState<string[]>([]);
  const [avatar, setAvatar] = useState<string | undefined>();
  const [memberError, setMemberError] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<GroupValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: { name: "" },
  });
  const name = useWatch({ control, name: "name" });

  const submit = (v: GroupValues) => {
    if (members.length < 2) return setMemberError(true);
    const conv = createGroup(v.name, members, avatar);
    onClose();
    openConversation(conv.id);
    toast.success(`Group “${v.name}” created`);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="New group"
      description="Name your group and add at least two people."
      footer={
        <>
          <Button variant="secondary" block onClick={onClose}>
            Cancel
          </Button>
          <Button block onClick={handleSubmit(submit)}>
            Create group
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div className="flex items-end gap-4">
          <div className="relative">
            <Avatar name={name || "Group"} group={!avatar} src={avatar} hue={250} size={64} />
            <button
              type="button"
              aria-label="Upload group photo"
              onClick={() => fileInput.current?.click()}
              className="brand-gradient absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full text-white ring-2 ring-sidebar"
            >
              <Camera size={13} />
            </button>
            {avatar && (
              <button
                type="button"
                aria-label="Remove group photo"
                onClick={() => setAvatar(undefined)}
                className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white"
              >
                <X size={11} />
              </button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  setAvatar(await fileToAvatar(f));
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Invalid image");
                }
              }}
            />
          </div>
          <div className="flex-1">
            <Field label="Group name" placeholder="Weekend plans" error={errors.name?.message} {...register("name")} />
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Participants · {members.length} selected</p>
          <ContactPicker
            selected={members}
            onToggle={(id) => {
              setMemberError(false);
              setMembers((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
            }}
          />
          {memberError && (
            <p role="alert" className="mt-2 text-xs text-rose-400">
              Select at least two participants.
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
