"use client";

import { cn } from "@/lib/utils";

interface DesktopPreviewTabsProps {
  storyOpen: boolean;
  disabled?: boolean;
  onChange: (storyOpen: boolean) => void;
}

const TABS = [
  { story: false, label: "Dải ảnh gốc" },
  { story: true, label: "Story 9:16" },
] as const;

export function DesktopPreviewTabs({ storyOpen, disabled, onChange }: DesktopPreviewTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Chọn bản xem trước"
      className="mx-auto flex w-fit rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1"
    >
      {TABS.map((tab) => {
        const active = storyOpen === tab.story;
        return (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(tab.story)}
            className={cn(
              "min-h-10 cursor-pointer rounded-[var(--kb-radius-pill)] px-4 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-55",
              active
                ? "bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
