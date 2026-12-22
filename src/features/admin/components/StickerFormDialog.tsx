"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyDropzone } from "@/components/ui/KittyDropzone";
import { KittySelect } from "@/components/ui/KittySelect";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  AdminApiError,
  adminFetchJson,
  uploadBlobToR2,
} from "@/features/admin/core/api-client";
import { STICKER_CATEGORIES } from "@/features/admin/core/schemas";
import type { AdminStickerItem } from "@/features/admin/core/types";

interface StickerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AdminStickerItem | null;
  onSaved: () => void;
}

const STICKER_CATEGORY_OPTIONS = STICKER_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat.charAt(0).toUpperCase() + cat.slice(1),
}));

export function StickerFormDialog({
  open,
  onOpenChange,
  editing,
  onSaved,
}: StickerFormDialogProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("kitty");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? "");
    setCategory(editing?.category ?? "kitty");
    setImageUrl(editing?.imageUrl ?? "");
    setSortOrder(String(editing?.sortOrder ?? 0));
    setIsActive(editing?.isActive ?? true);
    setSelectedFileName(null);
    setUploadError(null);
    setError(null);
  }, [open, editing]);

  async function handleFileSelected(file: File) {
    const allowed: Record<string, "image/svg+xml" | "image/png" | "image/webp"> = {
      "image/svg+xml": "image/svg+xml",
      "image/png": "image/png",
      "image/webp": "image/webp",
    };
    const contentType = allowed[file.type];
    if (!contentType) {
      setUploadError("Sticker chỉ chấp nhận tệp SVG, PNG hoặc WebP.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    setSelectedFileName(file.name);

    try {
      const uploaded = await uploadBlobToR2(file, {
        prefix: "stickers/",
        subpath: category,
        filename: file.name,
        contentType,
      });
      setImageUrl(uploaded.publicUrl);
      if (!name.trim()) {
        setName(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      }
      kittyToast.success({
        id: "sticker-r2-uploaded",
        title: "Đã tải sticker lên Cloudflare R2",
      });
    } catch (err) {
      setUploadError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải tệp sticker lên R2.",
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
      const payload = {
        name: name.trim(),
        category,
        imageUrl: imageUrl.trim(),
        sortOrder: Number(sortOrder) || 0,
        isActive,
      };

      const url = editing
        ? `/api/v1/admin/stickers/${editing.id}`
        : "/api/v1/admin/stickers";
      await adminFetchJson(url, {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      kittyToast.success({
        id: "sticker-saved",
        title: editing ? "Đã cập nhật sticker" : "Đã thêm sticker mới",
        description: payload.name,
      });
      onSaved();
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể lưu sticker. Vui lòng thử lại.",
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
      title={editing ? "Chỉnh sửa Sticker" : "Thêm Sticker mới"}
      description="Tải tệp SVG/PNG/WebP lên R2 hoặc chỉnh thông tin sticker."
      className="w-[min(520px,calc(100vw-32px))]"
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
            form="kitty-sticker-form"
            size="sm"
            loading={submitting}
            disabled={uploading || !imageUrl.trim()}
          >
            {editing ? "Lưu thay đổi" : "Tạo Sticker"}
          </KittyButton>
        </>
      }
    >
      <form id="kitty-sticker-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-[var(--kb-radius-control)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--kb-danger)]"
          >
            {error}
          </div>
        )}

        <KittyDropzone
          accept="image/svg+xml,image/png,image/webp"
          label="Kéo thả hoặc chọn tệp Sticker (SVG / PNG / WebP)"
          hint="Lưu trực tiếp vào R2 prefix stickers/ qua Presigned PUT URL"
          selectedFileName={selectedFileName}
          previewUrl={imageUrl || null}
          uploading={uploading}
          error={uploadError}
          onFileSelected={handleFileSelected}
        />

        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Tên sticker
          </span>
          <input
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ví dụ: Mèo nơ hồng"
            className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
              Nhóm sticker
            </span>
            <KittySelect
              value={category}
              onValueChange={setCategory}
              options={STICKER_CATEGORY_OPTIONS}
              ariaLabel="Chọn nhóm sticker"
            />
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
              Thứ tự
            </span>
            <input
              type="number"
              min={0}
              max={9999}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="kb-tabular min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            URL ảnh R2
          </span>
          <input
            type="url"
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-xs font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
          />
        </label>

        <div className="flex items-center justify-between rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3.5 py-2.5">
          <span className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Hiển thị trong Studio Editor
          </span>
          <KittySwitch
            checked={isActive}
            onCheckedChange={setIsActive}
            ariaLabel="Bật hiển thị sticker"
          />
        </div>
      </form>
    </KittyDialog>
  );
}
