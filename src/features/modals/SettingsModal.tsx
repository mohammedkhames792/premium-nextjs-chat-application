import { CheckCheck, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { Toggle } from "@/components/ui/Toggle";
import { playBeep } from "@/services/notificationService";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useNotificationsStore } from "@/stores/notificationsStore";
import { useUiStore } from "@/stores/uiStore";
import type { ThemeMode } from "@/types";
import { cn } from "@/utils/cn";

const THEMES: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "System", icon: Monitor },
];

function Row({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      {children}
    </div>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const settings = useUiStore((s) => s.settings);
  const update = useUiStore((s) => s.updateSettings);
  const [confirm, setConfirm] = useState(false);

  const resetDemo = () => {
    useConversationsStore.getState().reset();
    useMessagesStore.getState().reset();
    useContactsStore.getState().reset();
    useNotificationsStore.getState().clear();
    useUiStore.getState().setUnreadAnchor(null);
    useUiStore.getState().setMobileScreen("list");
    useUiStore.getState().setConvSearch("");
    useUiStore.getState().setReplyingTo(null);
    useUiStore.getState().setEditing(null);
    toast.success("Demo data restored");
    onClose();
  };

  const markEverythingRead = () => {
    const convs = useConversationsStore.getState();
    convs.conversations.forEach((c) => convs.setUnread(c.id, 0));
    useNotificationsStore.getState().markAllRead();
    toast.success("All conversations marked as read");
  };

  return (
    <Modal open onClose={onClose} title="Settings" description="Preferences are saved on this device.">
      <div className="divide-y divide-line">
        <div className="pb-4">
          <p className="mb-2 text-sm font-medium text-ink">Appearance</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
            {THEMES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={theme === id}
                onClick={() => setTheme(id)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-medium transition",
                  theme === id ? "border-primary bg-primary/10 text-ink" : "border-line text-muted hover:bg-ink/5",
                )}
              >
                <Icon size={18} /> {label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted">System follows your operating system appearance automatically.</p>
        </div>

        <Row title="Toast notifications" hint="Show a pop-up when a new message arrives">
          <Toggle label="Toast notifications" checked={settings.toasts} onChange={(v) => update({ toasts: v })} />
        </Row>
        <Row title="Notification sound" hint="Play a soft chime on new messages">
          <Toggle
            label="Notification sound"
            checked={settings.sound}
            onChange={(v) => {
              update({ sound: v });
              if (v) playBeep();
            }}
          />
        </Row>
        <Row title="Enter to send" hint="Shift + Enter adds a new line (touch keyboards always insert a line)">
          <Toggle label="Enter to send" checked={settings.enterToSend} onChange={(v) => update({ enterToSend: v })} />
        </Row>
        <Row title="Simulate incoming messages" hint="Contacts occasionally write to you while the app is open">
          <Toggle
            label="Simulate incoming messages"
            checked={settings.simulate}
            onChange={(v) => update({ simulate: v })}
          />
        </Row>

        <div className="grid gap-2 pt-4">
          <Button variant="secondary" block icon={<CheckCheck size={16} />} onClick={markEverythingRead}>
            Mark all chats as read
          </Button>
          <Button variant="secondary" block icon={<RotateCcw size={16} />} onClick={() => setConfirm(true)}>
            Reset demo data
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset demo data?"
        description="Conversations, messages, contacts and notifications will be restored to their original demo state. Your account stays signed in."
        confirmLabel="Reset"
        onConfirm={resetDemo}
      />
    </Modal>
  );
}
