"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Toaster, toast } from "sonner";
import { cn } from "@/lib/utils";
import { DismissToastIcon } from "@/components/icons/DismissToastIcon";
import { ToastErrorIcon } from "@/components/icons/ToastErrorIcon";
import { ToastInfoIcon } from "@/components/icons/ToastInfoIcon";
import { ToastSuccessIcon } from "@/components/icons/ToastSuccessIcon";
import { ToastWarningIcon } from "@/components/icons/ToastWarningIcon";

export type KittyToastTone = "success" | "error" | "warning" | "info";

export interface KittyToastOptions {
  id?: string | number;
  title: string;
  description?: string;
  tone?: KittyToastTone;
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const toneStyles: Record<
  KittyToastTone,
  {
    badgeBg: string;
    badgeText: string;
    borderColor: string;
    edgeVar: string;
    icon: ReactNode;
  }
> = {
  success: {
    badgeBg: "bg-[var(--kb-success-soft)]",
    badgeText: "text-[var(--kb-success)]",
    borderColor: "border-[var(--kb-success)]/30",
    edgeVar: "var(--kb-success-edge)",
    icon: <ToastSuccessIcon />,
  },
  error: {
    badgeBg: "bg-[var(--kb-danger-soft)]",
    badgeText: "text-[var(--kb-danger)]",
    borderColor: "border-[var(--kb-danger)]/35",
    edgeVar: "var(--kb-danger-edge)",
    icon: <ToastErrorIcon />,
  },
  warning: {
    badgeBg: "bg-[var(--kb-warning-soft)]",
    badgeText: "text-[var(--kb-warning)]",
    borderColor: "border-[var(--kb-warning)]/35",
    edgeVar: "var(--kb-warning-edge)",
    icon: <ToastWarningIcon />,
  },
  info: {
    badgeBg: "bg-[var(--kb-info-soft)]",
    badgeText: "text-[var(--kb-info)]",
    borderColor: "border-[var(--kb-info)]/30",
    edgeVar: "var(--kb-info-edge)",
    icon: <ToastInfoIcon />,
  },
};

function KittyToastCard({
  toastId,
  title,
  description,
  tone = "info",
  action,
}: KittyToastOptions & { toastId: string | number }) {
  const style = toneStyles[tone];
  const isSingleLine = !description;

  return (
    <div
      role="status"
      aria-live={tone === "error" ? "assertive" : "polite"}
      style={{ ["--kb-toast-edge" as string]: style.edgeVar }}
      className={cn(
        "pointer-events-auto relative mx-auto flex w-[min(360px,calc(100vw-24px))] animate-[kb-toast-slide-top-in_240ms_var(--kb-ease-spring)] gap-2.5 rounded-[var(--kb-radius-card)] border-2 bg-[var(--kb-surface-card)] p-3 pr-9 text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-toast)] sm:gap-3 sm:p-3.5 sm:pr-9",
        isSingleLine ? "items-center" : "items-start",
        style.borderColor,
      )}
    >
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--kb-radius-control)]",
          !isSingleLine && "mt-0.5",
          style.badgeBg,
          style.badgeText,
        )}
      >
        {style.icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-snug font-extrabold text-[var(--kb-ink-deep)] sm:text-[15px]">
          {title}
        </p>
        {description && (
          <p className="mt-0.5 line-clamp-2 break-words text-[12px] leading-snug font-semibold text-[var(--kb-ink-soft)] sm:whitespace-normal sm:text-[13px]">
            {description}
          </p>
        )}
      </div>

      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick();
            toast.dismiss(toastId);
          }}
          className="inline-flex min-h-10 max-w-[112px] shrink-0 cursor-pointer items-center justify-center self-center rounded-[var(--kb-radius-sm)] bg-[var(--kb-butter)] px-3 py-1 text-center text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)] transition-transform active:translate-y-[1px]"
        >
          {action.label}
        </button>
      )}

      <button
        type="button"
        aria-label="Đóng thông báo"
        onClick={() => toast.dismiss(toastId)}
        className={cn(
          "absolute -right-[3px] -top-[3px] flex size-7 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-colors hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] after:absolute after:-inset-1.5",
        )}
      >
        <DismissToastIcon />
      </button>
    </div>
  );
}

function showKittyToast(options: KittyToastOptions) {
  const tone = options.tone ?? "info";
  const duration = options.persistent
    ? Infinity
    : (options.duration ?? (tone === "error" ? 6500 : 3800));

  return toast.custom(
    (toastId) => <KittyToastCard {...options} tone={tone} toastId={toastId} />,
    {
      id: options.id,
      duration,
      unstyled: true,
    },
  );
}

export const kittyToast = {
  show: showKittyToast,
  success: (options: Omit<KittyToastOptions, "tone">) =>
    showKittyToast({ ...options, tone: "success" }),
  error: (options: Omit<KittyToastOptions, "tone">) =>
    showKittyToast({ ...options, tone: "error" }),
  warning: (options: Omit<KittyToastOptions, "tone">) =>
    showKittyToast({ ...options, tone: "warning" }),
  info: (options: Omit<KittyToastOptions, "tone">) =>
    showKittyToast({ ...options, tone: "info" }),
  dismiss: (id?: string | number) => toast.dismiss(id),
};

export function KittyToaster() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <Toaster
      position="top-center"
      visibleToasts={isMobile ? 2 : 3}
      gap={8}
      offset={16}
      mobileOffset={{ top: "max(16px, calc(env(safe-area-inset-top) + 8px))", left: 12, right: 12 }}
      toastOptions={{
        unstyled: true,
      }}
      style={{
        zIndex: "var(--z-toast)",
        ["--width" as string]: "360px",
      }}
    />
  );
}
