import {
  ChevronsLeft,
  ChevronsRight,
  MessageCircle,
  MessageSquarePlus,
  Search,
  Settings,
  UsersRound,
  X,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/Button";
import { FloatingMenu, MenuItem } from "@/components/ui/FloatingMenu";
import { rectOf, type AnchorRect } from "@/components/ui/anchor";
import { Logo } from "@/features/auth/AuthLayout";
import { NotificationsDropdown } from "@/features/notifications/NotificationsDropdown";
import { SearchResults, SearchSuggestions } from "@/features/search/SearchPanel";
import { STATUS_META } from "@/constants";
import { useCurrentUser } from "@/stores/authStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useUiStore } from "@/stores/uiStore";
import { cn } from "@/utils/cn";
import { ContactList } from "./ContactList";
import { ConversationList, FilterTabs } from "./ConversationList";
import { ProfileMenu } from "./ProfileMenu";

export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const user = useCurrentUser();
  const tab = useUiStore((s) => s.sidebarTab);
  const setTab = useUiStore((s) => s.setSidebarTab);
  const toggleLeft = useUiStore((s) => s.toggleLeft);
  const openModal = useUiStore((s) => s.openModal);
  const addRecent = useUiStore((s) => s.addRecentSearch);
  const totalUnread = useConversationsStore((s) =>
    s.conversations.reduce((n, c) => (c.archived || c.muted ? n : n + c.unreadCount), 0),
  );

  const [query, setQuery] = useState("");
  // Suggestions appear while the field is focused; they collapse as soon as the
  // user clicks anywhere else (so the chat list is never hidden behind them).
  const [focused, setFocused] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState<AnchorRect | null>(null);
  const [newAnchor, setNewAnchor] = useState<AnchorRect | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focused) return;
    const onPointerDown = (e: PointerEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) setFocused(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocused(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [focused]);

  if (!user) return null;
  const searching = query.trim().length > 0;
  const showSuggestions = focused && !searching;
  const closeSearch = () => {
    setQuery("");
    setFocused(false);
    inputRef.current?.blur();
  };

  const newMenu = (
    <FloatingMenu anchor={newAnchor} onClose={() => setNewAnchor(null)} className="w-52 py-1.5">
      <MenuItem
        icon={<MessageSquarePlus size={16} />}
        label="New conversation"
        onClick={() => {
          setNewAnchor(null);
          openModal({ type: "newChat" });
        }}
      />
      <MenuItem
        icon={<UsersRound size={16} />}
        label="New group"
        onClick={() => {
          setNewAnchor(null);
          openModal({ type: "newGroup" });
        }}
      />
    </FloatingMenu>
  );

  // ── Collapsed rail ──
  if (collapsed) {
    return (
      <div className="flex h-full w-full flex-col items-center gap-2 py-3">
        <Logo size={40} />
        <IconButton label="Expand sidebar" onClick={toggleLeft}>
          <ChevronsRight size={19} />
        </IconButton>
        <IconButton label="New conversation" onClick={(e) => setNewAnchor(rectOf(e.currentTarget))}>
          <MessageSquarePlus size={19} />
        </IconButton>
        <NotificationsDropdown />
        <div className="my-1 h-px w-8 bg-line" />
        <div className="scroll-thin min-h-0 w-full flex-1 overflow-y-auto px-2">
          <ConversationList compact />
        </div>
        <IconButton label="Settings" onClick={() => openModal({ type: "settings" })}>
          <Settings size={19} />
        </IconButton>
        <button aria-label="Profile menu" onClick={(e) => setProfileAnchor(rectOf(e.currentTarget))}>
          <Avatar name={user.name} src={user.avatar} hue={235} status={user.status} size={40} />
        </button>
        {newMenu}
        <ProfileMenu anchor={profileAnchor} onClose={() => setProfileAnchor(null)} />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-1 px-3 pt-4 pb-3">
        <button
          onClick={(e) => setProfileAnchor(rectOf(e.currentTarget))}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-1.5 text-left transition hover:bg-ink/5"
          aria-label="Open profile menu"
        >
          <Avatar name={user.name} src={user.avatar} hue={235} status={user.status} size={42} />
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-semibold text-ink">{user.name}</span>
            <span className="block truncate text-xs" style={{ color: STATUS_META[user.status].color }}>
              {STATUS_META[user.status].label}
            </span>
          </span>
        </button>
        <NotificationsDropdown />
        <IconButton label="New chat or group" onClick={(e) => setNewAnchor(rectOf(e.currentTarget))}>
          <MessageSquarePlus size={19} />
        </IconButton>
        <IconButton label="Collapse sidebar" className="max-md:hidden" onClick={toggleLeft}>
          <ChevronsLeft size={19} />
        </IconButton>
      </div>

      {/* Search */}
      <div ref={searchBoxRef} className="flex items-center gap-2 px-4 pb-3">
        <div className="flex h-10 flex-1 items-center gap-2.5 rounded-xl border border-line bg-ink/[0.04] px-3 transition focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
          <Search size={16} className="text-muted" />
          <input
            id="global-search-input"
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addRecent(query);
              if (e.key === "Escape") closeSearch();
            }}
            placeholder="Search chats, people, messages…"
            aria-label="Search"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="flex h-6 w-6 items-center justify-center rounded-full text-muted transition hover:bg-ink/10 hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>
        {(searching || focused) && (
          <button type="button" onClick={closeSearch} className="text-sm font-medium text-accent hover:underline">
            Cancel
          </button>
        )}
      </div>

      {/* Body */}
      {searching ? (
        <SearchResults query={query} setQuery={setQuery} onDone={closeSearch} />
      ) : showSuggestions ? (
        <SearchSuggestions setQuery={setQuery} />
      ) : tab === "chats" ? (
        <>
          <FilterTabs />
          <ConversationList />
        </>
      ) : (
        <ContactList />
      )}

      {/* Bottom nav */}
      <nav className="safe-bottom grid grid-cols-2 border-t border-line" aria-label="Sidebar sections">
        {(
          [
            { id: "chats", label: "Chats", icon: MessageCircle },
            { id: "contacts", label: "Contacts", icon: Users },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              setTab(id);
              closeSearch();
            }}
            aria-current={tab === id}
            className={cn(
              "relative flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition",
              tab === id ? "text-primary" : "text-muted hover:text-ink",
            )}
          >
            <Icon size={18} />
            {label}
            {id === "chats" && totalUnread > 0 && (
              <span className="brand-gradient rounded-full px-1.5 text-[10px] leading-4 font-bold text-white">
                {totalUnread}
              </span>
            )}
            {tab === id && <span className="brand-gradient absolute top-0 h-0.5 w-12 rounded-full" />}
          </button>
        ))}
      </nav>
      {newMenu}
      <ProfileMenu anchor={profileAnchor} onClose={() => setProfileAnchor(null)} />
    </div>
  );
}
