"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackToListIcon } from "@/components/icons/BackToListIcon";
import { PendingBadgeIcon } from "@/components/icons/PendingBadgeIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { VerifiedBadgeIcon } from "@/components/icons/VerifiedBadgeIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { isCommunityFrame } from "@/lib/frame-publication";
import { SlotInspectorPanel } from "./SlotInspectorPanel";
import { useSlotEditorController } from "./useSlotEditorController";

const KonvaSlotCanvas = dynamic(
  () => import("./KonvaSlotCanvas").then((mod) => mod.KonvaSlotCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="kb-skeleton min-h-[520px] w-full rounded-[var(--kb-radius-card)]" />
    ),
  },
);

interface SlotEditorHostProps {
  frameId: number;
}

export function SlotEditorHost({ frameId }: SlotEditorHostProps) {
  const router = useRouter();
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const editor = useSlotEditorController(frameId);

  function handleBack() {
    if (editor.isDirty) setLeaveDialogOpen(true);
    else router.push("/admin");
  }

  if (editor.loading) {
    return (
      <main className="mx-auto min-h-dvh max-w-6xl px-4 py-6 sm:px-6">
        <div className="kb-skeleton h-16 w-full rounded-[var(--kb-radius-card)]" />
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="kb-skeleton min-h-[540px] rounded-[var(--kb-radius-card)] lg:col-span-8" />
          <div className="kb-skeleton min-h-[540px] rounded-[var(--kb-radius-card)] lg:col-span-4" />
        </div>
      </main>
    );
  }

  if (editor.error || !editor.frame) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-5 py-12 text-center">
        <KittyMascot expression="oops" size={100} />
        <h1 className="mt-4 text-xl font-black text-[var(--kb-ink-deep)]">
          Không thể mở trình chỉnh sửa Slot
        </h1>
        <p className="mt-1 text-sm font-semibold text-[var(--kb-ink-soft)]">
          {editor.error ?? "Khung ảnh không tồn tại."}
        </p>
        <div className="mt-5 flex items-center gap-2.5">
          <KittyButton
            variant="neutral"
            size="sm"
            leftIcon={<BackToListIcon className="h-4 w-4" />}
            onClick={() => router.push("/admin")}
          >
            Quay lại danh sách
          </KittyButton>
          <KittyButton
            variant="butter"
            size="sm"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={() => void editor.loadFrame()}
          >
            Thử lại
          </KittyButton>
        </div>
      </main>
    );
  }

  const { frame } = editor;
  const community = isCommunityFrame(frame.sourceFilename);

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 py-3.5 shadow-[var(--kb-shadow-soft)]">
        <div className="flex min-w-0 items-center gap-3">
          <KittyButton
            variant="neutral"
            size="sm"
            leftIcon={<BackToListIcon className="h-4 w-4" />}
            onClick={handleBack}
          >
            Danh sách
          </KittyButton>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-black text-[var(--kb-ink-deep)]">
              {frame.name}
            </h1>
            <p className="kb-tabular truncate text-xs font-bold text-[var(--kb-ink-soft)]">
              #{frame.id} · {frame.category.name} · {frame.sourceFilename}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {frame.isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-success-soft)] px-3 py-1 text-xs font-extrabold text-[var(--kb-success)]">
              <VerifiedBadgeIcon className="h-3.5 w-3.5" />
              <span>{community ? "Đã xuất bản" : "Đã duyệt"}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-warning-soft)] px-3 py-1 text-xs font-extrabold text-[var(--kb-warning)]">
              <PendingBadgeIcon className="h-3.5 w-3.5" />
              <span>{community ? "Chưa xuất bản" : "Chưa duyệt"}</span>
            </span>
          )}
        </div>
      </header>

      {editor.corsWarning && (
        <div
          role="status"
          className="mt-4 rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-warning)]/40 bg-[var(--kb-warning-soft)] px-4 py-3 text-xs font-extrabold text-[var(--kb-warning)]"
        >
          Cảnh báo CORS Cloudflare R2: Ảnh PNG gốc đang hiển thị ở chế độ dự
          phòng không CORS. Bạn vẫn có thể căn chỉnh và lưu Slot bình thường,
          nhưng hãy bật CORS (GET, PUT cho domain ứng dụng) trên R2 Bucket trước
          khi xuất ảnh Canvas ở Studio và tải tệp trực tiếp.
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <KonvaSlotCanvas
            imageUrl={frame.imageUrl}
            canvasWidth={frame.canvasWidth}
            canvasHeight={frame.canvasHeight}
            slots={editor.slots}
            selectedIndex={editor.selectedIndex}
            previewSample={editor.previewSample}
            onSelectSlot={editor.setSelectedIndex}
            onChangeSlot={editor.updateSlot}
            onCorsWarningChange={editor.setCorsWarning}
          />
        </div>

        <div className="lg:col-span-4">
          <SlotInspectorPanel
            slots={editor.slots}
            selectedIndex={editor.selectedIndex}
            previewSample={editor.previewSample}
            isDirty={editor.isDirty}
            isVerified={frame.isVerified}
            community={community}
            savingMode={editor.savingMode}
            onSelectSlot={editor.setSelectedIndex}
            onAddSlot={editor.addSlot}
            onRemoveSlot={editor.removeSlot}
            onMoveSlot={editor.moveSlot}
            onUpdateSlot={editor.updateSlot}
            onTogglePreviewSample={editor.setPreviewSample}
            onSaveDraft={() => void editor.handleSave(false)}
            onSaveAndVerify={() => void editor.handleSave(true)}
          />
        </div>
      </div>

      <KittyDialog
        open={leaveDialogOpen}
        onOpenChange={setLeaveDialogOpen}
        title="Rời trang khi chưa lưu thay đổi?"
        description="Các chỉnh sửa vị trí, kích thước hoặc góc xoay Slot hiện tại sẽ bị mất nếu bạn rời đi ngay."
        footer={
          <>
            <KittyButton
              variant="neutral"
              size="sm"
              onClick={() => setLeaveDialogOpen(false)}
            >
              Ở lại chỉnh tiếp
            </KittyButton>
            <KittyButton
              variant="danger"
              size="sm"
              onClick={() => router.push("/admin")}
            >
              Rời trang &amp; bỏ thay đổi
            </KittyButton>
          </>
        }
      >
        <p>
          Bạn có thể nhấn <strong>Lưu nháp</strong> trước khi quay về danh sách
          khung ảnh.
        </p>
      </KittyDialog>
    </main>
  );
}
