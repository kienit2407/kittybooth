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
}

export function KittySheet({
  open,
  onOpenChange,
  title,
  description,
  headerRight,
  children,
  className,
}: KittySheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[var(--z-overlay)] bg-[var(--kb-scrim)] backdrop-blur-[2px]" />
        <Drawer.Content
          className={cn(
            "kb-scroll-contain fixed inset-x-0 bottom-0 z-[var(--z-modal)] mx-auto flex max-h-[84dvh] w-full max-w-[520px] flex-col rounded-t-[var(--kb-radius-bento)] border-t-2 border-x-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[0_-10px_32px_-12px_rgba(35,25,22,0.3)] outline-none",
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
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] transition-colors hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)]"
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
