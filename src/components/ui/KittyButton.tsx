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
    "relative overflow-hidden border-[1.5px] border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] before:pointer-events-none before:absolute before:inset-x-3 before:top-0.5 before:h-[36%] before:rounded-full before:bg-white/20 hover:-translate-y-0.5 hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)]",
  butter:
    "relative overflow-hidden border-[1.5px] border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-butter-fg)] shadow-[var(--kb-shadow-btn-butter)] before:pointer-events-none before:absolute before:inset-x-3 before:top-0.5 before:h-[36%] before:rounded-full before:bg-white/25 hover:-translate-y-0.5 hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-butter-pressed)]",
  neutral:
    "bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] border-[1.5px] border-[var(--kb-ink-line)] shadow-[var(--kb-shadow-btn-neutral)] hover:-translate-y-0.5 hover:bg-[var(--kb-paper-grid)]/65 active:translate-y-[2px] active:shadow-[var(--kb-shadow-btn-neutral-pressed)]",
  ghost:
    "bg-transparent text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]/70 active:scale-[0.98]",
  danger:
    "relative overflow-hidden border-[1.5px] border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_4px_0_var(--kb-danger-edge)] before:pointer-events-none before:absolute before:inset-x-3 before:top-0.5 before:h-[36%] before:rounded-full before:bg-white/18 hover:-translate-y-0.5 hover:brightness-[1.04] active:translate-y-[3px] active:shadow-[0_1px_0_var(--kb-danger-edge)]",
  dangerOutline:
    "bg-[var(--kb-danger-soft)] text-[var(--kb-danger-edge)] border-2 border-[var(--kb-danger-line)] shadow-[var(--kb-shadow-btn-danger-outline)] hover:border-[var(--kb-danger)]/65 hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-danger-outline-pressed)]",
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
        "kb-hover-icon-btn group inline-flex cursor-pointer items-center justify-center font-extrabold tracking-tight transition-[transform,box-shadow,background-color,filter] duration-[var(--kb-dur-fast)] ease-[var(--kb-ease-spring)]",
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
