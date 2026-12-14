import { Check, LogOut, Monitor, Moon, Settings, Sun, UserCog } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { FloatingMenu, MenuDivider, MenuItem } from "@/components/ui/FloatingMenu";
import { type AnchorRect } from "@/components/ui/anchor";
import { STATUS_META } from "@/constants";
import { navigate } from "@/lib/router";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useUiStore } from "@/stores/uiStore";
import type { PresenceStatus, ThemeMode } from "@/types";
import { cn } from "@/utils/cn";

const THEMES: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "System", icon: Monitor },
];

export function ProfileMenu({ anchor, onClose }: { anchor: AnchorRect | null; onClose: () => void }) {
  const user = useCurrentUser();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const openModal = useUiStore((s) => s.openModal);
  const setStatus = useAuthStore((s) => s.setStatus);
  const signOut = useAuthStore((s) => s.signOut);
  if (!user) return null;

  return (
    <FloatingMenu anchor={anchor} onClose={onClose} align="start" className="w-64">
      <div className="flex items-center gap-3 px-3.5 pt-3 pb-2">
        <Avatar name={user.name} src={user.avatar} hue={235} status={user.status} size={38} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
      </div>
      <div className="px-2 pb-2">
        <div className="flex rounded-xl bg-ink/5 p-1" role="radiogroup" aria-label="Theme">
          {THEMES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={theme === id}
              onClick={() => setTheme(id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition",
                theme === id ? "bg-primary text-white shadow" : "text-muted hover:text-ink",
              )}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>
      <MenuDivider />
      <p className="px-3.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">Status</p>
      {(Object.keys(STATUS_META) as PresenceStatus[]).map((s) => (
        <MenuItem
          key={s}
          label={STATUS_META[s].label}
          icon={<span className="block h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />}
          trailing={user.status === s ? <Check size={15} className="text-accent" /> : null}
          onClick={() => {
            setStatus(s);
            toast.success(`Status set to ${STATUS_META[s].label}`);
            onClose();
          }}
        />
      ))}
      <MenuDivider />
      <MenuItem
        icon={<UserCog size={16} />}
        label="Edit profile"
        onClick={() => {
          onClose();
          openModal({ type: "profile" });
        }}
      />
      <MenuItem
        icon={<Settings size={16} />}
        label="Settings"
        onClick={() => {
          onClose();
          openModal({ type: "settings" });
        }}
      />
      <MenuDivider />
      <MenuItem
        danger
        icon={<LogOut size={16} />}
        label="Log out"
        onClick={() => {
          onClose();
          signOut();
          navigate("/login", "replace");
          toast.success("You've been logged out");
        }}
      />
    </FloatingMenu>
  );
}
