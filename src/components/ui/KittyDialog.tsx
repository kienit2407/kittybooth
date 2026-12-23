"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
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
  headerTheme = "plain",
  mascotExpression = "peek",
}: KittyDialogProps) {
  const overlayZ = nested ? "z-[var(--z-popover)]" : "z-[var(--z-overlay)]";
  const contentZ = nested ? "z-[var(--z-popover)]" : "z-[var(--z-modal)]";
  const isIllustrated = headerTheme !== "plain";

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
                  "fixed inset-0 h-dvh w-screen animate-[kb-modal-overlay-in_180ms_ease-out] bg-[var(--kb-scrim)]",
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
                  "fixed top-1/2 left-1/2 flex max-h-[86dvh] w-[min(448px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 animate-[kb-modal-card-in_220ms_var(--kb-ease-snappy)] flex-col overflow-hidden rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[0_24px_48px_-24px_rgba(47,38,35,0.38),0_2px_0_rgba(47,38,35,0.06)] outline-none",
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
                    {/* Smoothly drifting storybook clouds (seamless 200% band loop) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      <div className="kb-cloud-band-sky flex h-full w-[200%] items-center">
                        {[0, 1].map((copy) => (
                          <div key={copy} className="relative h-full w-1/2 shrink-0">
                            <svg
                              className="absolute top-2 left-[6%] h-9 w-22 opacity-80"
                              viewBox="0 0 110 48"
                              fill="none"
                            >
                              <path
                                d="M16 40h72a12 12 0 0 0 2.5-23.7A18 18 0 0 0 54 10a14 14 0 0 0-27 8A11 11 0 0 0 16 40Z"
                                fill="var(--kb-surface-card)"
                              />
                            </svg>
                            <svg
                              className="absolute top-5 left-[42%] h-7 w-18 opacity-65"
                              viewBox="0 0 100 44"
                              fill="none"
                            >
                              <path
                                d="M14 36h64a10 10 0 0 0 2-19.8A15 15 0 0 0 48 11a12 12 0 0 0-23 7A9 9 0 0 0 14 36Z"
                                fill="var(--kb-surface-card)"
                              />
                            </svg>
                            <svg
                              className="absolute bottom-3 left-[74%] h-8 w-20 opacity-75"
                              viewBox="0 0 100 44"
                              fill="none"
                            >
                              <path
                                d="M14 36h64a10 10 0 0 0 2-19.8A15 15 0 0 0 48 11a12 12 0 0 0-23 7A9 9 0 0 0 14 36Z"
                                fill="var(--kb-surface-card)"
                              />
                            </svg>
                          </div>
                        ))}
                      </div>
                    </div>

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
                          className="relative z-[2] flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)]/80 bg-[var(--kb-surface-card)]/90 text-[var(--kb-ink-soft)] transition-all hover:bg-[var(--kb-surface-card)] hover:text-[var(--kb-ink-deep)] active:scale-95"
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
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-soft)] transition-all hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] active:scale-95"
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
