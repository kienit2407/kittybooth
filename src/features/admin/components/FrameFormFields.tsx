"use client";

import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDropzone } from "@/components/ui/KittyDropzone";
import { KittySelect } from "@/components/ui/KittySelect";
import type {
  AdminCategoryItem,
  FrameLayoutType,
  FrameShape,
} from "@/features/admin/core/types";

export interface FrameFormState {
  name: string;
  categoryId: string;
  frameShape: FrameShape;
  layoutType: FrameLayoutType;
  sourceFilename: string;
  imageUrl: string;
  thumbnailUrl: string;
  canvasWidth: string;
  canvasHeight: string;
}

interface FrameFormFieldsProps {
  state: FrameFormState;
  isEditing: boolean;
  categories: AdminCategoryItem[];
  selectedFile: string | null;
  previewUrl: string | null;
  inspecting: boolean;
  submitting: boolean;
  onClearFile: () => void;
  uploadError: string | null;
  onPatch: (patch: Partial<FrameFormState>) => void;
  onPngSelected: (file: File) => void;
}

const SHAPE_OPTIONS = [
  { value: "grid", label: "Lưới / Dọc (grid)" },
  { value: "bigrectangle", label: "Chữ nhật lớn (bigrectangle)" },
  { value: "square", label: "Vuông (square)" },
  { value: "custom", label: "Tuỳ biến (custom)" },
];

const LAYOUT_OPTIONS = [
  { value: "standard", label: "Tiêu chuẩn (standard)" },
  { value: "custom_5", label: "Bố cục 5 ô (custom_5)" },
];

const INPUT_CLASS =
  "min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none";

export function FrameFormFields({
  state,
  isEditing,
  categories,
  selectedFile,
  previewUrl,
  inspecting,
  submitting,
  onClearFile,
  uploadError,
  onPatch,
  onPngSelected,
}: FrameFormFieldsProps) {
  const categoryOptions = categories.map((cat) => ({
    value: String(cat.id),
    label: cat.name,
  }));

  return (
    <>
      <KittyDropzone
        accept="image/png"
        label="Kéo thả hoặc chọn tệp khung PNG gốc"
        hint="Đo kích thước và tạo ảnh thu nhỏ trên máy. Chỉ tải lên R2 khi lưu khung."
        selectedFileName={selectedFile}
        previewUrl={previewUrl || state.thumbnailUrl || state.imageUrl || null}
        uploading={inspecting || submitting}
        busyLabel={inspecting ? "Đang đọc ảnh PNG..." : "Đang lưu khung ảnh..."}
        error={uploadError}
        onFileSelected={onPngSelected}
      />
      {selectedFile && (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">Ảnh xem trước cục bộ. R2 chỉ được cập nhật khi lưu.</p>
          <KittyButton variant="ghost" size="sm" disabled={inspecting || submitting} onClick={onClearFile}>Bỏ tệp</KittyButton>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Tên khung ảnh
          </span>
          <input
            type="text"
            required
            maxLength={120}
            value={state.name}
            onChange={(e) => onPatch({ name: e.target.value })}
            placeholder="Ví dụ: Pastel Kitty Strip"
            className={INPUT_CLASS}
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Danh mục
          </span>
          <KittySelect
            value={state.categoryId}
            onValueChange={(categoryId) => onPatch({ categoryId })}
            options={categoryOptions}
            placeholder="Chọn danh mục..."
            ariaLabel="Chọn danh mục khung ảnh"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Hình dáng
          </span>
          <KittySelect
            value={state.frameShape}
            onValueChange={(v) => onPatch({ frameShape: v as FrameShape })}
            options={SHAPE_OPTIONS}
            ariaLabel="Chọn hình dáng khung"
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Loại bố cục
          </span>
          <KittySelect
            value={state.layoutType}
            onValueChange={(v) => onPatch({ layoutType: v as FrameLayoutType })}
            options={LAYOUT_OPTIONS}
            ariaLabel="Chọn loại bố cục"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Chiều rộng (px)
          </span>
          <input
            type="number"
            required
            min={64}
            max={12000}
            value={state.canvasWidth}
            onChange={(e) => onPatch({ canvasWidth: e.target.value })}
            className={`kb-tabular ${INPUT_CLASS}`}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Chiều cao (px)
          </span>
          <input
            type="number"
            required
            min={64}
            max={12000}
            value={state.canvasHeight}
            onChange={(e) => onPatch({ canvasHeight: e.target.value })}
            className={`kb-tabular ${INPUT_CLASS}`}
          />
        </label>
      </div>

      {!isEditing && (
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Mã tệp nguồn (unique)
          </span>
          <input
            type="text"
            required={!selectedFile}
            maxLength={180}
            value={state.sourceFilename}
            onChange={(e) => onPatch({ sourceFilename: e.target.value })}
            placeholder={selectedFile ? "Tự tạo tên duy nhất khi lưu" : "pastel-kitty-strip.png"}
            className={`${INPUT_CLASS} text-xs`}
          />
        </label>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            URL PNG gốc
          </span>
          <input
            type="url"
            required={!selectedFile}
            disabled={Boolean(selectedFile)}
            value={selectedFile ? "" : state.imageUrl}
            onChange={(e) => onPatch({ imageUrl: e.target.value })}
            placeholder={selectedFile ? "Tự tạo sau khi lưu" : "https://..."}
            className={`${INPUT_CLASS} px-3 text-xs`}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            URL Thumbnail WebP
          </span>
          <input
            type="url"
            required={!selectedFile}
            disabled={Boolean(selectedFile)}
            value={selectedFile ? "" : state.thumbnailUrl}
            onChange={(e) => onPatch({ thumbnailUrl: e.target.value })}
            placeholder={selectedFile ? "Tự tạo sau khi lưu" : "https://..."}
            className={`${INPUT_CLASS} px-3 text-xs`}
          />
        </label>
      </div>
    </>
  );
}
