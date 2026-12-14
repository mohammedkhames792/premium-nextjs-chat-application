import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  right?: ReactNode;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, icon, right, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-muted">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex h-11 items-center gap-2 rounded-xl border bg-ink/[0.04] px-3 transition focus-within:border-primary/70 focus-within:ring-2 focus-within:ring-primary/25",
          error ? "border-rose-500/60" : "border-line",
        )}
      >
        {icon && <span className="text-muted">{icon}</span>}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70 [&:-webkit-autofill]:[-webkit-text-fill-color:var(--ink)] [&:-webkit-autofill]:[transition:background-color_9999s_ease-out_0s]",
            className,
          )}
          {...rest}
        />
        {right}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
});
