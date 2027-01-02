"use client";

import "@/components/ui/overlay-motion.css";

import * as Popover from "@radix-ui/react-popover";
import { useState } from "react";
import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { MoreSlotActionsIcon } from "@/components/icons/MoreSlotActionsIcon";
import { RetakeShotIcon } from "@/components/icons/RetakeShotIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";

interface MobileShotSlotMenuProps {
  slotIndex: number;
  disabled?: boolean;
  onRetake: () => void;
  onReplaceUpload: () => void;
  onDelete: () => void;
}

/**
 * Compact 3-dot action trigger opening a KittyBooth animated popover menu
 * so each shot card stays spacious and unobstructed on mobile.
 */
export function MobileShotSlotMenu({
  slotIndex,
  disabled = false,
  onRetake,
  onReplaceUpload,
  onDelete,
}: MobileShotSlotMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Tùy chọn ảnh ô ${slotIndex + 1}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/94 text-[var(--kb-ink-deep)] shadow-[0_3px_10px_-3px_rgba(47,38,35,0.35)] backdrop-blur-xs transition-transform hover:bg-[var(--kb-butter-soft)] active:scale-92 disabled:opacity-45"
        >
          <MoreSlotActionsIcon className="size-4" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={12}
          onPointerDown={(e) => e.stopPropagation()}
          className="z-[var(--z-popover)] w-[168px] origin-top-right kb-popover-motion rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1.5 shadow-[0_18px_36px_-18px_rgba(47,38,35,0.36),0_3px_0_var(--kb-ink-line)] outline-none"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onRetake();
              }}
              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-2.5 text-left text-xs font-extrabold text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-butter-soft)] active:scale-[0.98]"
            >
              <RetakeShotIcon className="size-4 shrink-0 text-[var(--kb-ink-deep)]" />
              <span>Chụp lại ô này</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onReplaceUpload();
              }}
              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-2.5 text-left text-xs font-extrabold text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-paper-grid)] active:scale-[0.98]"
            >
              <UploadSlotPhotoIcon className="size-4 shrink-0 text-[var(--kb-strawberry)]" />
              <span>Đổi ảnh từ máy</span>
            </button>

            <div className="my-0.5 h-px bg-[var(--kb-ink-line)]/70" />

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDelete();
              }}
              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-2.5 text-left text-xs font-extrabold text-[var(--kb-danger)] transition-colors hover:bg-[var(--kb-danger-soft)] active:scale-[0.98]"
            >
              <DeleteShotIcon className="size-4 shrink-0" />
              <span>Xóa ảnh này</span>
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
