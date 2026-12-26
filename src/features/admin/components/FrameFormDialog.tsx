"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  AdminApiError,
  adminFetchJson,
} from "@/features/admin/core/api-client";
import { uploadFrameDraft } from "@/features/admin/core/frame-upload-draft";
import { useFrameUploadDraft } from "@/features/admin/hooks/useFrameUploadDraft";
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { draft, previewUrl, inspecting, inspectingRef, error: uploadError, select, reset } = useFrameUploadDraft();
  const submittingRef = useRef(false);
  const sessionRef = useRef<number | "new" | null>(null);
  const previousDimensions = useRef<Pick<FrameFormState, "canvasWidth" | "canvasHeight"> | null>(null);

  useEffect(() => {
    const session = open ? editing?.id ?? "new" : null;
    if (sessionRef.current === session) return;
    sessionRef.current = session;
    reset();
    previousDimensions.current = null;
    setError(null);
    if (open) setForm(makeInitialState(editing, categories));
  }, [open, editing, categories, reset]);

  useEffect(() => {
    if (!submitting) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [submitting]);

  function handleOpenChange(next: boolean) {
    if (submittingRef.current) return;
    if (!next) {
      reset();
      previousDimensions.current = null;
      sessionRef.current = null;
    }
    onOpenChange(next);
  }

  function clearSelectedFile() {
    if (submittingRef.current || inspectingRef.current) return;
    const previous = previousDimensions.current;
    reset();
    previousDimensions.current = null;
    setError(null);
    if (previous) setForm((prev) => ({ ...prev, ...previous }));
  }

  async function handlePngSelected(file: File) {
    if (submittingRef.current) return;
    const next = await select(file);
    if (!next) return;
    if (!draft) previousDimensions.current = { canvasWidth: form.canvasWidth, canvasHeight: form.canvasHeight };
    setError(null);
    setForm((prev) => ({
      ...prev,
      canvasWidth: String(next.meta.width),
      canvasHeight: String(next.meta.height),
      name: prev.name.trim() || file.name.replace(/\.png$/i, "").replace(/[-_]+/g, " ").slice(0, 120),
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submittingRef.current || inspectingRef.current || (draft && uploadError)) return;
    const width = Number(form.canvasWidth), height = Number(form.canvasHeight);
    if (!form.name.trim() || !categories.some((cat) => cat.id === Number(form.categoryId)) ||
        ![width, height].every((value) => Number.isInteger(value) && value >= 64 && value <= 12000) ||
        (!draft && (!form.imageUrl.trim() || !form.thumbnailUrl.trim() || (!editing && !form.sourceFilename.trim())))) {
      setError("Vui lòng kiểm tra tên, danh mục, kích thước và thông tin tệp khung ảnh.");
      return;
    }
    submittingRef.current = true;

    setSubmitting(true);
    setError(null);

    try {
      const url = editing
        ? `/api/v1/admin/frames/${editing.id}`
        : "/api/v1/admin/frames";
      // This is the only path which uploads the selected file or creates metadata.
      const uploaded = draft ? await uploadFrameDraft(draft) : null;
      const base = {
        name: form.name.trim(),
        categoryId: Number(form.categoryId),
        frameShape: form.frameShape,
        layoutType: form.layoutType,
        imageUrl: uploaded?.raw.publicUrl ?? form.imageUrl.trim(),
        thumbnailUrl: uploaded?.thumbnail.publicUrl ?? form.thumbnailUrl.trim(),
        canvasWidth: width,
        canvasHeight: height,
      };
      const body = editing
        ? base
        : {
            ...base,
            sourceFilename: form.sourceFilename.trim() || uploaded?.raw.key.replace(/^frames\/raw\//, "") || "",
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
        err instanceof AdminApiError || err instanceof Error
          ? err.message
          : "Không thể lưu thông tin khung ảnh.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <KittyDialog
      open={open}
      onOpenChange={handleOpenChange}
      closeDisabled={submitting}
      title={editing ? "Chỉnh sửa thông tin khung" : "Tải khung ảnh PNG mới"}
      description="Chọn PNG để xem trước, đo kích thước và sinh thumbnail. Chỉ tải tệp lên R2 sau khi lưu khung."
      className="w-[min(560px,calc(100vw-32px))]"
      footer={
        <>
          <KittyButton
            variant="neutral"
            size="sm"
            disabled={submitting}
            onClick={() => handleOpenChange(false)}
          >
            Huỷ
          </KittyButton>
          <KittyButton
            type="submit"
            form="kitty-frame-form"
            size="sm"
            loading={submitting}
            disabled={inspecting || Boolean(draft && uploadError) || (!draft && (!form.imageUrl.trim() || !form.thumbnailUrl.trim())) || !form.categoryId}
          >
            {submitting ? "Đang lưu khung..." : editing ? "Lưu thay đổi" : "Tạo khung ảnh"}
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

        <fieldset disabled={submitting || inspecting} className="min-w-0 space-y-4">
          <FrameFormFields
            state={form}
            isEditing={Boolean(editing)}
            categories={categories}
            selectedFile={draft?.file.name ?? null}
            previewUrl={previewUrl}
            inspecting={inspecting}
            submitting={submitting}
            uploadError={uploadError}
            onClearFile={clearSelectedFile}
            onPatch={(patch) => {
              if (!submittingRef.current && !inspectingRef.current) setForm((prev) => ({ ...prev, ...patch }));
            }}
            onPngSelected={handlePngSelected}
          />
        </fieldset>
      </form>
    </KittyDialog>
  );
}
