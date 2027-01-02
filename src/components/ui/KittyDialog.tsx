"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "./overlay-motion.css";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { KittyMascot, type MascotExpression } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";

type DialogHeaderTheme = "plain" | "sky" | "peach" | "butter";

interface KittyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  nested?: boolean;
  closeDisabled?: boolean;
  onCloseAutoFocus?: (event: Event) => void;
  headerTheme?: DialogHeaderTheme;
  mascotExpression?: MascotExpression;
}

const BANNER_GRADIENT: Record<Exclude<DialogHeaderTheme, "plain">, string> = {
  sky: "bg-gradient-to-b from-[var(--kb-sky-hero-top)] via-[var(--kb-sky-hero-mid)] to-[var(--kb-sky-hero-low)]",
  peach:
    "bg-gradient-to-br from-[var(--kb-peach-soft)] via-[var(--kb-butter-soft)] to-[var(--kb-strawberry-soft)]",
  butter:
    "bg-gradient-to-br from-[var(--kb-butter-soft)] via-[var(--kb-custard)] to-[var(--kb-peach-soft)]",
};

export function KittyDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  nested = false,
  closeDisabled = false,
  onCloseAutoFocus,
  headerTheme = "plain",
  mascotExpression = "peek",
}: KittyDialogProps) {
  const overlayZ = nested ? "z-[var(--z-popover)]" : "z-[var(--z-overlay)]";
  const contentZ = nested ? "z-[var(--z-popover)]" : "z-[var(--z-modal)]";
  const isIllustrated = headerTheme !== "plain";
  const reduce = useReducedMotion();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal key="kitty-dialog" forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                data-kb-dialog-overlay=""
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
                className={cn(
                  "fixed inset-0 h-dvh bg-[var(--kb-scrim)]",
                  overlayZ,
                )}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild onCloseAutoFocus={onCloseAutoFocus}>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
                transition={{
                  duration: reduce ? 0 : 0.22,
                  ease: [0.32, 0.72, 0, 1],
                }}
                className={cn(
                  "fixed top-1/2 left-1/2 flex max-h-[86dvh] w-[min(448px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[0_26px_52px_-20px_rgba(47,38,35,0.38),0_5px_0_var(--kb-ink-line)] outline-none",
                  contentZ,
                  className,
                )}
              >
                {isIllustrated ? (
                  <div
                    className={cn(
                      "relative shrink-0 overflow-hidden px-5 pt-4 pb-6",
                      BANNER_GRADIENT[headerTheme],
                    )}
                  >
                    {/* Smoothly drifting soft-blurred Nyan clouds + twinkling sparkles */}
                    <DriftingCloudLayer
                      variant="banner"
                      speed={26}
                      delay={-4}
                      opacityClassName="opacity-75"
                      sparkles
                    />

                    <div className="relative z-[1] flex items-start justify-between gap-4">
                      <div className="min-w-0 pr-16">
                        <Dialog.Title className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[var(--kb-ink-deep)]">
                          {title}
                        </Dialog.Title>
                        {description && (
                          <Dialog.Description className="mt-0.5 text-xs font-bold text-[var(--kb-ink)]/80">
                            {description}
                          </Dialog.Description>
                        )}
                      </div>

                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Đóng hộp thoại"
                          disabled={closeDisabled}
                          className="relative z-[2] flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/95 text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-all hover:bg-[var(--kb-surface-card)] hover:text-[var(--kb-ink-deep)] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CloseModalIcon className="size-4" />
                        </button>
                      </Dialog.Close>
                    </div>

                    <KittyMascot
                      expression={mascotExpression}
                      size={72}
                      className="kb-cat-peek pointer-events-none absolute right-14 -bottom-4 z-[1]"
                    />
                  </div>
                ) : (
                  <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--kb-ink-line)]/70 px-5 pt-4 pb-3.5">
                    <div className="min-w-0">
                      <Dialog.Title className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--kb-ink-deep)]">
                        {title}
                      </Dialog.Title>
                      {description && (
                        <Dialog.Description className="mt-0.5 text-xs font-semibold text-[var(--kb-ink-soft)]">
                          {description}
                        </Dialog.Description>
                      )}
                    </div>

                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Đóng hộp thoại"
                        disabled={closeDisabled}
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-soft)] transition-all hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CloseModalIcon className="size-4" />
                      </button>
                    </Dialog.Close>
                  </div>
                )}

                <div
                  className={cn(
                    "kb-scroll-contain relative z-[2] min-h-0 flex-1 overflow-y-auto bg-[var(--kb-surface-card)] px-5 py-4 text-sm font-semibold text-[var(--kb-ink)]",
                    isIllustrated && "-mt-3.5 rounded-t-[20px] pt-5",
                  )}
                >
                  {children}
                </div>

                {footer && (
                  <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-5 py-3.5">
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
