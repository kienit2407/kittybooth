"use client";

import { useId, type ReactNode } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { EditorAccessoryTabIcon } from "@/components/icons/EditorAccessoryTabIcon";
import { EditorDateTabIcon } from "@/components/icons/EditorDateTabIcon";
import { EditorEffectTabIcon } from "@/components/icons/EditorEffectTabIcon";
import { EditorFilterTabIcon } from "@/components/icons/EditorFilterTabIcon";
import { EditorFrameTabIcon } from "@/components/icons/EditorFrameTabIcon";
import { EditorSlotsTabIcon } from "@/components/icons/EditorSlotsTabIcon";
import { EditorStickerTabIcon } from "@/components/icons/EditorStickerTabIcon";
import { EditorTextTabIcon } from "@/components/icons/EditorTextTabIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { cn } from "@/lib/utils";
import type { EditorToolTab } from "../../core/editor-types";

interface EditorToolDockProps {
  canPrint: boolean;
  onOpenExport: () => void;
  activeTab: EditorToolTab | null;
  onSelectTab: (tab: EditorToolTab) => void;
  hasFilter: boolean;
  hasFaceEffect: boolean;
  faceAccessoryCount: number;
  textCount: number;
  stickerCount: number;
  dateStampEnabled: boolean;
}

interface DockItem {
  readonly id: EditorToolTab;
  readonly label: string;
  readonly colorVar: string;
  readonly icon: ReactNode;
  readonly badge?: string | number | boolean;
}

export function EditorToolDock({
  activeTab,
  canPrint,
  onOpenExport,
  onSelectTab,
  hasFilter,
  hasFaceEffect,
  faceAccessoryCount,
  textCount,
  stickerCount,
  dateStampEnabled,
}: EditorToolDockProps) {
  const dockGroupId = useId();
  const reduced = useReducedMotion();

  const items: readonly DockItem[] = [
    {
      id: "frame",
      label: "Khung",
      colorVar: "var(--kb-strawberry)",
      icon: <EditorFrameTabIcon className="size-5" />,
    },
    {
      id: "slots",
      label: "Ô ảnh",
      colorVar: "var(--kb-peach-deep)",
      icon: <EditorSlotsTabIcon className="size-5" />,
    },
    {
      id: "filter",
      label: "Bộ lọc",
      colorVar: "var(--kb-mint)",
      icon: <EditorFilterTabIcon className="size-5" />,
      badge: hasFilter,
    },
    {
      id: "effect",
      label: "Hiệu ứng",
      colorVar: "var(--kb-strawberry)",
      icon: <EditorEffectTabIcon className="size-5" />,
      badge: hasFaceEffect,
    },
    {
      id: "accessory",
      label: "Phụ kiện",
      colorVar: "var(--kb-lavender-deep)",
      icon: <EditorAccessoryTabIcon className="size-5" />,
      badge: faceAccessoryCount > 0 ? faceAccessoryCount : false,
    },
    {
      id: "text",
      label: "Chữ",
      colorVar: "var(--kb-sky)",
      icon: <EditorTextTabIcon className="size-5" />,
      badge: textCount > 0 ? textCount : false,
    },
    {
      id: "sticker",
      label: "Nhãn",
      colorVar: "var(--kb-lavender)",
      icon: <EditorStickerTabIcon className="size-5" />,
      badge: stickerCount > 0 ? stickerCount : false,
    },
    {
      id: "date",
      label: "Ngày",
      colorVar: "var(--kb-butter-deep)",
      icon: <EditorDateTabIcon className="size-5" />,
      badge: dateStampEnabled,
    },
  ];

  return (
    <nav
      aria-label="Thanh công cụ chỉnh sửa"
      className="z-[var(--z-sticky)] shrink-0 border-t border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-2 pt-1.5"
      style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
    >
      <LayoutGroup id={dockGroupId}>
        <div
          className="mx-auto flex max-w-lg snap-x snap-mandatory items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-pressed={isActive}
                style={{
                  ["--ni-main" as string]: isActive ? "var(--kb-ink-deep)" : item.colorVar,
                  ["--ni-cut" as string]: isActive
                    ? "var(--kb-butter)"
                    : "var(--kb-surface-studio-panel)",
                }}
                className={cn(
                  "group relative flex min-h-12 min-w-[60px] shrink-0 snap-start cursor-pointer flex-col items-center justify-center gap-0.5 overflow-visible rounded-[var(--kb-radius-control)] px-1.5 py-1 transition-colors active:translate-y-[2px]",
                  isActive
                    ? "text-[var(--kb-ink-deep)]"
                    : "bg-transparent text-[var(--kb-ink)] hover:bg-[var(--kb-paper)] hover:text-[var(--kb-ink-deep)]",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${dockGroupId}-pill`}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", bounce: 0.2, duration: 0.34 }
                    }
                    className="absolute inset-0 rounded-[var(--kb-radius-control)] bg-[var(--kb-butter)] shadow-[0_3px_0_var(--kb-butter-deep)]"
                  />
                )}
                <span className="relative z-[1] flex flex-col items-center gap-0.5">
                  {item.icon}
                  <span className="overflow-visible whitespace-nowrap text-center text-[10.5px] leading-tight font-extrabold">
                    {item.label}
                  </span>
                </span>

                {typeof item.badge === "number" ? (
                  <span className="kb-tabular absolute top-0.5 right-0.5 z-[2] flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--kb-strawberry)] px-1 text-[9px] font-black text-[var(--kb-strawberry-fg)]">
                    {item.badge}
                  </span>
                ) : item.badge === true ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1.5 z-[2] h-2 w-2 rounded-full bg-[var(--kb-strawberry)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </LayoutGroup>
      <KittyButton
        size="sm"
        disabled={!canPrint}
        className="mx-auto mt-1.5 flex min-h-11 w-[92%] max-w-sm rounded-[var(--kb-radius-pill)]"
        leftIcon={<ExportPrintIcon />}
        onClick={onOpenExport}
      >
        In ảnh
      </KittyButton>
    </nav>
  );
}
