"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  AdminApiError,
  adminFetchJson,
  uploadBlobToR2,
} from "@/features/admin/core/api-client";
import { inspectPngAndCreateThumb } from "@/features/admin/core/image-upload";
import type {
  AdminCategoryItem,
  AdminFrameItem,
} from "@/features/admin/core/types";
import { FrameFormFields, type FrameFormState } from "./FrameFormFields";

interface FrameFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: AdminCategoryItem[];
  editing: AdminFrameItem | null;
  onSaved: (frame: AdminFrameItem, isNew: boolean) => void;
}

function makeInitialState(
  editing: AdminFrameItem | null,
  categories: AdminCategoryItem[],
): FrameFormState {
  return {
    name: editing?.name ?? "",
    categoryId: String(editing?.categoryId ?? categories[0]?.id ?? ""),
    frameShape: editing?.frameShape ?? "grid",
    layoutType: editing?.layoutType ?? "standard",
    sourceFilename: editing?.sourceFilename ?? "",
    imageUrl: editing?.imageUrl ?? "",
    thumbnailUrl: editing?.thumbnailUrl ?? "",
    canvasWidth: String(editing?.canvasWidth ?? 1200),
    canvasHeight: String(editing?.canvasHeight ?? 1800),
  };
}

export function FrameFormDialog({
  open,
  onOpenChange,
  categories,
  editing,
  onSaved,
}: FrameFormDialogProps) {
  const [form, setForm] = useState<FrameFormState>(() =>
    makeInitialState(editing, categories),
  );
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(makeInitialState(editing, categories));
    setSelectedFile(null);
    setUploadError(null);
    setError(null);
  }, [open, editing, categories]);

  async function handlePngSelected(file: File) {
    if (file.type !== "image/png") {
      setUploadError("Khung ảnh gốc bắt buộc phải là tệp PNG trong suốt.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    setSelectedFile(file.name);

    try {
      const meta = await inspectPngAndCreateThumb(file);
      const rawUploaded = await uploadBlobToR2(file, {
        prefix: "frames/raw/",
        filename: file.name,
        contentType: "image/png",
      });
      const thumbUploaded = await uploadBlobToR2(meta.thumbnailBlob, {
        prefix: "frames/thumbs/",
        filename: file.name.replace(/\.png$/i, ".webp"),
        contentType: meta.thumbnailContentType,
      });

      setForm((prev) => ({
        ...prev,
        imageUrl: rawUploaded.publicUrl,
        thumbnailUrl: thumbUploaded.publicUrl,
        canvasWidth: String(meta.width),
        canvasHeight: String(meta.height),
        sourceFilename:
          prev.sourceFilename.trim() ||
          rawUploaded.key.replace(/^frames\/raw\//, ""),
        name:
          prev.name.trim() ||
          file.name.replace(/\.png$/i, "").replace(/[-_]+/g, " "),
      }));

      kittyToast.success({
        id: "frame-r2-uploaded",
        title: "Đã tải PNG gốc & thumbnail WebP lên R2",
        description: `Kích thước ảnh: ${meta.width}×${meta.height}px`,
      });
    } catch (err) {
      setUploadError(
        err instanceof AdminApiError || err instanceof Error
          ? err.message
          : "Tải khung ảnh lên R2 thất bại.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || uploading) return;

    setSubmitting(true);
    setError(null);

    try {
      const url = editing
        ? `/api/v1/admin/frames/${editing.id}`
        : "/api/v1/admin/frames";
      const base = {
        name: form.name.trim(),
        categoryId: Number(form.categoryId),
        frameShape: form.frameShape,
        layoutType: form.layoutType,
        imageUrl: form.imageUrl.trim(),
        thumbnailUrl: form.thumbnailUrl.trim(),
        canvasWidth: Number(form.canvasWidth),
        canvasHeight: Number(form.canvasHeight),
      };
      const body = editing
        ? base
        : {
            ...base,
            sourceFilename: form.sourceFilename.trim(),
            slots: [],
            isVerified: false,
          };

      const res = await adminFetchJson<{ data: AdminFrameItem }>(url, {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });

      kittyToast.success({
        id: "frame-meta-saved",
        title: editing ? "Đã cập nhật khung ảnh" : "Đã thêm khung ảnh mới",
        description: editing
          ? res.data.name
          : "Mở Konva Slot Editor để căn chỉnh ô ảnh ngay.",
      });
      onSaved(res.data, !editing);
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể lưu thông tin khung ảnh.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KittyDialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting && !uploading) onOpenChange(next);
      }}
      title={editing ? "Chỉnh sửa thông tin khung" : "Tải khung ảnh PNG mới"}
      description="Tải PNG trong suốt để tự sinh thumbnail WebP 480px lên R2, sau đó chỉnh slot bằng Konva."
      className="w-[min(560px,calc(100vw-32px))]"
      footer={
        <>
          <KittyButton
            variant="neutral"
            size="sm"
            disabled={submitting || uploading}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </KittyButton>
          <KittyButton
            type="submit"
            form="kitty-frame-form"
            size="sm"
            loading={submitting}
            disabled={uploading || !form.imageUrl.trim() || !form.categoryId}
          >
            {editing ? "Lưu thay đổi" : "Tạo khung ảnh"}
          </KittyButton>
        </>
      }
    >
      <form id="kitty-frame-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-[var(--kb-radius-control)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--kb-danger)]"
          >
            {error}
          </div>
        )}

        <FrameFormFields
          state={form}
          isEditing={Boolean(editing)}
          categories={categories}
          selectedFile={selectedFile}
          uploading={uploading}
          uploadError={uploadError}
          onPatch={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
          onPngSelected={handlePngSelected}
        />
      </form>
    </KittyDialog>
  );
}
