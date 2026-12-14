import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  icon?: ReactNode;
  block?: boolean;
}

const variants: Record<Variant, string> = {
  primary: "brand-gradient text-white shadow-lg shadow-primary/25 hover:brightness-110 active:brightness-95",
  secondary: "bg-ink/5 text-ink hover:bg-ink/10 border border-line",
  ghost: "text-muted hover:text-ink hover:bg-ink/5",
  danger: "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20",
};

export function Button({
  variant = "primary",
  loading,
  icon,
  block,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:outline-none",
        variants[variant],
        block && "w-full",
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  size?: "sm" | "md";
}

export function IconButton({
  label,
  active,
  size = "md",
  className,
  children,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-ink/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:outline-none disabled:opacity-40",
        size === "md" ? "h-10 w-10" : "h-8 w-8",
        active && "bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
