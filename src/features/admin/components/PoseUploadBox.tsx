"use client";

import { useRef, useState } from "react";
import { UploadAssetIcon } from "@/components/icons/UploadAssetIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type { AdminPoseItem } from "@/features/admin/core/types";
import {
  POSE_CATEGORIES,
  POSE_CATEGORY_LABELS,
  POSE_MAX_BATCH_FILES,
  validatePoseUploadFile,
  type PoseCategory,
} from "@/features/studio/core/pose-catalog";
import { cn } from "@/lib/utils";

interface PoseUploadBoxProps {
  onUploaded: (created: AdminPoseItem[]) => void;
}

export function PoseUploadBox({ onUploaded }: PoseUploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<PoseCategory>("solo");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const acceptFiles = (incoming: File[]) => {
    const valid: File[] = [];
    for (const file of incoming) {
      const check = validatePoseUploadFile({
        name: file.name,
        type: file.type,
        size: file.size,
      });
      if (!check.ok) {
        kittyToast.error({ id: "pose-file-invalid", title: check.message });
        continue;
      }
      valid.push(file);
    }
    if (valid.length === 0) return;

    setSelectedFiles((prev) => {
      const merged = [...prev, ...valid].slice(0, POSE_MAX_BATCH_FILES);
      if (prev.length + valid.length > POSE_MAX_BATCH_FILES) {
        kittyToast.info({
          id: "pose-batch-cap",
          title: `Chỉ chọn tối đa ${POSE_MAX_BATCH_FILES} ảnh mỗi lần tải.`,
        });
      }
      return merged;
    });
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0 || uploading) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("category", category);
      for (const file of selectedFiles) {
        formData.append("files", file);
      }
      const res = await adminFetchJson<{ data: AdminPoseItem[] }>(
        "/api/admin/poses",
        { method: "POST", body: formData },
      );
      setSelectedFiles([]);
      kittyToast.success({
        id: "pose-upload-ok",
        title: `Đã tải lên ${res.data.length} ảnh pose`,
        description: `Nhóm: ${POSE_CATEGORY_LABELS[category]}`,
      });
      onUploaded(res.data);
    } catch (err) {
      kittyToast.error({
        id: "pose-upload-err",
        title: "Không thể tải ảnh pose",
        description:
          err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <section
      aria-label="Tải lên nhiều ảnh pose"
      className="rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-black text-[var(--kb-ink-deep)]">
            Tải nhiều ảnh mẫu Pose lên R2
          </h2>
          <p className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
            Chọn nhóm trước rồi kéo thả hoặc chọn nhiều ảnh JPG, PNG, WebP (tối đa 10 MB/ảnh).
          </p>
        </div>

        <div
          role="group"
          aria-label="Chọn nhóm pose khi tải lên"
          className="flex flex-wrap gap-1.5"
        >
          {POSE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold transition-colors",
                category === cat
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              {POSE_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          acceptFiles(Array.from(e.currentTarget.files ?? []));
          e.currentTarget.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          acceptFiles(Array.from(e.dataTransfer.files ?? []));
        }}
        className={cn(
          "mt-3.5 flex flex-col items-center justify-center gap-2 rounded-[var(--kb-radius-card)] border-2 border-dashed px-4 py-6 text-center transition-colors sm:flex-row sm:justify-between sm:text-left",
          dragging
            ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50"
            : "border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)]/85",
        )}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-strawberry)]">
            <UploadAssetIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-[var(--kb-ink-deep)]">
              {selectedFiles.length > 0
                ? `Đã chọn ${selectedFiles.length} ảnh sẵn sàng tải lên`
                : "Kéo thả nhiều ảnh vào đây hoặc bấm chọn tệp"}
            </p>
            <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
              {selectedFiles.length > 0
                ? selectedFiles.map((f) => f.name).slice(0, 3).join(", ") +
                  (selectedFiles.length > 3 ? ` +${selectedFiles.length - 3} ảnh` : "")
                : `Sẽ lưu vào nhóm "${POSE_CATEGORY_LABELS[category]}" · tự động đặt tên từ tên tệp`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <KittyButton
            variant="neutral"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            Chọn nhiều ảnh
          </KittyButton>
          {selectedFiles.length > 0 && (
            <>
              <KittyButton
                variant="ghost"
                size="sm"
                disabled={uploading}
                onClick={() => setSelectedFiles([])}
              >
                Xóa chọn
              </KittyButton>
              <KittyButton
                variant="primary"
                size="sm"
                loading={uploading}
                onClick={() => void handleUpload()}
              >
                Tải lên ({selectedFiles.length})
              </KittyButton>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
