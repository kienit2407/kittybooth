"use client";

import * as Select from "@radix-ui/react-select";
import { SelectCheckIcon } from "@/components/icons/SelectCheckIcon";
import { SelectChevronIcon } from "@/components/icons/SelectChevronIcon";
import { cn } from "@/lib/utils";

export interface KittySelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface KittySelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: KittySelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

export function KittySelect({
  value,
  onValueChange,
  options,
  placeholder = "Chọn mục...",
  ariaLabel,
  id,
  disabled = false,
  className,
}: KittySelectProps) {
  return (
    <Select.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <Select.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-ink-line)] transition-[border-color,background-color] hover:border-[var(--kb-ink-line-strong)] focus-visible:border-[var(--kb-strawberry)] disabled:cursor-not-allowed disabled:opacity-55",
          className,
        )}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon className="text-[var(--kb-ink-soft)]">
          <SelectChevronIcon className="h-4 w-4" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="kb-scroll-contain z-[var(--z-popover)] max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1.5 shadow-[0_6px_0_var(--kb-ink-line-strong),0_20px_32px_-18px_rgba(35,25,22,0.3)]"
        >
          <Select.Viewport className="flex flex-col gap-0.5">
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className="relative flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-[var(--kb-radius-sm)] px-3 py-2 text-sm font-bold text-[var(--kb-ink)] outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-[var(--kb-butter-soft)] data-[highlighted]:text-[var(--kb-ink-deep)] data-[state=checked]:bg-[var(--kb-strawberry-soft)] data-[state=checked]:font-extrabold data-[state=checked]:text-[var(--kb-strawberry-deep)]"
              >
                <Select.ItemText>{opt.label}</Select.ItemText>
                <Select.ItemIndicator className="text-[var(--kb-strawberry-deep)]">
                  <SelectCheckIcon className="h-4 w-4" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
