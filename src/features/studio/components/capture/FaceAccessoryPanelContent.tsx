"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ApplyAllSlotsIcon } from "@/components/icons/ApplyAllSlotsIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { ZoneCheeksNoseIcon } from "@/components/icons/ZoneCheeksNoseIcon";
import { ZoneEyesIcon } from "@/components/icons/ZoneEyesIcon";
import { ZoneHeadTopIcon } from "@/components/icons/ZoneHeadTopIcon";
import { ZoneNeckMouthIcon } from "@/components/icons/ZoneNeckMouthIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { cn } from "@/lib/utils";
import {
  countActiveAccessories,
  FACE_ACCESSORY_ZONE_LABELS,
  FACE_ACCESSORY_ZONES,
  type ActiveAccessoriesByZone,
  type FaceAccessoryItem,
  type FaceAccessoryZone,
} from "../../core/face-ar-types";

interface FaceAccessoryPanelContentProps {
  accessories: readonly FaceAccessoryItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  activeByZone: ActiveAccessoriesByZone;
  onToggleAccessory: (zone: FaceAccessoryZone, slug: string | null) => void;
  onClearAll: () => void;
  onApplyAllSlots?: () => void;
  slotLabel?: string;
}

const ZONE_ICONS: Record<FaceAccessoryZone, ReactNode> = {
  head_top: <ZoneHeadTopIcon className="size-4" />,
  eyes: <ZoneEyesIcon className="size-4" />,
  neck_mouth: <ZoneNeckMouthIcon className="size-4" />,
  cheeks_nose: <ZoneCheeksNoseIcon className="size-4" />,
};

export function FaceAccessoryPanelContent({
  accessories,
  loading,
  error,
  onRetry,
  activeByZone,
  onToggleAccessory,
  onClearAll,
  onApplyAllSlots,
  slotLabel,
}: FaceAccessoryPanelContentProps) {
  const [zone, setZone] = useState<FaceAccessoryZone>("head_top");
  const zoneGroupId = useId();
  const reduced = useReducedMotion();

  const activeCount = countActiveAccessories(activeByZone);
  const currentZoneSlug = activeByZone[zone] ?? null;
  const itemsInZone = accessories.filter((item) => item.zone === zone);

  return (
    <div className="space-y-3">
      {slotLabel && (
        <div className="flex items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2">
          <span className="truncate text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Đang chỉnh: <span className="text-[var(--kb-strawberry-deep)]">{slotLabel}</span>
          </span>
          {onApplyAllSlots && (
            <button
              type="button"
              onClick={onApplyAllSlots}
              className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[var(--kb-radius-pill)] border border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 px-2.5 text-[11px] font-black text-[var(--kb-strawberry-deep)] transition-colors hover:bg-[var(--kb-strawberry-soft)]"
            >
              <ApplyAllSlotsIcon className="size-3.5" />
              <span>Áp cho tất cả ô</span>
            </button>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
          Phối cùng lúc tối đa 4 vùng ({activeCount}/4 đang bật)
        </p>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-7 shrink-0 cursor-pointer whitespace-nowrap rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 text-[11px] font-extrabold text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]"
          >
            Gỡ tất cả
          </button>
        )}
      </div>

      <LayoutGroup id={zoneGroupId}>
        <div
          role="tablist"
          aria-label="Vùng đeo phụ kiện AR"
          className="grid grid-cols-4 gap-1 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-1"
        >
          {FACE_ACCESSORY_ZONES.map((z) => {
            const selected = zone === z;
            const hasSelection = Boolean(activeByZone[z]);
            return (
              <button
                key={z}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setZone(z)}
                className={cn(
                  "relative flex min-h-10 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-tile)] px-1 py-1 text-center transition-colors",
                  selected
                    ? "text-[var(--kb-strawberry-deep)]"
                    : "text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`${zoneGroupId}-pill`}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", bounce: 0.2, duration: 0.36 }
                    }
                    className="absolute inset-0 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-xs"
                  />
                )}
                <span className="relative z-[1] flex flex-col items-center gap-0.5">
                  {ZONE_ICONS[z]}
                  <span className="w-full truncate whitespace-nowrap text-[10px] leading-tight font-extrabold">
                    {FACE_ACCESSORY_ZONE_LABELS[z]}
                  </span>
                </span>
                {hasSelection && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 z-[2] size-2 rounded-full bg-[var(--kb-strawberry)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {error ? (
        <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-danger-edge)] bg-[var(--kb-paper)] p-4 text-center">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Không thể tải kho phụ kiện 3D
          </p>
          <p className="mt-1 text-[11px] font-semibold text-[var(--kb-ink-soft)]">
            {error}
          </p>
          <div className="mt-3 flex justify-center">
            <KittyButton
              variant="neutral"
              size="sm"
              leftIcon={<RetryActionIcon className="size-3.5" />}
              onClick={onRetry}
            >
              Thử lại
            </KittyButton>
          </div>
        </div>
      ) : loading && accessories.length === 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-square animate-pulse rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)]"
            />
          ))}
        </div>
      ) : itemsInZone.length === 0 ? (
        <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-4 text-center">
          <p className="text-xs font-extrabold text-[var(--kb-ink-soft)]">
            Chưa có phụ kiện nào trong vùng {FACE_ACCESSORY_ZONE_LABELS[zone]}.
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={zone}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-3 gap-2"
          >
            <button
              type="button"
              aria-pressed={currentZoneSlug === null}
              onClick={() => onToggleAccessory(zone, null)}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-[var(--kb-radius-tile)] border p-2 text-center transition-all active:scale-96",
                currentZoneSlug === null
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
              )}
            >
              <span className="flex aspect-square w-full items-center justify-center rounded-[10px] border border-dashed border-current/40 text-xs font-black">
                Gỡ vùng
              </span>
              <span className="w-full truncate text-[10.5px] font-extrabold">
                Không đeo
              </span>
            </button>

            {itemsInZone.map((acc) => {
              const active = currentZoneSlug === acc.slug;
              return (
                <button
                  key={acc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleAccessory(zone, acc.slug)}
                  className={cn(
                    "group flex cursor-pointer flex-col items-center gap-1 rounded-[var(--kb-radius-tile)] border p-1.5 text-center transition-all active:scale-96",
                    active
                      ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/80 text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-strawberry)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper)]",
                  )}
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-[var(--kb-paper)]">
                    {acc.thumbnailUrl ? (
                      <img
                        src={acc.thumbnailUrl}
                        alt={acc.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-black text-[var(--kb-ink-soft)]">
                        3D AR
                      </div>
                    )}
                    {acc.renderMode === "glb_3d" && (
                      <span className="absolute right-1 bottom-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/75 px-1.5 py-0.5 text-[8.5px] leading-none font-black text-[var(--kb-surface-card)]">
                        3D
                      </span>
                    )}
                  </div>
                  <span className="w-full truncate text-[10.5px] leading-tight font-extrabold">
                    {acc.name}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
