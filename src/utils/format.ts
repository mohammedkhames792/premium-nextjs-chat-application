import { format, formatDistanceToNowStrict, isThisWeek, isThisYear, isToday, isYesterday } from "date-fns";

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const formatMessageTime = (ts: number) => format(ts, "HH:mm");

export function formatListTime(ts: number): string {
  if (isToday(ts)) return format(ts, "HH:mm");
  if (isYesterday(ts)) return "Yesterday";
  if (isThisWeek(ts)) return format(ts, "EEE");
  if (isThisYear(ts)) return format(ts, "d MMM");
  return format(ts, "dd/MM/yy");
}

export function formatDayDivider(ts: number): string {
  if (isToday(ts)) return "Today";
  if (isYesterday(ts)) return "Yesterday";
  if (isThisYear(ts)) return format(ts, "EEEE, d MMMM");
  return format(ts, "d MMMM yyyy");
}

export function formatLastSeen(ts: number): string {
  if (isToday(ts)) return `last seen today at ${format(ts, "HH:mm")}`;
  if (isYesterday(ts)) return `last seen yesterday at ${format(ts, "HH:mm")}`;
  return `last seen ${formatDistanceToNowStrict(ts, { addSuffix: true })}`;
}

export const formatFullDate = (ts: number) => format(ts, "d MMM yyyy, HH:mm");

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function fileExtension(name: string): string {
  const i = name.lastIndexOf(".");
  return i === -1
    ? "FILE"
    : name
        .slice(i + 1)
        .toUpperCase()
        .slice(0, 4);
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function rand(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min));
}

export function simpleHash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = (h * 33) ^ input.charCodeAt(i);
  return `h${(h >>> 0).toString(36)}`;
}
