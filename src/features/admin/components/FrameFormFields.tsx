"use client";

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
  uploading: boolean;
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
  uploading,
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
        hint="Tự động đo kích thước canvas & tạo thumbnail WebP tải lên R2"
        selectedFileName={selectedFile}
        previewUrl={state.thumbnailUrl || state.imageUrl || null}
        uploading={uploading}
        error={uploadError}
        onFileSelected={onPngSelected}
      />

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
            required
            maxLength={180}
            value={state.sourceFilename}
            onChange={(e) => onPatch({ sourceFilename: e.target.value })}
            placeholder="pastel-kitty-strip.png"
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
            required
            value={state.imageUrl}
            onChange={(e) => onPatch({ imageUrl: e.target.value })}
            placeholder="https://..."
            className={`${INPUT_CLASS} px-3 text-xs`}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            URL Thumbnail WebP
          </span>
          <input
            type="url"
            required
            value={state.thumbnailUrl}
            onChange={(e) => onPatch({ thumbnailUrl: e.target.value })}
            placeholder="https://..."
            className={`${INPUT_CLASS} px-3 text-xs`}
          />
        </label>
      </div>
    </>
  );
}
