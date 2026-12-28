"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { KITTY_PRESS_TRANSITION, KITTY_PRESS_POINTERS } from "./kitty-press";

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
    "relative overflow-hidden border-[1.5px] border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] before:pointer-events-none before:absolute before:inset-x-3 before:top-0.5 before:h-[36%] before:rounded-full before:bg-white/20 motion-safe:hover:-translate-y-0.5 hover:brightness-[1.03] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[var(--kb-shadow-btn-primary-pressed)]",
  butter:
    "relative overflow-hidden border-[1.5px] border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-butter-fg)] shadow-[var(--kb-shadow-btn-butter)] before:pointer-events-none before:absolute before:inset-x-3 before:top-0.5 before:h-[36%] before:rounded-full before:bg-white/25 motion-safe:hover:-translate-y-0.5 hover:brightness-[1.03] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[var(--kb-shadow-btn-butter-pressed)]",
  neutral:
    "bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] border-[1.5px] border-[var(--kb-ink-line)] shadow-[var(--kb-shadow-btn-neutral)] motion-safe:hover:-translate-y-0.5 hover:bg-[var(--kb-paper-grid)]/65 motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[var(--kb-shadow-btn-neutral-pressed)]",
  ghost:
    "bg-transparent text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]/70 motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:scale-[0.98]",
  danger:
    "relative overflow-hidden border-[1.5px] border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_4px_0_var(--kb-danger-edge)] before:pointer-events-none before:absolute before:inset-x-3 before:top-0.5 before:h-[36%] before:rounded-full before:bg-white/18 motion-safe:hover:-translate-y-0.5 hover:brightness-[1.04] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[0_1px_0_var(--kb-danger-edge)]",
  dangerOutline:
    "bg-[var(--kb-danger-soft)] text-[var(--kb-danger-edge)] border-2 border-[var(--kb-danger-line)] shadow-[var(--kb-shadow-btn-danger-outline)] hover:border-[var(--kb-danger)]/65 motion-safe:hover:-translate-y-0.5 motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[var(--kb-shadow-btn-danger-outline-pressed)]",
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
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  onLostPointerCapture,
  onBlur,
  ...props
}: KittyButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "kb-hover-icon-btn group inline-flex cursor-pointer items-center justify-center font-extrabold tracking-tight",
        KITTY_PRESS_TRANSITION,
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        KITTY_PRESS_POINTERS.onPointerDown(event);
      }}
      onPointerUp={(event) => { KITTY_PRESS_POINTERS.onPointerUp(event); onPointerUp?.(event); }}
      onPointerCancel={(event) => { KITTY_PRESS_POINTERS.onPointerCancel(event); onPointerCancel?.(event); }}
      onPointerLeave={(event) => { KITTY_PRESS_POINTERS.onPointerLeave(event); onPointerLeave?.(event); }}
      onLostPointerCapture={(event) => { KITTY_PRESS_POINTERS.onLostPointerCapture(event); onLostPointerCapture?.(event); }}
      onBlur={(event) => { KITTY_PRESS_POINTERS.onBlur(event); onBlur?.(event); }}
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
