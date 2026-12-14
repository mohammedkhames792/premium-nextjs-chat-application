import { ImagePlus, Paperclip, Pencil, Reply, Send, Smile, X, FileText } from "lucide-react";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type Ref,
} from "react";
import { toast } from "sonner";
import { EmojiPicker } from "@/components/EmojiPicker";
import { IconButton } from "@/components/ui/Button";
import { FloatingMenu, MenuItem } from "@/components/ui/FloatingMenu";
import { rectOf, type AnchorRect } from "@/components/ui/anchor";
import { ME_ID } from "@/constants";
import { previewText } from "@/lib/conversationMeta";
import { sendMessage } from "@/services/messagingService";
import { useContactsStore } from "@/stores/contactsStore";
import { useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import type { Attachment } from "@/types";
import { cn } from "@/utils/cn";
import { filesToAttachments } from "@/utils/files";
import { formatBytes } from "@/utils/format";

export interface ComposerHandle {
  addFiles: (files: File[]) => void;
}

/** Unsent text per conversation (kept in memory so switching chats never loses a draft). */
const drafts = new Map<string, string>();

interface Props {
  conversationId: string;
  handleRef?: Ref<ComposerHandle>;
}

export function Composer({ conversationId, handleRef }: Props) {
  const [text, setText] = useState(() => drafts.get(conversationId) ?? "");
  const [staged, setStaged] = useState<Attachment[]>([]);
  const [emojiAnchor, setEmojiAnchor] = useState<AnchorRect | null>(null);
  const [attachAnchor, setAttachAnchor] = useState<AnchorRect | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const replyingTo = useUiStore((s) => s.replyingTo);
  const editing = useUiStore((s) => s.editing);
  const setReplyingTo = useUiStore((s) => s.setReplyingTo);
  const setEditing = useUiStore((s) => s.setEditing);
  const enterToSend = useUiStore((s) => s.settings.enterToSend);
  const contacts = useContactsStore((s) => s.contacts);

  const update = (value: string) => {
    setText(value);
    drafts.set(conversationId, value);
  };

  const addFiles = useCallback(async (files: File[]) => {
    if (!files.length) return;
    const { attachments, errors } = await filesToAttachments(files);
    errors.forEach((e) => toast.error(e));
    if (attachments.length) setStaged((s) => [...s, ...attachments]);
  }, []);

  useImperativeHandle(handleRef, () => ({ addFiles: (files) => void addFiles(files) }), [addFiles]);

  // Auto-grow textarea
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  // Entering edit mode loads the message text (state adjusted during render);
  // focusing is a real side effect, so it stays in an effect.
  const [loadedEditId, setLoadedEditId] = useState<string | null>(null);
  const editingHere = editing && editing.conversationId === conversationId ? editing : null;
  if ((editingHere?.id ?? null) !== loadedEditId) {
    setLoadedEditId(editingHere?.id ?? null);
    if (editingHere) setText(editingHere.text);
  }
  useEffect(() => {
    if (loadedEditId) area.current?.focus();
  }, [loadedEditId]);
  useEffect(() => {
    if (replyingTo) area.current?.focus();
  }, [replyingTo]);
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) area.current?.focus();
  }, [conversationId]);

  const cancelEdit = () => {
    setEditing(null);
    setText(drafts.get(conversationId) ?? "");
  };

  const canSend = editing ? text.trim().length > 0 : text.trim().length > 0 || staged.length > 0;

  const submit = () => {
    if (!canSend) return;
    if (editing) {
      const value = text.trim();
      if (value !== editing.text) {
        useMessagesStore.getState().edit(conversationId, editing.id, value);
        toast.success("Message edited");
      }
      setEditing(null);
      setText(drafts.get(conversationId) ?? "");
      return;
    }
    sendMessage({ conversationId, text, attachments: staged, replyToId: replyingTo?.id });
    drafts.delete(conversationId);
    setText("");
    setStaged([]);
    setReplyingTo(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      if (editing) cancelEdit();
      else if (replyingTo) setReplyingTo(null);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      if (enterToSend && !isTouch) {
        e.preventDefault();
        submit();
      }
    }
  };

  const onPaste = (e: ClipboardEvent) => {
    const files = Array.from(e.clipboardData.files);
    if (files.length) {
      e.preventDefault();
      void addFiles(files);
    }
  };

  const insertEmoji = (emoji: string) => {
    const el = area.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    update(next);
    window.requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const replyName = replyingTo
    ? replyingTo.senderId === ME_ID
      ? "yourself"
      : (contacts.find((c) => c.id === replyingTo.senderId)?.name ?? "message")
    : "";

  return (
    <div className="safe-bottom shrink-0 border-t border-line bg-sidebar/70 backdrop-blur-xl">
      {(replyingTo || editing) && (
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
          <span className="text-primary">{editing ? <Pencil size={16} /> : <Reply size={16} />}</span>
          <div className="min-w-0 flex-1 border-l-2 border-primary pl-3">
            <p className="text-xs font-semibold text-primary">
              {editing ? "Editing message" : `Replying to ${replyName}`}
            </p>
            <p className="truncate text-[13px] text-muted">{previewText(editing ?? replyingTo ?? undefined)}</p>
          </div>
          <IconButton label="Cancel" size="sm" onClick={() => (editing ? cancelEdit() : setReplyingTo(null))}>
            <X size={16} />
          </IconButton>
        </div>
      )}

      {staged.length > 0 && (
        <div className="scroll-thin flex gap-2 overflow-x-auto px-4 pt-3">
          {staged.map((a) => (
            <div key={a.id} className="relative shrink-0">
              {a.kind === "image" ? (
                <img src={a.dataUrl} alt={a.name} className="h-16 w-16 rounded-xl object-cover" />
              ) : (
                <div className="flex h-16 max-w-[190px] items-center gap-2 rounded-xl bg-ink/5 px-3">
                  <FileText size={18} className="shrink-0 text-primary" />
                  <span className="min-w-0 text-xs">
                    <span className="block truncate font-medium text-ink">{a.name}</span>
                    <span className="text-muted">{formatBytes(a.size)}</span>
                  </span>
                </div>
              )}
              <button
                aria-label={`Remove ${a.name}`}
                onClick={() => setStaged((s) => s.filter((x) => x.id !== a.id))}
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white shadow"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-1.5 px-2 pt-3 pb-2 md:px-4">
        {/* (hint row keeps the composer aligned with the chat padding) */}
        <IconButton
          label="Attach"
          onClick={(e) => setAttachAnchor(rectOf(e.currentTarget))}
          active={Boolean(attachAnchor)}
          disabled={Boolean(editing)}
        >
          <Paperclip size={20} />
        </IconButton>
        <div className="flex min-h-[44px] min-w-0 flex-1 items-end rounded-2xl border border-line bg-ink/[0.05] pr-1 transition focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
          <textarea
            ref={area}
            value={text}
            rows={1}
            onChange={(e) => update(e.target.value)}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            placeholder={editing ? "Edit your message…" : "Write a message…"}
            aria-label="Message"
            className="max-h-40 min-w-0 flex-1 resize-none bg-transparent px-4 py-[11px] text-[16px] leading-snug text-ink placeholder:text-muted/70 md:text-[15px]"
          />
          <IconButton
            label="Emoji"
            aria-expanded={Boolean(emojiAnchor)}
            className="mb-0.5"
            onClick={(e) => setEmojiAnchor(emojiAnchor ? null : rectOf(e.currentTarget))}
            active={Boolean(emojiAnchor)}
          >
            <Smile size={20} />
          </IconButton>
        </div>
        <button
          onClick={submit}
          disabled={!canSend}
          aria-label={editing ? "Save edit" : "Send message"}
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition",
            canSend
              ? "brand-gradient shadow-lg shadow-primary/30 hover:scale-105 active:scale-95"
              : "bg-ink/15 text-muted",
          )}
        >
          <Send size={18} className="translate-x-px" />
        </button>
      </div>

      <FloatingMenu anchor={emojiAnchor} onClose={() => setEmojiAnchor(null)} align="end" className="">
        <EmojiPicker onPick={insertEmoji} />
      </FloatingMenu>
      <FloatingMenu anchor={attachAnchor} onClose={() => setAttachAnchor(null)} align="start" className="w-52 py-1.5">
        <MenuItem
          icon={<ImagePlus size={16} />}
          label="Photos"
          onClick={() => {
            setAttachAnchor(null);
            imageInput.current?.click();
          }}
        />
        <MenuItem
          icon={<FileText size={16} />}
          label="Document or file"
          onClick={() => {
            setAttachAnchor(null);
            fileInput.current?.click();
          }}
        />
      </FloatingMenu>

      <input
        ref={imageInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void addFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          void addFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
    </div>
  );
}
