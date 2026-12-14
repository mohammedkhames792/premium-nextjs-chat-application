import {
  Ban,
  Check,
  CheckCheck,
  Clock,
  CornerUpRight,
  Download,
  FileText,
  MoreHorizontal,
  Pin,
  SmilePlus,
} from "lucide-react";
import { memo, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Highlight } from "@/components/ui/Highlight";
import { pointAnchor, rectOf, type AnchorRect } from "@/components/ui/anchor";
import { useLongPress } from "@/hooks/useLongPress";
import { previewText } from "@/lib/conversationMeta";
import { useMessagesStore } from "@/stores/messagesStore";
import { ME_ID } from "@/constants";
import type { Attachment, Contact, DeliveryStatus, Message } from "@/types";
import { cn } from "@/utils/cn";
import { downloadAttachment } from "@/utils/files";
import { fileExtension, formatBytes, formatFullDate, formatMessageTime } from "@/utils/format";
import { MessageMenu } from "./MessageMenu";

interface Props {
  message: Message;
  replyTarget?: Message;
  replyAuthor?: string;
  sender?: Contact;
  isGroup: boolean;
  firstInRun: boolean;
  lastInRun: boolean;
  query: string;
  flash: boolean;
  onOpenImage: (attachment: Attachment) => void;
  onJumpTo: (id: string) => void;
}

export function StatusTicks({ status }: { status: DeliveryStatus }) {
  if (status === "sending") return <Clock size={12} aria-label="Sending" />;
  if (status === "sent") return <Check size={14} aria-label="Sent" />;
  if (status === "delivered") return <CheckCheck size={14} aria-label="Delivered" />;
  return <CheckCheck size={14} className="text-accent" aria-label="Read" />;
}

function MessageBubbleBase({
  message,
  replyTarget,
  replyAuthor,
  sender,
  isGroup,
  firstInRun,
  lastInRun,
  query,
  flash,
  onOpenImage,
  onJumpTo,
}: Props) {
  const mine = message.senderId === ME_ID;
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [emojiFirst, setEmojiFirst] = useState(false);
  const longPress = useLongPress((x, y) => {
    setEmojiFirst(false);
    setAnchor(pointAnchor(x, y));
  });

  if (message.system) {
    return (
      <div id={`msg-${message.id}`} className="my-2 flex justify-center">
        <span className="rounded-full bg-ink/5 px-3.5 py-1 text-xs text-muted">{message.text}</span>
      </div>
    );
  }

  const images = message.attachments.filter((a) => a.kind === "image");
  const files = message.attachments.filter((a) => a.kind === "file");
  const reactionEntries = Object.entries(message.reactions);

  const openMenu = (e: MouseEvent) => {
    e.preventDefault();
    setEmojiFirst(false);
    setAnchor(pointAnchor(e.clientX, e.clientY));
  };

  const toggleReaction = (emoji: string) =>
    useMessagesStore.getState().toggleReaction(message.conversationId, message.id, emoji, ME_ID);

  const actions = !message.deleted && (
    <div
      className={cn(
        "flex shrink-0 items-center gap-0.5 self-center opacity-100 transition [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/row:opacity-100 focus-within:opacity-100",
        mine ? "flex-row-reverse" : "",
      )}
    >
      <button
        aria-label="Add reaction"
        onClick={(e) => {
          setEmojiFirst(true);
          setAnchor(rectOf(e.currentTarget));
        }}
        className="hidden h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ink/10 hover:text-ink md:flex"
      >
        <SmilePlus size={16} />
      </button>
      <button
        aria-label="Message options"
        onClick={(e) => {
          setEmojiFirst(false);
          setAnchor(rectOf(e.currentTarget));
        }}
        className="hidden h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ink/10 hover:text-ink md:flex"
      >
        <MoreHorizontal size={16} />
      </button>
    </div>
  );

  return (
    <div
      id={`msg-${message.id}`}
      onContextMenu={openMenu}
      className={cn(
        "group/row flex items-end gap-2 rounded-xl px-1",
        mine ? "flex-row-reverse" : "",
        firstInRun ? "mt-3" : "mt-0.5",
        reactionEntries.length > 0 && "mb-4",
        flash && "flash-msg",
      )}
    >
      {isGroup && !mine && (
        <div className="w-8 shrink-0 self-end">
          {lastInRun && sender && (
            <Avatar name={sender.name} src={sender.avatar} hue={sender.hue} size={32} ringClass="border-surface" />
          )}
        </div>
      )}

      <div className={cn("flex max-w-[82%] items-center gap-1 md:max-w-[68%]", mine ? "flex-row-reverse" : "")}>
        <div
          {...longPress}
          className={cn(
            "relative min-w-0 rounded-2xl px-3 py-2 text-[15px] leading-relaxed shadow-sm select-text",
            mine ? "brand-gradient text-white" : "border border-line bg-bubble text-ink",
            mine ? (lastInRun ? "rounded-br-md" : "") : lastInRun ? "rounded-bl-md" : "",
            message.deleted && "!bg-transparent !shadow-none border border-dashed border-line !text-muted",
            images.length > 0 && !message.text && !replyTarget && !message.forwarded && "p-1",
          )}
        >
          {isGroup && !mine && firstInRun && sender && (
            <p className="mb-0.5 text-[13px] font-semibold" style={{ color: `hsl(${sender.hue} 85% 68%)` }}>
              {sender.name}
            </p>
          )}

          {message.forwarded && !message.deleted && (
            <p className={cn("mb-1 flex items-center gap-1 text-xs italic", mine ? "text-white/75" : "text-muted")}>
              <CornerUpRight size={12} /> Forwarded
            </p>
          )}

          {replyTarget && !message.deleted && (
            <button
              onClick={() => onJumpTo(replyTarget.id)}
              className={cn(
                "mb-1.5 block w-full overflow-hidden rounded-lg border-l-[3px] px-2.5 py-1.5 text-left text-[13px]",
                mine ? "border-white/70 bg-black/20" : "border-primary bg-ink/5",
              )}
            >
              <span className={cn("block font-semibold", mine ? "text-white" : "text-primary")}>
                {replyAuthor ?? "Message"}
              </span>
              <span className={cn("line-clamp-2", mine ? "text-white/80" : "text-muted")}>
                {previewText(replyTarget)}
              </span>
            </button>
          )}

          {message.deleted ? (
            <span className="flex items-center gap-1.5 text-sm italic opacity-80">
              <Ban size={14} className="shrink-0" /> This message was deleted
            </span>
          ) : (
            <>
              {images.length > 0 && (
                <div
                  className={cn(
                    "mb-1 grid gap-1 overflow-hidden rounded-xl",
                    images.length > 1 ? "grid-cols-2" : "grid-cols-1",
                  )}
                >
                  {images.map((img) => (
                    <button
                      key={img.id}
                      onClick={() => onOpenImage(img)}
                      className="group/img relative block overflow-hidden bg-black/20"
                      aria-label={`Open ${img.name}`}
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        loading="lazy"
                        className={cn(
                          "w-full object-cover transition duration-300 group-hover/img:scale-[1.03]",
                          images.length > 1 ? "aspect-square" : "max-h-72 min-w-[200px] sm:min-w-[260px]",
                        )}
                      />
                    </button>
                  ))}
                </div>
              )}
              {files.map((f) => (
                <div
                  key={f.id}
                  className={cn("mb-1 flex items-center gap-3 rounded-xl p-2.5", mine ? "bg-black/20" : "bg-ink/5")}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg",
                      mine ? "bg-white/20" : "bg-primary/15 text-primary",
                    )}
                  >
                    <FileText size={16} />
                    <span className="text-[8px] leading-none font-bold">{fileExtension(f.name)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{f.name}</span>
                    <span className={cn("text-xs", mine ? "text-white/70" : "text-muted")}>{formatBytes(f.size)}</span>
                  </span>
                  <button
                    aria-label={`Download ${f.name}`}
                    onClick={() => downloadAttachment(f)}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full transition",
                      mine ? "bg-white/20 hover:bg-white/30" : "bg-ink/10 hover:bg-ink/20",
                    )}
                  >
                    <Download size={16} />
                  </button>
                </div>
              ))}
              {message.text && (
                <p className="break-words whitespace-pre-wrap">
                  <Highlight text={message.text} query={query} />
                </p>
              )}
            </>
          )}

          <div
            className={cn(
              "-mb-0.5 flex items-center justify-end gap-1 text-[11px]",
              mine ? "text-white/70" : "text-muted",
              images.length > 0 && !message.text && "px-2 pb-1",
            )}
          >
            {message.pinned && <Pin size={11} className="rotate-45" aria-label="Pinned" />}
            {message.editedAt && !message.deleted && (
              <>
                <span title={formatFullDate(message.editedAt)}>edited</span>
                <span aria-hidden>·</span>
              </>
            )}
            <time title={formatFullDate(message.createdAt)}>{formatMessageTime(message.createdAt)}</time>
            {mine && !message.deleted && <StatusTicks status={message.status} />}
          </div>

          {reactionEntries.length > 0 && (
            <div className={cn("absolute -bottom-3.5 flex gap-1", mine ? "right-2" : "left-2")}>
              {reactionEntries.map(([emoji, users]) => (
                <button
                  key={emoji}
                  onClick={() => toggleReaction(emoji)}
                  aria-label={`${emoji} ${users.length}`}
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs shadow-md transition hover:scale-105",
                    users.includes(ME_ID)
                      ? "border-primary/60 bg-primary/25 text-ink"
                      : "border-line bg-elevated text-ink",
                  )}
                >
                  <span>{emoji}</span>
                  {users.length > 1 && <span className="font-medium">{users.length}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        {actions}
      </div>
      <MessageMenu message={message} anchor={anchor} onClose={() => setAnchor(null)} startWithEmoji={emojiFirst} />
    </div>
  );
}

export const MessageBubble = memo(MessageBubbleBase);
