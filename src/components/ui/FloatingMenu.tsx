import { motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";
import type { AnchorRect } from "./anchor";

export type { AnchorRect } from "./anchor";

interface FloatingMenuProps {
  anchor: AnchorRect | null;
  onClose: () => void;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}

/** Portal-based popover/context menu positioned next to an anchor, clamped to the viewport. */
export function FloatingMenu({ anchor, onClose, children, align = "end", className }: FloatingMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!anchor || !ref.current) {
      setPos(null);
      return;
    }
    const m = ref.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = align === "end" ? anchor.right - m.width : anchor.left;
    left = Math.min(Math.max(8, left), vw - m.width - 8);
    let top = anchor.bottom + 6;
    if (top + m.height > vh - 8) top = Math.max(8, anchor.top - m.height - 6);
    setPos({ top, left });
  }, [anchor, align]);

  useEffect(() => {
    if (!anchor) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onScroll = (e: Event) => {
      if (ref.current && e.target instanceof Node && ref.current.contains(e.target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [anchor, onClose]);

  if (!anchor) return null;

  return createPortal(
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.96, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      style={{ position: "fixed", top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden" }}
      className={cn(
        "z-[80] overflow-hidden rounded-2xl border border-line bg-elevated shadow-2xl shadow-black/40",
        className,
      )}
    >
      {children}
    </motion.div>,
    document.body,
  );
}

interface MenuItemProps {
  icon?: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  trailing?: ReactNode;
}

export function MenuItem({ icon, label, onClick, danger, trailing }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm transition hover:bg-ink/5",
        danger ? "text-rose-400" : "text-ink",
      )}
    >
      {icon && <span className={cn("shrink-0", danger ? "text-rose-400" : "text-muted")}>{icon}</span>}
      <span className="flex-1">{label}</span>
      {trailing}
    </button>
  );
}

export function MenuDivider() {
  return <div className="my-1 h-px bg-line" />;
}
