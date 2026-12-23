"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { cn } from "@/lib/utils";

interface KittyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  nested?: boolean;
}

export function KittyDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  nested = false,
}: KittyDialogProps) {
  const overlayZ = nested ? "z-[var(--z-popover)]" : "z-[var(--z-overlay)]";
  const contentZ = nested ? "z-[var(--z-popover)]" : "z-[var(--z-modal)]";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={cn(
                  "fixed inset-0 h-dvh w-screen animate-[kb-modal-overlay-in_180ms_ease-out] bg-[var(--kb-scrim)] backdrop-blur-[2px]",
                  overlayZ,
                )}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{
                  duration: 0.22,
                  ease: [0.32, 0.72, 0, 1],
                }}
                className={cn(
                  "kb-scroll-contain fixed top-1/2 left-1/2 max-h-[85dvh] w-[min(448px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 animate-[kb-modal-card-in_220ms_var(--kb-ease-snappy)] overflow-y-auto rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-5 shadow-[var(--kb-shadow-bento)]",
                  contentZ,
                  className,
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Dialog.Title className="text-lg font-extrabold text-[var(--kb-ink-deep)]">
                      {title}
                    </Dialog.Title>
                    {description && (
                      <Dialog.Description className="mt-1 text-sm font-semibold text-[var(--kb-ink-soft)]">
                        {description}
                      </Dialog.Description>
                    )}
                  </div>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Đóng hộp thoại"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-all hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] active:translate-y-[1px]"
                    >
                      <CloseModalIcon />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-4 text-sm font-semibold text-[var(--kb-ink)]">
                  {children}
                </div>

                {footer && (
                  <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[var(--kb-ink-line)] pt-4">
                    {footer}
                  </div>
                )}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
