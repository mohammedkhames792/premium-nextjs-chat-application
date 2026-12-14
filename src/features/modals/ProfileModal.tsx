import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Trash2, User } from "lucide-react";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { STATUS_META } from "@/constants";
import { profileSchema, type ProfileValues } from "@/lib/validation";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import type { PresenceStatus } from "@/types";
import { cn } from "@/utils/cn";
import { fileToAvatar } from "@/utils/files";

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const user = useCurrentUser();
  const updateUser = useAuthStore((s) => s.updateUser);
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const fileInput = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", bio: user?.bio ?? "", status: user?.status ?? "online" },
  });
  const status = useWatch({ control, name: "status" });
  const bio = useWatch({ control, name: "bio" });
  const displayName = useWatch({ control, name: "name" });
  if (!user) return null;

  const submit = (v: ProfileValues) => {
    updateUser(user.id, { name: v.name, bio: v.bio, status: v.status, avatar });
    toast.success("Profile updated");
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit profile"
      footer={
        <>
          <Button variant="secondary" block onClick={onClose}>
            Cancel
          </Button>
          <Button block onClick={handleSubmit(submit)}>
            Save changes
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <Avatar name={displayName || user.name} src={avatar} hue={235} size={92} />
            <button
              type="button"
              aria-label="Upload avatar"
              onClick={() => fileInput.current?.click()}
              className="brand-gradient absolute right-0 bottom-0 flex h-9 w-9 items-center justify-center rounded-full text-white ring-4 ring-sidebar"
            >
              <Camera size={16} />
            </button>
          </div>
          {avatar && (
            <button
              type="button"
              onClick={() => setAvatar(undefined)}
              className="flex items-center gap-1.5 text-xs text-rose-400 hover:underline"
            >
              <Trash2 size={12} /> Remove photo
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
        <Field label="Display name" icon={<User size={15} />} error={errors.name?.message} {...register("name")} />
        <div>
          <label htmlFor="bio" className="mb-1.5 flex justify-between text-xs font-medium text-muted">
            <span>Bio</span>
            <span>{bio.length}/140</span>
          </label>
          <textarea
            id="bio"
            rows={3}
            {...register("bio")}
            className="w-full resize-none rounded-xl border border-line bg-ink/[0.04] px-3 py-2.5 text-sm text-ink focus:border-primary/70 focus:ring-2 focus:ring-primary/25"
          />
          {errors.bio && (
            <p role="alert" className="mt-1 text-xs text-rose-400">
              {errors.bio.message}
            </p>
          )}
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted">Status</p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(STATUS_META) as PresenceStatus[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setValue("status", s)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition",
                  status === s ? "border-primary bg-primary/10 text-ink" : "border-line text-muted hover:bg-ink/5",
                )}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />{" "}
                {STATUS_META[s].label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted">
          Email: <span className="text-ink/80">{user.email}</span>
        </p>
      </form>
    </Modal>
  );
}
