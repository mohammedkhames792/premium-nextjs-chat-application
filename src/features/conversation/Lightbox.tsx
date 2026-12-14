import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "@/components/ui/Button";
import { useUiStore } from "@/stores/uiStore";
import { downloadAttachment } from "@/utils/files";

export function Lightbox() {
  const state = useUiStore((s) => s.lightbox);
  const close = useUiStore((s) => s.closeLightbox);
  const openLightbox = useUiStore((s) => s.openLightbox);

  useEffect(() => {
    if (!state) return;
    const { items, index } = state;
    const go = (d: number) => openLightbox(items, (index + d + items.length) % items.length);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, close, openLightbox]);

  const item = state?.items[state.index];
  const multiple = (state?.items.length ?? 0) > 1;
  const go = (d: number) =>
    state && openLightbox(state.items, (state.index + d + state.items.length) % state.items.length);

  return createPortal(
    <AnimatePresence>
      {state && item && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col bg-black/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.name}</p>
              {multiple && (
                <p className="text-xs text-white/60">
                  {state.index + 1} / {state.items.length}
                </p>
              )}
            </div>
            <div className="flex gap-1">
              <IconButton
                label="Download image"
                className="text-white/80 hover:text-white"
                onClick={() => downloadAttachment({ name: item.name, src: item.src })}
              >
                <Download size={20} />
              </IconButton>
              <IconButton label="Close viewer" className="text-white/80 hover:text-white" onClick={close}>
                <X size={22} />
              </IconButton>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6" onClick={close}>
            <AnimatePresence mode="wait">
              <motion.img
                key={item.src}
                src={item.src}
                alt={item.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
              />
            </AnimatePresence>
            {multiple && (
              <>
                <button
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                  className="absolute left-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                  className="absolute right-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
