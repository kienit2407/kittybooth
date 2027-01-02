"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { BeautyPanelContent } from "../../components/capture/BeautyPanelContent";
import { FaceAccessoryPanelContent } from "../../components/capture/FaceAccessoryPanelContent";
import { FaceEffectPanelContent } from "../../components/capture/FaceEffectPanelContent";
import { FramePickerContent } from "../../components/capture/FramePickerContent";
import type { Booth } from "../../hooks/useCaptureBooth";
import { useFaceArCatalog } from "../../hooks/useFaceArCatalog";

export function DesktopCapturePanels({ booth }: { booth: Booth }) {
  const { panel, open, files, catalog, camera, store } = booth;
  const reduced = useReducedMotion();
  const beautyOpen = panel === "beauty";
  const effectOpen = panel === "effect";
  const accessoryOpen = panel === "accessory";
  const frameOpen = panel === "frame";
  const sidePanelOpen = beautyOpen || effectOpen || accessoryOpen;

  const faceArCatalog = useFaceArCatalog(effectOpen || accessoryOpen);

  useEffect(() => {
    if (!sidePanelOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") open(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidePanelOpen, open]);

  const panelMeta = beautyOpen
    ? {
        key: "beauty",
        ariaLabel: "Làm đẹp và đèn trợ sáng",
        title: "Làm đẹp & Đèn sáng.",
        subtitle:
          camera.engineMode === "webgl"
            ? "Hiệu ứng WebGL hiển thị trực tiếp trên gương."
            : "Thiết bị đang dùng chế độ chỉnh sáng cơ bản.",
        gradient:
          "from-[var(--kb-peach-soft)] via-[var(--kb-butter-soft)] to-[var(--kb-strawberry-soft)]",
        mascot: "peek" as const,
      }
    : effectOpen
      ? {
          key: "effect",
          ariaLabel: "Hiệu ứng khuôn mặt",
          title: "Hiệu ứng khuôn mặt.",
          subtitle: "Biến hóa gương mặt vui nhộn & dễ thương trực tiếp.",
          gradient:
            "from-[var(--kb-butter-soft)] via-[var(--kb-peach-soft)] to-[var(--kb-strawberry-soft)]",
          mascot: "happy" as const,
        }
      : {
          key: "accessory",
          ariaLabel: "Phụ kiện 3D",
          title: "Phụ kiện 3D.",
          subtitle: "Phối nón, kính, khăn choàng & má hồng xoay theo đầu.",
          gradient:
            "from-[var(--kb-lavender-soft)] via-[var(--kb-peach-soft)] to-[var(--kb-butter-soft)]",
          mascot: "peek" as const,
        };

  return (
    <>
      <input
        ref={files.fileInputRef}
        type="file"
        hidden
        multiple
        accept="image/*"
        id="kb-mix-mode-upload"
        onChange={(e) => {
          const photos = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = "";
          void files.handleFilesSelected(photos);
        }}
      />

      <KittyDialog
        open={frameOpen}
        onOpenChange={(next) => open(next ? "frame" : null)}
        title="Chọn khung ảnh."
        description="Lọc theo khổ ảnh hoặc danh mục, bấm vào khung để dùng ngay."
        headerTheme="sky"
        mascotExpression="peek"
        className="h-[86dvh] w-[min(960px,calc(100vw-48px))] max-w-4xl [&>.kb-scroll-contain]:[scrollbar-gutter:stable]"
      >
        <FramePickerContent
          categories={catalog.categories}
          frames={catalog.frames}
          totalFrames={catalog.totalFrames}
          hasMore={catalog.hasMore}
          loadingMore={catalog.loadingMore}
          activeFrame={store.activeFrame}
          selectedCategory={catalog.selectedCategory}
          selectedLayoutPreset={catalog.selectedLayoutPreset}
          searchQuery={catalog.searchQuery}
          loading={catalog.loading}
          error={catalog.error}
          ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
          ghostOpacity={store.toolbar.ghostOpacity}
          shootExtra={store.shootExtra}
          onSelectCategory={catalog.setSelectedCategory}
          onSelectLayoutPreset={catalog.setSelectedLayoutPreset}
          onChangeSearch={catalog.setSearchQuery}
          onLoadMore={catalog.loadMore}
          onResetFilters={catalog.resetFilters}
          onRetry={catalog.retry}
          onSelectFrame={(frame) => {
            files.handleSelectFrame(frame);
            open(null);
          }}
          onToggleGhost={(ghostOverlayEnabled) =>
            store.updateToolbar({ ghostOverlayEnabled })
          }
          onChangeGhostOpacity={(ghostOpacity) =>
            store.updateToolbar({ ghostOpacity })
          }
          onToggleShootExtra={(enabled) => store.setShootExtra(enabled)}
          gridClassName="grid-cols-4 lg:grid-cols-5 gap-3"
          fillAvailableHeight
        />
      </KittyDialog>

      <AnimatePresence mode="wait">
        {sidePanelOpen && (
          <motion.aside
            key={panelMeta.key}
            aria-label={panelMeta.ariaLabel}
            initial={reduced ? false : { opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[76px] right-5 z-[var(--z-popover)] flex max-h-[calc(100dvh-96px)] w-[364px] flex-col overflow-hidden rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[0_22px_44px_-22px_rgba(47,38,35,0.34),0_2px_0_rgba(47,38,35,0.06)]"
          >
            <div
              className={`relative shrink-0 overflow-hidden bg-gradient-to-br ${panelMeta.gradient} px-4 pt-3.5 pb-6`}
            >
              <div className="relative z-[1] flex items-start justify-between gap-2">
                <div className="min-w-0 pr-12">
                  <h2 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-ink-deep)]">
                    {panelMeta.title}
                  </h2>
                  <p className="mt-0.5 text-[11.5px] font-bold text-[var(--kb-ink)]/75">
                    {panelMeta.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Đóng bảng"
                  onClick={() => open(null)}
                  className="relative z-[2] flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)]/80 bg-[var(--kb-surface-card)]/90 text-[var(--kb-ink-soft)] transition-all hover:bg-[var(--kb-surface-card)] hover:text-[var(--kb-ink-deep)] active:scale-95"
                >
                  <CloseModalIcon className="size-3.5" />
                </button>
              </div>
              <KittyMascot
                expression={panelMeta.mascot}
                size={58}
                className="kb-cat-peek pointer-events-none absolute right-11 bottom-0 z-[1]"
              />
            </div>

            <div className="kb-scroll-contain relative z-[2] -mt-3 min-h-0 flex-1 overflow-y-auto rounded-t-[18px] bg-[var(--kb-surface-card)] p-4">
              {beautyOpen && (
                <BeautyPanelContent
                  beauty={store.beauty}
                  fillLightEnabled={store.toolbar.fillLightEnabled}
                  fillLightWarmth={store.toolbar.fillLightWarmth}
                  fillLightIntensity={store.toolbar.fillLightIntensity}
                  onChangeBeauty={store.setBeautyField}
                  onApplyPreset={store.setBeautyPreset}
                  onToggleFillLight={(fillLightEnabled) =>
                    store.updateToolbar({ fillLightEnabled })
                  }
                  onChangeFillWarmth={(fillLightWarmth) =>
                    store.updateToolbar({ fillLightWarmth })
                  }
                  onChangeFillIntensity={(fillLightIntensity) =>
                    store.updateToolbar({ fillLightIntensity })
                  }
                />
              )}

              {effectOpen && (
                <FaceEffectPanelContent
                  effects={faceArCatalog.effects}
                  loading={faceArCatalog.loading}
                  error={faceArCatalog.error}
                  onRetry={() => void faceArCatalog.ensureLoaded(true)}
                  activeSlug={store.faceAr.effectSlug}
                  intensity={store.faceAr.effectIntensity}
                  onSelectEffect={store.setFaceEffect}
                  onChangeIntensity={store.setFaceEffectIntensity}
                />
              )}

              {accessoryOpen && (
                <FaceAccessoryPanelContent
                  accessories={faceArCatalog.accessories}
                  loading={faceArCatalog.loading}
                  error={faceArCatalog.error}
                  onRetry={() => void faceArCatalog.ensureLoaded(true)}
                  activeByZone={store.faceAr.accessories}
                  onToggleAccessory={store.toggleFaceAccessory}
                  onClearAll={store.clearFaceAccessories}
                />
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
