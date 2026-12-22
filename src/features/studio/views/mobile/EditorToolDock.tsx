"use client";

import type { ReactNode } from "react";
import { EditorDateTabIcon } from "@/components/icons/EditorDateTabIcon";
import { EditorFilterTabIcon } from "@/components/icons/EditorFilterTabIcon";
import { EditorFrameTabIcon } from "@/components/icons/EditorFrameTabIcon";
import { EditorSlotsTabIcon } from "@/components/icons/EditorSlotsTabIcon";
import { EditorStickerTabIcon } from "@/components/icons/EditorStickerTabIcon";
import { EditorTextTabIcon } from "@/components/icons/EditorTextTabIcon";
import { cn } from "@/lib/utils";
import type { EditorToolTab } from "../../core/editor-types";

interface EditorToolDockProps {
  activeTab: EditorToolTab | null;
  onSelectTab: (tab: EditorToolTab) => void;
  hasFilter: boolean;
  textCount: number;
  stickerCount: number;
  dateStampEnabled: boolean;
}

interface DockItem {
  readonly id: EditorToolTab;
  readonly label: string;
  readonly icon: ReactNode;
  readonly badge?: string | number | boolean;
}

export function EditorToolDock({
  activeTab,
  onSelectTab,
  hasFilter,
  textCount,
  stickerCount,
  dateStampEnabled,
}: EditorToolDockProps) {
  const items: readonly DockItem[] = [
    {
      id: "frame",
      label: "Khung ảnh",
      icon: <EditorFrameTabIcon className="h-5 w-5" />,
    },
    {
      id: "slots",
      label: "Ô ảnh",
      icon: <EditorSlotsTabIcon className="h-5 w-5" />,
    },
    {
      id: "filter",
      label: "Bộ lọc",
      icon: <EditorFilterTabIcon className="h-5 w-5" />,
      badge: hasFilter,
    },
    {
      id: "text",
      label: "Chữ Aa",
      icon: <EditorTextTabIcon className="h-5 w-5" />,
      badge: textCount > 0 ? textCount : false,
    },
    {
      id: "sticker",
      label: "Sticker",
      icon: <EditorStickerTabIcon className="h-5 w-5" />,
      badge: stickerCount > 0 ? stickerCount : false,
    },
    {
      id: "date",
      label: "Ngày chụp",
      icon: <EditorDateTabIcon className="h-5 w-5" />,
      badge: dateStampEnabled,
    },
  ];

  return (
    <nav
      aria-label="Thanh công cụ chỉnh sửa"
      className="z-[var(--z-sticky)] shrink-0 border-t border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-2 pt-2"
      style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}
    >
      <div className="grid grid-cols-6 gap-1">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onSelectTab(item.id);
              }}
              aria-pressed={isActive}
              className={cn(
                "relative flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-control)] px-1 py-1.5 transition-all active:scale-95",
                isActive
                  ? "bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_3px_0_var(--kb-butter-deep)]"
                  : "bg-transparent text-[var(--kb-ink-soft)] hover:bg-[var(--kb-paper)] hover:text-[var(--kb-ink-deep)]",
              )}
            >
              {item.icon}
              <span className="truncate text-[10px] font-black leading-none">
                {item.label}
              </span>

              {typeof item.badge === "number" ? (
                <span className="kb-tabular absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--kb-strawberry)] px-1 text-[9px] font-black text-[var(--kb-strawberry-fg)]">
                  {item.badge}
                </span>
              ) : item.badge === true ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-[var(--kb-strawberry)]"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
