import { useRef, type TouchEvent } from "react";

/** Fires `onLongPress` with the touch point after 450ms of holding. Touch-only. */
export function useLongPress(onLongPress: (x: number, y: number) => void, ms = 450) {
  const timer = useRef<number | null>(null);
  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      const { clientX, clientY } = t;
      clear();
      timer.current = window.setTimeout(() => onLongPress(clientX, clientY), ms);
    },
    onTouchEnd: clear,
    onTouchMove: clear,
    onTouchCancel: clear,
  };
}
