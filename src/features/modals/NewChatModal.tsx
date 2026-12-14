import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Mail, Search, User, UserPlus, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { AVATAR_HUES, STATUS_META } from "@/constants";
import { contactSchema, type ContactValues } from "@/lib/validation";
import { startDirectChat } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { useUiStore } from "@/stores/uiStore";
import type { Contact, Tone } from "@/types";
import { pick, uid } from "@/utils/format";

const TONES: Tone[] = ["friendly", "witty", "techy", "formal"];

/** Builds a brand-new contact record (impure bits kept out of the component). */
function buildContact(values: ContactValues): Contact {
  return {
    id: uid("c"),
    name: values.name,
    email: values.email.toLowerCase(),
    hue: pick(AVATAR_HUES),
    status: "online",
    lastSeen: Date.now(),
    bio: "Hey there! I'm using Lumora.",
    role: "New contact",
    phone: "—",
    location: "Unknown",
    tone: pick(TONES),
  };
}

export function NewChatModal({ onClose }: { onClose: () => void }) {
  const contacts = useContactsStore((s) => s.contacts);
  const addContact = useContactsStore((s) => s.addContact);
  const openModal = useUiStore((s) => s.openModal);
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { name: "", email: "" } });

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return contacts
      .filter(
        (c) =>
          !s ||
          c.name.toLowerCase().includes(s) ||
          c.email.toLowerCase().includes(s) ||
          c.role.toLowerCase().includes(s),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [contacts, q]);

  const start = (id: string) => {
    startDirectChat(id);
    onClose();
  };

  const onAdd = (v: ContactValues) => {
    if (contacts.some((c) => c.email.toLowerCase() === v.email.toLowerCase())) {
      toast.error("A contact with this email already exists");
      return;
    }
    const contact = buildContact(v);
    addContact(contact);
    toast.success(`${v.name} added to contacts`);
    start(contact.id);
  };

  return (
    <Modal open onClose={onClose} title="New conversation" description="Choose someone to message.">
      <div className="space-y-3">
        <div className="flex h-11 items-center gap-2 rounded-xl border border-line bg-ink/[0.04] px-3 focus-within:border-primary/60">
          <Search size={16} className="text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email or role"
            aria-label="Search contacts"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70"
          />
        </div>

        <button
          onClick={() => openModal({ type: "newGroup" })}
          className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-ink/5"
        >
          <span className="brand-gradient flex h-10 w-10 items-center justify-center rounded-full text-white">
            <UsersRound size={18} />
          </span>
          <span className="text-sm font-medium text-ink">Create a new group</span>
        </button>

        <div className="scroll-thin max-h-60 space-y-0.5 overflow-y-auto">
          {list.length === 0 && <p className="py-6 text-center text-sm text-muted">No contacts match “{q}”.</p>}
          {list.map((c) => (
            <button
              key={c.id}
              onClick={() => start(c.id)}
              className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-ink/5"
            >
              <Avatar name={c.name} src={c.avatar} hue={c.hue} status={c.status} size={40} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">{c.name}</span>
                <span className="block truncate text-xs text-muted">
                  {STATUS_META[c.status].label} · {c.role}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-line">
          <button
            onClick={() => setAdding((a) => !a)}
            className="flex w-full items-center gap-3 p-3 text-left"
            aria-expanded={adding}
          >
            <UserPlus size={18} className="text-accent" />
            <span className="flex-1 text-sm font-medium text-ink">Add a new contact</span>
            <ChevronDown size={16} className={`text-muted transition ${adding ? "rotate-180" : ""}`} />
          </button>
          {adding && (
            <form onSubmit={handleSubmit(onAdd)} className="space-y-3 px-3 pb-3" noValidate>
              <Field
                label="Name"
                placeholder="Taylor Swift"
                icon={<User size={15} />}
                error={errors.name?.message}
                {...register("name")}
              />
              <Field
                label="Email"
                type="email"
                placeholder="taylor@example.com"
                icon={<Mail size={15} />}
                error={errors.email?.message}
                {...register("email")}
              />
              <Button type="submit" block>
                Add & start chat
              </Button>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}
