"use client";

import "@/components/ui/overlay-motion.css";

import * as Popover from "@radix-ui/react-popover";
import { useState } from "react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { CopyLinkIcon } from "@/components/icons/CopyLinkIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { kittyToast } from "@/components/ui/KittyToast";

const FEEDBACK_EMAIL = "trungkien24072005@gmail.com";
const SUBJECT_ENCODED = encodeURIComponent("[KittyBooth] Góp ý chức năng");
const MAILTO_URL = `mailto:${FEEDBACK_EMAIL}?subject=${SUBJECT_ENCODED}`;
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(FEEDBACK_EMAIL)}&su=${SUBJECT_ENCODED}`;

/**
 * Floating Nyan-style Feedback pill anchored at bottom-right.
 * Opens a compact popover with direct Gmail compose (works on all browsers even without a default mail handler),
 * native Mail app link, and one-tap email copy.
 */
export function FloatingFeedbackPill() {
  const [open, setOpen] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      kittyToast.success({
        id: "feedback-email-copied",
        title: "Đã sao chép email góp ý",
        description: FEEDBACK_EMAIL,
      });
      setOpen(false);
    } catch {
      kittyToast.info({
        id: "feedback-email-manual",
        title: FEEDBACK_EMAIL,
      });
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Góp ý kiến cho KittyBooth"
          className="group fixed right-4 bottom-4 z-[var(--z-header)] inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/96 pr-4 pl-2.5 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_14px_28px_-14px_rgba(47,38,35,0.34),0_2px_0_var(--kb-ink-line-strong)] backdrop-blur-sm transition-transform hover:-translate-y-0.5 active:translate-y-[1px]"
        >
          <KittyMascot
            expression="peek"
            size={26}
            animate={false}
            className="translate-y-0.5"
          />
          <span>Góp ý</span>
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className="z-[var(--z-popover)] w-[292px] kb-popover-motion overflow-hidden rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-0 shadow-[0_22px_44px_-20px_rgba(47,38,35,0.36),0_5px_0_var(--kb-ink-line)] outline-none"
        >
          <div
            className="flex items-start justify-between gap-2 border-b border-[var(--kb-ink-line)]/70 px-3.5 py-3"
            style={{
              background:
                "linear-gradient(135deg, var(--kb-butter-soft) 0%, var(--kb-peach-soft) 65%, var(--kb-strawberry-soft) 100%)",
            }}
          >
            <div className="flex items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/90">
                <KittyMascot expression="happy" size={24} animate={false} />
              </span>
              <div>
                <p className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)]">
                  Góp ý cho KittyBooth.
                </p>
                <p className="text-[11px] font-bold text-[var(--kb-ink)]">
                  Mọi góp ý đều được đọc trực tiếp qua email.
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Đóng hộp góp ý"
              onClick={() => setOpen(false)}
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/90 text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] hover:text-[var(--kb-ink-deep)]"
            >
              <CloseModalIcon className="size-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-2 p-3.5">
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-10 w-full items-center justify-center rounded-[var(--kb-radius-control)] bg-[var(--kb-strawberry)] px-3 text-xs font-extrabold text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)] transition-transform active:translate-y-[1px]"
            >
              Soạn thư trên Gmail ngay
            </a>

            <a
              href={MAILTO_URL}
              onClick={() => setOpen(false)}
              className="flex min-h-9 w-full items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
            >
              Mở ứng dụng Mail mặc định
            </a>

            <button
              type="button"
              onClick={() => void handleCopyEmail()}
              className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-3 text-[11px] font-bold text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]"
            >
              <span className="truncate">{FEEDBACK_EMAIL}</span>
              <CopyLinkIcon className="size-3.5 shrink-0" />
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
