import { useEffect, useState } from "react";
import { applyThemeClass, useUiStore } from "@/stores/uiStore";

const QUERY = "(prefers-color-scheme: dark)";

/**
 * Applies the selected theme to <html> (including live "system" tracking) and
 * returns the resolved light/dark value. Kept in sync with `applyThemeClass`
 * so the theme does not flash on first paint (see the inline script in index.html).
 */
export function useTheme(): "light" | "dark" {
  const theme = useUiStore((s) => s.theme);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches);

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setSystemDark(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolved: "light" | "dark" = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    applyThemeClass(resolved);
  }, [resolved]);

  return resolved;
}
