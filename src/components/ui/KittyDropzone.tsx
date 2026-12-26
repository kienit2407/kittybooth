"use client";

import { useRef, useState, type DragEvent } from "react";
import { UploadAssetIcon } from "@/components/icons/UploadAssetIcon";
import { cn } from "@/lib/utils";

interface KittyDropzoneProps {
  accept: string;
  label: string;
  hint: string;
  selectedFileName?: string | null;
  previewUrl?: string | null;
  error?: string | null;
  uploading?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  onFileSelected: (file: File) => void;
  className?: string;
}

export function KittyDropzone({
  accept,
  label,
  hint,
  selectedFileName,
  previewUrl,
  error,
  uploading = false,
  busyLabel = "Đang tải tệp lên Cloudflare R2...",
  disabled = false,
  onFileSelected,
  className,
}: KittyDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file || disabled || uploading) return;
    onFileSelected(file);
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !uploading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--kb-radius-tile)] border-2 border-dashed px-4 py-5 text-center transition-[border-color,background-color,transform] duration-[var(--kb-dur-fast)]",
          dragging
            ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50"
            : "border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-input)] hover:border-[var(--kb-strawberry)] hover:bg-[var(--kb-paper)]",
          error && "border-[var(--kb-danger)] bg-[var(--kb-danger-soft)]/40",
          (disabled || uploading) && "cursor-not-allowed opacity-60",
        )}
      >
        {previewUrl ? (
          <div className="kb-checkerboard flex h-24 w-24 items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Xem trước tệp"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-[var(--kb-radius-control)] bg-[var(--kb-peach-soft)] text-[var(--kb-strawberry-deep)]">
            <UploadAssetIcon className="h-5 w-5" />
          </span>
        )}

        <div className="space-y-0.5">
          <p className="text-sm font-extrabold text-[var(--kb-ink-deep)]">
            {uploading
              ? busyLabel
              : selectedFileName || label}
          </p>
          <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
            {hint}
          </p>
        </div>
      </button>

      {error && (
        <p role="alert" className="text-xs font-extrabold text-[var(--kb-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
