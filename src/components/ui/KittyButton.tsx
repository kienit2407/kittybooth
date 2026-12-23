import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "butter" | "neutral" | "ghost" | "danger" | "dangerOutline";
type ButtonSize = "sm" | "md" | "lg";

interface KittyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)]",
  butter:
    "bg-[var(--kb-butter)] text-[var(--kb-butter-fg)] shadow-[var(--kb-shadow-btn-butter)] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-butter-pressed)]",
  neutral:
    "bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] border border-[var(--kb-ink-line)] shadow-[var(--kb-shadow-btn-neutral)] hover:bg-[var(--kb-paper-grid)]/55 active:translate-y-[2px] active:shadow-[var(--kb-shadow-btn-neutral-pressed)]",
  ghost:
    "bg-transparent text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]/70 active:scale-[0.98]",
  danger:
    "bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_4px_0_var(--kb-danger-edge)] hover:brightness-[1.04] active:translate-y-[3px] active:shadow-[0_1px_0_var(--kb-danger-edge)]",
  dangerOutline:
    "bg-[var(--kb-danger-soft)] text-[var(--kb-danger-edge)] border-2 border-[var(--kb-danger-line)] shadow-[var(--kb-shadow-btn-danger-outline)] hover:border-[var(--kb-danger)]/65 hover:-translate-y-px active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-danger-outline-pressed)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-10 px-3.5 text-sm rounded-[var(--kb-radius-control)] gap-1.5",
  md: "min-h-11 px-5 text-[15px] rounded-[var(--kb-radius-control)] gap-2",
  lg: "min-h-13 px-6 text-base rounded-[var(--kb-radius-tile)] gap-2.5",
};

export function KittyButton({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  leftIcon,
  rightIcon,
  className,
  children,
  type = "button",
  ...props
}: KittyButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "group inline-flex cursor-pointer items-center justify-center font-extrabold tracking-tight transition-[transform,box-shadow,background-color,filter] duration-[var(--kb-dur-fast)] ease-[var(--kb-ease-standard)]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}
