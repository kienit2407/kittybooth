"use client";

import { useEffect, useRef, useState } from "react";
import { UploadAssetIcon } from "@/components/icons/UploadAssetIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import { isPngMagicBytes } from "../../core/export-engine";
import type { CaptureLayoutPresetId } from "../../core/studio-types";
import { FrameSizeGuideDialog } from "./FrameSizeGuideDialog";

interface ContributeFrameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRESETS: readonly { id: CaptureLayoutPresetId; label: string }[] = [
  { id: "1x4", label: "1×4 (4 ô dọc)" },
  { id: "2x2", label: "2×2 (4 ô)" },
  { id: "2x3", label: "2×3 (6 ô)" },
];

export function ContributeFrameDialog({
  open,
  onOpenChange,
}: ContributeFrameDialogProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pickSeqRef = useRef(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [layoutPreset, setLayoutPreset] = useState<CaptureLayoutPresetId>("1x4");
  const [categorySuggestion, setCategorySuggestion] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearSelectedFile = () => {
    setFile(null);
    setDims(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const handlePickFile = async (picked: File | undefined) => {
    if (!picked) return;
    const seq = ++pickSeqRef.current;

    if (
      picked.type !== "image/png" &&
      !picked.name.toLowerCase().endsWith(".png")
    ) {
      const msg = "Vui lòng xuất khung dạng PNG nền trong suốt rồi thử lại.";
      setFileError(msg);
      kittyToast.error({
        id: "contrib-png-only",
        title: "Chỉ nhận file .PNG",
        description: msg,
      });
      return;
    }
    if (picked.size > 10 * 1024 * 1024) {
      const msg = "Hãy nén nhẹ ảnh PNG dưới 10MB trước khi gửi.";
      setFileError(msg);
      kittyToast.error({
        id: "contrib-too-big",
        title: "File vượt quá 10MB",
        description: msg,
      });
      return;
    }

    try {
      const headerBytes = new Uint8Array(await picked.slice(0, 8).arrayBuffer());
      if (seq !== pickSeqRef.current) return;
      if (!isPngMagicBytes(headerBytes)) {
        clearSelectedFile();
        const msg =
          "Tệp này không phải ảnh PNG hợp lệ (file bị lỗi hoặc đổi đuôi). Vui lòng xuất lại định dạng .PNG chuẩn.";
        setFileError(msg);
        kittyToast.error({
          id: "contrib-invalid-png",
          title: "File PNG bị lỗi, không thể đọc ảnh",
          description: msg,
        });
        return;
      }
    } catch {
      if (seq !== pickSeqRef.current) return;
      clearSelectedFile();
      const msg = "Không thể đọc nội dung tệp đã chọn. Vui lòng thử file khác.";
      setFileError(msg);
      kittyToast.error({
        id: "contrib-invalid-png",
        title: "Không thể đọc file PNG",
        description: msg,
      });
      return;
    }

    const url = URL.createObjectURL(picked);
    const img = new Image();
    img.onload = () => {
      if (seq !== pickSeqRef.current) {
        URL.revokeObjectURL(url);
        return;
      }
      setFileError(null);
      setFile(picked);
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setTitle((curr) =>
        curr.trim() ? curr : picked.name.replace(/\.png$/i, "").slice(0, 80),
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (seq !== pickSeqRef.current) return;
      clearSelectedFile();
      const msg =
        "Ảnh PNG bị hỏng hoặc không thể giải mã. Vui lòng xuất lại file .PNG chuẩn.";
      setFileError(msg);
      kittyToast.error({
        id: "contrib-invalid-png",
        title: "File PNG bị lỗi, không thể đọc ảnh",
        description: msg,
      });
    };
    img.src = url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!file) {
      kittyToast.error({
        id: "contrib-missing-file",
        title: "Chưa chọn file khung PNG",
      });
      return;
    }
    if (title.trim().length < 2) {
      kittyToast.error({
        id: "contrib-missing-title",
        title: "Nhập tên khung (ít nhất 2 ký tự)",
      });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title.trim());
      fd.append("layoutPreset", layoutPreset);
      fd.append("categorySuggestion", categorySuggestion.trim());
      fd.append("creatorName", creatorName.trim());
      fd.append("note", note.trim());

      const res = await fetch("/api/v1/frame-submissions", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || "Chưa thể gửi khung lúc này.");
      }

      kittyToast.success({
        id: "contrib-success",
        title: "Cảm ơn bạn đã đóng góp khung!",
        description:
          json.message || "Khung sẽ được duyệt và thêm vào kho KittyBooth sớm nhất.",
      });
      setTitle("");
      setCategorySuggestion("");
      setCreatorName("");
      setNote("");
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setDims(null);
      onOpenChange(false);
    } catch (err) {
      kittyToast.error({
        id: "contrib-fail",
        title: "Gửi khung chưa thành công",
        description:
          err instanceof Error ? err.message : "Vui lòng thử lại sau.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <KittyDialog
        open={open}
        onOpenChange={onOpenChange}
        headerTheme="peach"
        title="Đóng góp khung cho KittyBooth."
        description="Gửi file thiết kế đuôi .PNG của bạn để admin duyệt và chia sẻ tới mọi người."
        className="w-[min(560px,calc(100vw-32px))]"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/70 px-3 py-2.5">
            <p className="text-xs font-bold text-[var(--kb-ink-deep)]">
              Chưa rõ kích thước chuẩn từng khổ khung?
            </p>
            <KittyButton
              type="button"
              variant="butter"
              size="sm"
              onClick={() => setGuideOpen(true)}
            >
              Xem hướng dẫn kích thước
            </KittyButton>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/png"
            hidden
            onChange={(e) => {
              const picked = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              void handlePickFile(picked);
            }}
          />

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={cn(
                "flex w-full cursor-pointer items-center justify-center gap-3 rounded-[var(--kb-radius-tile)] border-2 border-dashed bg-[var(--kb-paper)] p-4 text-center transition-colors",
                fileError
                  ? "border-[var(--kb-danger)] bg-[var(--kb-danger-soft)]/35 hover:border-[var(--kb-danger)]"
                  : "border-[var(--kb-strawberry)]/60 hover:border-[var(--kb-strawberry)] hover:bg-[var(--kb-strawberry-soft)]/30",
              )}
            >
            {previewUrl ? (
              <div className="flex items-center gap-3 text-left">
                <div className="kb-checkerboard flex h-24 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--kb-ink-line)] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Xem trước khung đóng góp"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-black text-[var(--kb-ink-deep)]">
                    {file?.name}
                  </p>
                  <p className="kb-tabular mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
                    {dims ? `${dims.w} × ${dims.h} px` : "PNG"} · Bấm để đổi file khác
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 py-1">
                <UploadAssetIcon className="size-6 text-[var(--kb-strawberry)]" />
                <span className="text-xs font-black text-[var(--kb-ink-deep)]">
                  Chọn file khung thiết kế (.PNG)
                </span>
                <span className="text-[11px] font-semibold text-[var(--kb-ink-soft)]">
                  Tối đa 10MB · Nền trong suốt ở các ô ảnh
                </span>
              </div>
            )}
            </button>
            {fileError && (
              <p
                role="alert"
                className="text-xs font-bold text-[var(--kb-danger)]"
              >
                {fileError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="kb-contrib-title"
              className="block text-xs font-black text-[var(--kb-ink-deep)]"
            >
              Tên khung *
            </label>
            <input
              id="kb-contrib-title"
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Mèo Dâu Y2K, Sinh Nhật Pastel..."
              className="h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-xs font-bold text-[var(--kb-ink-deep)]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-black text-[var(--kb-ink-deep)]">
              Khổ khung *
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={layoutPreset === p.id}
                  onClick={() => setLayoutPreset(p.id)}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-[var(--kb-radius-control)] border text-xs font-extrabold transition-colors",
                    layoutPreset === p.id
                      ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="kb-contrib-cat"
                className="block text-xs font-black text-[var(--kb-ink-deep)]"
              >
                Nhóm đề xuất
              </label>
              <input
                id="kb-contrib-cat"
                type="text"
                maxLength={50}
                value={categorySuggestion}
                onChange={(e) => setCategorySuggestion(e.target.value)}
                placeholder="Cartoon, Idol, Sự Kiện..."
                className="h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-xs font-bold text-[var(--kb-ink-deep)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="kb-contrib-author"
                className="block text-xs font-black text-[var(--kb-ink-deep)]"
              >
                Tên / Credit tác giả
              </label>
              <input
                id="kb-contrib-author"
                type="text"
                maxLength={60}
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                placeholder="Tên hoặc @instagram (tùy chọn)"
                className="h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-xs font-bold text-[var(--kb-ink-deep)]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="kb-contrib-note"
              className="block text-xs font-black text-[var(--kb-ink-deep)]"
            >
              Ghi chú cho Admin
            </label>
            <input
              id="kb-contrib-note"
              type="text"
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú thêm nếu cần..."
              className="h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-xs font-bold text-[var(--kb-ink-deep)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <KittyButton
              type="button"
              variant="neutral"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </KittyButton>
            <KittyButton
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
            >
              Gửi khung chờ duyệt
            </KittyButton>
          </div>
        </form>
      </KittyDialog>

      <FrameSizeGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
    </>
  );
}
