import { Clock, FileImage, MessageSquareText, Search, TrendingUp, Users, X } from "lucide-react";
import { useMemo } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Highlight } from "@/components/ui/Highlight";
import { SEARCH_SUGGESTIONS } from "@/constants";
import { getConversationMeta, previewText } from "@/lib/conversationMeta";
import { openConversation, startDirectChat } from "@/services/chatService";
import { useContactsStore } from "@/stores/contactsStore";
import { useConversationsStore } from "@/stores/conversationsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import { formatListTime } from "@/utils/format";

interface Props {
  query: string;
  setQuery: (q: string) => void;
  /** Called once the user picked a result (to close the search UI). */
  onDone: () => void;
}

const Heading = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
  <p className="flex items-center gap-2 px-4 pt-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">
    {icon} {children}
  </p>
);

export function SearchSuggestions({ setQuery }: Pick<Props, "setQuery">) {
  const recent = useUiStore((s) => s.recentSearches);
  const remove = useUiStore((s) => s.removeRecentSearch);
  const clear = useUiStore((s) => s.clearRecentSearches);
  const contacts = useContactsStore((s) => s.contacts);
  const online = contacts.filter((c) => c.status === "online").slice(0, 4);

  return (
    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto pb-4">
      {recent.length > 0 && (
        <>
          <div className="flex items-center justify-between pr-4">
            <Heading icon={<Clock size={12} />}>Recent searches</Heading>
            <button onClick={clear} className="text-xs text-accent hover:underline">
              Clear
            </button>
          </div>
          {recent.map((r) => (
            <div key={r} className="group mx-2 flex items-center rounded-xl hover:bg-ink/5">
              <button
                onClick={() => setQuery(r)}
                className="flex flex-1 items-center gap-3 px-3 py-2.5 text-left text-sm text-ink"
              >
                <Search size={15} className="text-muted" /> {r}
              </button>
              <button
                aria-label={`Remove ${r}`}
                onClick={() => remove(r)}
                className="mr-2 rounded-full p-1.5 text-muted hover:bg-ink/10 hover:text-ink"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </>
      )}
      <Heading icon={<TrendingUp size={12} />}>Suggestions</Heading>
      <div className="flex flex-wrap gap-2 px-4">
        {SEARCH_SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setQuery(s)}
            className="rounded-full border border-line bg-ink/5 px-3 py-1.5 text-[13px] text-ink transition hover:border-primary/50 hover:bg-primary/10"
          >
            {s}
          </button>
        ))}
      </div>
      <Heading icon={<Users size={12} />}>Online now</Heading>
      <div className="px-2">
        {online.map((c) => (
          <button
            key={c.id}
            onClick={() => startDirectChat(c.id)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-ink/5"
          >
            <Avatar name={c.name} hue={c.hue} src={c.avatar} status="online" size={34} />
            <span className="text-sm text-ink">{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SearchResults({ query, onDone }: Props) {
  const q = query.trim().toLowerCase();
  const contacts = useContactsStore((s) => s.contacts);
  const conversations = useConversationsStore((s) => s.conversations);
  const byConversation = useMessagesStore((s) => s.byConversation);
  const addRecent = useUiStore((s) => s.addRecentSearch);
  const scrollToMessage = useUiStore((s) => s.scrollToMessage);
  const openLightbox = useUiStore((s) => s.openLightbox);

  const results = useMemo(() => {
    const people = contacts.filter((c) => [c.name, c.email, c.role].some((f) => f.toLowerCase().includes(q)));
    const chats = conversations
      .map((conv) => ({ conv, meta: getConversationMeta(conv, contacts) }))
      .filter(({ meta }) => meta.title.toLowerCase().includes(q));
    const messages: { convId: string; id: string; text: string; at: number }[] = [];
    const media: { src: string; name: string }[] = [];
    for (const [convId, list] of Object.entries(byConversation)) {
      for (const m of list) {
        if (m.deleted || m.system) continue;
        if (m.text.toLowerCase().includes(q)) messages.push({ convId, id: m.id, text: m.text, at: m.createdAt });
        for (const a of m.attachments) {
          if (a.kind === "image" && a.name.toLowerCase().includes(q)) media.push({ src: a.dataUrl, name: a.name });
        }
      }
    }
    messages.sort((a, b) => b.at - a.at);
    return { people, chats, messages: messages.slice(0, 15), media: media.slice(0, 8) };
  }, [q, contacts, conversations, byConversation]);

  const total = results.people.length + results.chats.length + results.messages.length + results.media.length;

  if (total === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
        <Search size={32} className="text-muted" />
        <p className="font-medium text-ink">No results for “{query}”</p>
        <p className="text-sm text-muted">Try a different name, keyword or file name.</p>
      </div>
    );
  }

  return (
    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-4">
      {results.people.length > 0 && (
        <>
          <Heading icon={<Users size={12} />}>Contacts</Heading>
          {results.people.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                addRecent(query);
                startDirectChat(c.id);
                onDone();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-ink/5"
            >
              <Avatar name={c.name} src={c.avatar} hue={c.hue} status={c.status} size={38} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  <Highlight text={c.name} query={query} />
                </p>
                <p className="truncate text-xs text-muted">
                  <Highlight text={c.role} query={query} />
                </p>
              </div>
            </button>
          ))}
        </>
      )}
      {results.chats.length > 0 && (
        <>
          <Heading icon={<Users size={12} />}>Chats & groups</Heading>
          {results.chats.map(({ conv, meta }) => (
            <button
              key={conv.id}
              onClick={() => {
                addRecent(query);
                openConversation(conv.id);
                onDone();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-ink/5"
            >
              <Avatar
                name={meta.title}
                src={meta.avatar}
                hue={meta.hue}
                group={meta.isGroup && !meta.avatar}
                size={38}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  <Highlight text={meta.title} query={query} />
                </p>
                <p className="truncate text-xs text-muted">
                  {meta.isGroup ? `${conv.participantIds.length} members` : "Direct message"}
                  {conv.archived ? " · Archived" : ""}
                </p>
              </div>
            </button>
          ))}
        </>
      )}
      {results.messages.length > 0 && (
        <>
          <Heading icon={<MessageSquareText size={12} />}>Messages</Heading>
          {results.messages.map((m) => {
            const conv = conversations.find((c) => c.id === m.convId);
            if (!conv) return null;
            const meta = getConversationMeta(conv, contacts);
            const idx = m.text.toLowerCase().indexOf(q);
            const snippet = (idx > 30 ? "…" : "") + m.text.slice(Math.max(0, idx - 30), idx + 80);
            return (
              <button
                key={m.id}
                onClick={() => {
                  addRecent(query);
                  openConversation(m.convId);
                  scrollToMessage(m.id);
                  onDone();
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left hover:bg-ink/5"
              >
                <Avatar
                  name={meta.title}
                  src={meta.avatar}
                  hue={meta.hue}
                  group={meta.isGroup && !meta.avatar}
                  size={38}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-ink">{meta.title}</p>
                    <span className="shrink-0 text-[11px] text-muted">{formatListTime(m.at)}</span>
                  </div>
                  <p className="line-clamp-2 text-[13px] text-muted">
                    <Highlight text={snippet || previewText(undefined)} query={query} />
                  </p>
                </div>
              </button>
            );
          })}
        </>
      )}
      {results.media.length > 0 && (
        <>
          <Heading icon={<FileImage size={12} />}>Shared media</Heading>
          <div className="grid grid-cols-4 gap-1.5 px-3">
            {results.media.map((m, i) => (
              <button
                key={i}
                title={m.name}
                onClick={() => {
                  addRecent(query);
                  openLightbox(results.media, i);
                }}
                className="aspect-square overflow-hidden rounded-xl bg-ink/10"
              >
                <img src={m.src} alt={m.name} className="h-full w-full object-cover transition hover:scale-105" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
