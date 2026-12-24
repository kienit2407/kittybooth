"use client";

import * as Switch from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

interface KittySwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function KittySwitch({
  checked,
  onCheckedChange,
  id,
  ariaLabel,
  disabled = false,
  className,
}: KittySwitchProps) {
  return (
    <Switch.Root
      id={id}
      aria-label={ariaLabel}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center justify-start rounded-[var(--kb-radius-pill)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper-grid)] p-0.5 transition-colors duration-[var(--kb-dur-fast)] data-[state=checked]:border-[var(--kb-mint-deep)] data-[state=checked]:bg-[var(--kb-mint)] disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
    >
      <Switch.Thumb className="absolute left-0.5 top-0.5 block h-5 w-5 shrink-0 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] shadow-[0_2px_4px_rgba(35,25,22,0.2)] transition-transform duration-[var(--kb-dur-fast)] ease-[var(--kb-ease-spring)] data-[state=checked]:translate-x-5" />
    </Switch.Root>
  );
}
