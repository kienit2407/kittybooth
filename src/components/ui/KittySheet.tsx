"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Drawer } from "vaul";
import * as Dialog from "@radix-ui/react-dialog";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { cn } from "@/lib/utils";
import { sheetSnapHeights, useSheetViewport } from "./sheet-viewport";
import { SheetGrip } from "./SheetGrip";
import "./kitty-sheet.css";
import "./overlay-motion.css";

// Vaul 1.1.2 does not forward modal=false to its internal Radix Root.
function PreviewDialogScope({ enabled, open, onOpenChange, children }: { enabled: boolean; open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  return enabled ? <Dialog.Root modal={false} open={open} onOpenChange={onOpenChange}>{children}</Dialog.Root> : children;
}

interface KittySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  headerRight?: ReactNode;
  headerBottom?: ReactNode;
  children: ReactNode;
  className?: string;
  transparentOverlay?: boolean;
  /** Non-modal editing panel: allow direct manipulation of the visible preview. */
  allowPreviewInteraction?: boolean;
  overlayClassName?: string;
  /**
   * Enable 2-step bottom sheet snapping (Step 1: compact current height,
   * Step 2: expanded taller height while shrinking the preview above).
   * Enabled by default for all bottom sheets except full-height export sheets.
   */
  expandable?: boolean;
  /** Custom `[collapsedRatio, expandedRatio]` snap points in `0..1` viewport height. */
  snapPoints?: readonly [number, number];
  onExpandedChange?: (expanded: boolean) => void;
}

let activeExpandedSheetCount = 0;

function syncExpandedHtmlFlag(delta: 1 | -1, expandedDvh?: number) {
  if (typeof document === "undefined") return;
  activeExpandedSheetCount = Math.max(0, activeExpandedSheetCount + delta);
  const root = document.documentElement;
  if (activeExpandedSheetCount > 0) {
    root.dataset.kbSheetExpanded = "true";
    if (expandedDvh) {
      root.style.setProperty("--kb-sheet-expanded-h", `${expandedDvh}dvh`);
    }
  } else {
    delete root.dataset.kbSheetExpanded;
    root.style.removeProperty("--kb-sheet-expanded-h");
  }
}

function resolveDefaultSnapPoints(className?: string): readonly [number, number] {
  if (className?.includes("kb-filter-drawer")) return [0.42, 0.78];
  if (className?.includes("kb-editor-drawer")) return [0.5, 0.8];
  return [0.56, 0.86];
}

export function KittySheet({
  open,
  onOpenChange,
  title,
  description,
  headerRight,
  headerBottom,
  children,
  className,
  transparentOverlay = false,
  allowPreviewInteraction = false,
  overlayClassName,
  expandable = true,
  snapPoints: snapPointsProp,
  onExpandedChange,
}: KittySheetProps) {
  const [collapsedSnap, expandedSnap] = useMemo(
    () => snapPointsProp ?? resolveDefaultSnapPoints(className),
    [snapPointsProp, className],
  );
  const contentRef = useRef<HTMLDivElement>(null);
  const viewport = useSheetViewport(open, contentRef);
  const [expanded, setExpanded] = useState(false);
  const keyboard = viewport?.keyboard ?? false;
  const heights = viewport ? sheetSnapHeights(viewport, collapsedSnap, expandedSnap) : null;
  const low = heights ? `${heights[0]}px` : collapsedSnap;
  const high = heights ? `${heights[1]}px` : expandedSnap;
  const snapPointsList = useMemo(() => expandable ? [low, high] : undefined, [expandable, low, high]);
  const isExpanded = expandable && open && expanded;
  const showExpanded = expandable && (expanded || keyboard);
  const actualHeight = heights ? heights[showExpanded ? 1 : 0] + "px" : `${(showExpanded ? expandedSnap : collapsedSnap) * 100}dvh`;
  const bodyHeight = `calc(${actualHeight} - 2px)`;

  // Keep the selected snap point through Vaul's exit. Reopening starts at the
  // compact snap point before paint instead of visibly collapsing during exit.
  useLayoutEffect(() => { if (open) setExpanded(false); }, [open]);

  // iOS Safari safety net: ensure stale body pointer-events lock never blocks reopening sheets
  useEffect(() => {
    if (open) return;
    const clearStalePointerLock = () => {
      if (typeof document === "undefined") return;
      const anyOpenDialog = document.querySelector(
        '[role="dialog"][data-state="open"]',
      );
      if (!anyOpenDialog && document.body.style.pointerEvents === "none") {
        document.body.style.pointerEvents = "";
      }
    };
    const timer = window.setTimeout(clearStalePointerLock, 320);
    window.addEventListener("pageshow", clearStalePointerLock);
    document.addEventListener("visibilitychange", clearStalePointerLock);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", clearStalePointerLock);
      document.removeEventListener("visibilitychange", clearStalePointerLock);
    };
  }, [open]);

  const expandedDvh = Math.round(expandedSnap * 100);

  useEffect(() => {
    if (!expandable) return;
    onExpandedChange?.(isExpanded);
  }, [expandable, isExpanded, onExpandedChange]);

  useEffect(() => {
    if (!isExpanded) return;
    syncExpandedHtmlFlag(1, expandedDvh);
    return () => {
      syncExpandedHtmlFlag(-1);
    };
  }, [isExpanded, expandedDvh]);

  const toggleExpand = () => {
    if (expandable && !keyboard) setExpanded(prev => !prev);
  };

  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      handleOnly
      modal={!allowPreviewInteraction}
      repositionInputs={false}
      snapPoints={snapPointsList}
      activeSnapPoint={expandable ? (showExpanded ? high : low) : undefined}
      setActiveSnapPoint={expandable ? next => {
        if (!keyboard && next !== null) setExpanded(next === high);
      } : undefined}
      snapToSequentialPoint={expandable}
    >
      <PreviewDialogScope enabled={allowPreviewInteraction} open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay
          className={cn(
            "kb-sheet-overlay fixed inset-0 z-[var(--z-overlay)]",
            transparentOverlay
              ? "bg-transparent"
              : "bg-[var(--kb-scrim)] backdrop-blur-[2px]",
            overlayClassName,
          )}
        />
        <Drawer.Content
          ref={contentRef}
          onInteractOutside={e => { if (allowPreviewInteraction) e.preventDefault(); }}
          data-expanded={isExpanded ? "true" : undefined}
          data-kb-keyboard={keyboard ? "true" : undefined}
          style={{
            bottom: viewport?.bottom ?? 0,
            height: expandable ? (viewport ? viewport.layoutHeight + "px" : "100dvh") : undefined,
            maxHeight: expandable ? (viewport ? viewport.layoutHeight + "px" : "100dvh") : (viewport ? Math.floor(viewport.visibleHeight * (keyboard ? 0.98 : 0.84)) + "px" : "84dvh"),
          }}
          className={cn(
            "kb-sheet kb-scroll-contain fixed inset-x-0 bottom-0 z-[var(--z-modal)] mx-auto flex w-full max-w-[520px] flex-col rounded-t-[var(--kb-radius-bento)] border-t-2 border-x-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-sheet)] outline-none",
            className,
          )}
        >
          <div className="flex min-h-0 flex-col" style={{ height: expandable ? bodyHeight : undefined, maxHeight: expandable ? bodyHeight : "inherit" }}>
          <div
            className="relative isolate shrink-0 rounded-t-[calc(var(--kb-radius-bento)-2px)] border-b border-[var(--kb-ink-line)]"
            style={{
              background:
                "linear-gradient(180deg, color-mix(in srgb, var(--kb-butter-soft) 72%, var(--kb-surface-card)) 0%, var(--kb-surface-card) 100%)",
            }}
          >
            <SheetGrip expandable={expandable} expanded={showExpanded} onToggle={toggleExpand} />
            <div aria-hidden="true" className="h-[34px] shrink-0" />

            <div className="pointer-events-none relative z-[1] flex shrink-0 items-start justify-between gap-3 px-4 pt-0.5 pb-3">
              <div className="min-w-0">
                <Drawer.Title className="font-[family-name:var(--font-display)] text-[17px] font-extrabold text-[var(--kb-ink-deep)]">
                  {title}
                </Drawer.Title>
                {description && (
                  <Drawer.Description className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
                    {description}
                  </Drawer.Description>
                )}
              </div>

              <div className="pointer-events-auto flex shrink-0 items-center gap-2">
                {headerRight}
                <Drawer.Close asChild>
                  <button
                    type="button"
                    aria-label="Đóng bảng chọn"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-all hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] active:translate-y-[1px]"
                  >
                    <CloseModalIcon className="h-4 w-4" />
                  </button>
                </Drawer.Close>
              </div>
            </div>
          </div>

          {headerBottom && <div data-vaul-no-drag className="shrink-0 px-4 pt-2">{headerBottom}</div>}
          <div
            data-kb-sheet-scroll
            data-vaul-no-drag
            className="kb-sheet-scroll kb-scroll-contain min-h-0 flex-1 overflow-y-auto px-4 pt-3.5"
            style={{ paddingBottom: "max(18px, env(safe-area-inset-bottom))" }}
          >
            {children}
          </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
      </PreviewDialogScope>
    </Drawer.Root>
  );
}
