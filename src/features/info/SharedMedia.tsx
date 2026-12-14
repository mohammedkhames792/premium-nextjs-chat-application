import { Download, FileText, ImageIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { EMPTY_MESSAGES, useMessagesStore } from "@/stores/messagesStore";
import { useUiStore } from "@/stores/uiStore";
import { downloadAttachment } from "@/utils/files";
import { fileExtension, formatBytes, formatListTime } from "@/utils/format";

export function SharedMedia({ conversationId }: { conversationId: string }) {
  const messages = useMessagesStore((s) => s.byConversation[conversationId] ?? EMPTY_MESSAGES);
  const openLightbox = useUiStore((s) => s.openLightbox);
  const [all, setAll] = useState(false);
  const [allFiles, setAllFiles] = useState(false);

  const { images, files } = useMemo(() => {
    const att = messages
      .filter((m) => !m.deleted)
      .flatMap((m) => m.attachments.map((a) => ({ ...a, at: m.createdAt })));
    return {
      images: att.filter((a) => a.kind === "image").reverse(),
      files: att.filter((a) => a.kind === "file").reverse(),
    };
  }, [messages]);

  const shown = all ? images : images.slice(0, 6);
  const shownFiles = allFiles ? files : files.slice(0, 4);

  return (
    <>
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ImageIcon size={15} className="text-muted" /> Shared media{" "}
            <span className="text-muted">({images.length})</span>
          </h3>
          {images.length > 6 && (
            <button onClick={() => setAll((v) => !v)} className="text-xs font-medium text-accent hover:underline">
              {all ? "Show less" : "View all"}
            </button>
          )}
        </div>
        {images.length === 0 ? (
          <p className="rounded-xl bg-ink/5 px-3 py-4 text-center text-[13px] text-muted">
            Photos you share will appear here.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {shown.map((img) => (
              <button
                key={img.id}
                title={img.name}
                aria-label={`Open ${img.name}`}
                onClick={() =>
                  openLightbox(
                    images.map((i) => ({ src: i.dataUrl, name: i.name })),
                    images.findIndex((i) => i.id === img.id),
                  )
                }
                className="group/img relative aspect-square overflow-hidden rounded-xl bg-ink/10"
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover/img:scale-110"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <FileText size={15} className="text-muted" /> Shared files{" "}
            <span className="text-muted">({files.length})</span>
          </h3>
          {files.length > 4 && (
            <button
              type="button"
              onClick={() => setAllFiles((v) => !v)}
              className="text-xs font-medium text-accent hover:underline"
            >
              {allFiles ? "Show less" : `Show all (${files.length})`}
            </button>
          )}
        </div>
        {files.length === 0 ? (
          <p className="rounded-xl bg-ink/5 px-3 py-4 text-center text-[13px] text-muted">
            Documents you share will appear here.
          </p>
        ) : (
          <ul className="space-y-1">
            {shownFiles.map((f) => (
              <li key={f.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5">
                <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <FileText size={15} />
                  <span className="text-[8px] leading-none font-bold">{fileExtension(f.name)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{f.name}</span>
                  <span className="text-xs text-muted">
                    {formatBytes(f.size)} · {formatListTime(f.at)}
                  </span>
                </span>
                <button
                  aria-label={`Download ${f.name}`}
                  title="Download"
                  onClick={() => downloadAttachment(f)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-ink/10 hover:text-ink"
                >
                  <Download size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
