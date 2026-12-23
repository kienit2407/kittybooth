"use client";

import type { ReactNode } from "react";
import { Drawer } from "vaul";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { cn } from "@/lib/utils";

interface KittySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
  transparentOverlay?: boolean;
  overlayClassName?: string;
}

export function KittySheet({
  open,
  onOpenChange,
  title,
  description,
  headerRight,
  children,
  className,
  transparentOverlay = false,
  overlayClassName,
}: KittySheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay
          className={cn(
            "fixed inset-0 z-[var(--z-overlay)]",
            transparentOverlay
              ? "bg-transparent"
              : "animate-[kb-modal-overlay-in_180ms_ease-out] bg-[var(--kb-scrim)] backdrop-blur-[2px]",
            overlayClassName,
          )}
        />
        <Drawer.Content
          className={cn(
            "kb-scroll-contain fixed inset-x-0 bottom-0 z-[var(--z-modal)] mx-auto flex max-h-[84dvh] w-full max-w-[520px] animate-[kb-slide-over-in-y_280ms_var(--kb-ease-smooth)] flex-col rounded-t-[var(--kb-radius-bento)] border-t-2 border-x-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-sheet)] outline-none",
            className,
          )}
        >
          <div className="flex shrink-0 flex-col items-center pt-2.5 pb-1">
            <span
              aria-hidden="true"
              className="h-1.5 w-11 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-line-strong)]"
            />
          </div>

          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--kb-ink-line)] px-4 pt-1 pb-3">
            <div className="min-w-0">
              <Drawer.Title className="text-base font-black text-[var(--kb-ink-deep)]">
                {title}
              </Drawer.Title>
              {description && (
                <Drawer.Description className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
                  {description}
                </Drawer.Description>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {headerRight}
              <Drawer.Close asChild>
                <button
                  type="button"
                  aria-label="Đóng bảng chọn"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-all hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] active:translate-y-[1px]"
                >
                  <CloseModalIcon className="h-4 w-4" />
                </button>
              </Drawer.Close>
            </div>
          </div>

          <div
            className="kb-scroll-contain min-h-0 flex-1 overflow-y-auto px-4 pt-3.5"
            style={{
              paddingBottom: "max(18px, env(safe-area-inset-bottom))",
            }}
          >
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
