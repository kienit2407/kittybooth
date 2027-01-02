"use client";

import { useEffect, useState } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittySelect } from "@/components/ui/KittySelect";
import { KittySlider } from "@/components/ui/KittySlider";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import {
  EMPTY_FACE_WARP_PARAMS,
  normalizeFaceWarpParams,
  type FaceEffectCategory,
  type FaceEffectItem,
  type FaceWarpParams,
} from "@/features/studio/core/face-ar-types";

interface FaceEffectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: FaceEffectItem | null;
  onSaved: (item: FaceEffectItem, isNew: boolean) => void;
}

const WARP_FIELDS: Array<{
  key: keyof FaceWarpParams;
  label: string;
  min: number;
  max: number;
}> = [
  { key: "mouthScale", label: "Độ to miệng", min: -100, max: 100 },
  { key: "eyeScale", label: "Độ to mắt", min: -100, max: 100 },
  { key: "cheekPuff", label: "Má bánh bao", min: -100, max: 100 },
  { key: "faceShrink", label: "Mặt tí hon", min: -100, max: 100 },
  { key: "jawSlim", label: "Thon cằm V-line", min: -100, max: 100 },
  { key: "waveAmp", label: "Méo sóng gương", min: 0, max: 100 },
  { key: "fisheye", label: "Mắt cá 0.5x", min: -100, max: 100 },
  { key: "stretchY", label: "Mặt dài (+) / Bẹp (-)", min: -100, max: 100 },
  { key: "poutWarp", label: "Mếu dễ thương", min: -100, max: 100 },
];

export function FaceEffectFormDialog({
  open,
  onOpenChange,
  editing,
  onSaved,
}: FaceEffectFormDialogProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<FaceEffectCategory>("funny");
  const [defaultIntensity, setDefaultIntensity] = useState(75);
  const [sortOrder, setSortOrder] = useState(100);
  const [params, setParams] = useState<FaceWarpParams>({
    ...EMPTY_FACE_WARP_PARAMS,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setCategory(editing.category);
      setDefaultIntensity(editing.defaultIntensity);
      setSortOrder(editing.sortOrder);
      setParams(normalizeFaceWarpParams(editing.shaderParams));
    } else {
      setName("");
      setCategory("funny");
      setDefaultIntensity(75);
      setSortOrder(100);
      setParams({ ...EMPTY_FACE_WARP_PARAMS });
    }
  }, [open, editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category,
        defaultIntensity,
        sortOrder,
        shaderParams: params,
      };
      if (editing) {
        const res = await adminFetchJson<{ data: FaceEffectItem }>(
          `/api/v1/admin/face-effects/${editing.id}`,
          { method: "PATCH", body: JSON.stringify(payload) },
        );
        onSaved(res.data, false);
        kittyToast.success({ id: "fx-saved", title: "Đã cập nhật hiệu ứng" });
      } else {
        const res = await adminFetchJson<{ data: FaceEffectItem }>(
          "/api/v1/admin/face-effects",
          { method: "POST", body: JSON.stringify(payload) },
        );
        onSaved(res.data, true);
        kittyToast.success({ id: "fx-created", title: "Đã tạo hiệu ứng mới" });
      }
      onOpenChange(false);
    } catch (err) {
      kittyToast.error({
        id: "fx-save-err",
        title: "Không thể lưu hiệu ứng",
        description:
          err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setSaving(false);
    }
  };

  const k = defaultIntensity / 100;
  const mouthRx = 16 * (1 + params.mouthScale * 0.65 * k);
  const mouthRy = 7 * (1 + Math.max(-0.5, params.mouthScale * 0.9 * k));
  const eyeR = 5.5 * (1 + params.eyeScale * 0.55 * k);
  const faceRx = 42 * (1 - params.faceShrink * 0.22 * k + params.cheekPuff * 0.16 * k);
  const faceRy = 48 * (1 + params.stretchY * 0.28 * k - params.faceShrink * 0.2 * k);

  return (
    <KittyDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Chỉnh sửa hiệu ứng." : "Tạo preset hiệu ứng mới."}
      description="Phối trộn các thông số biến hóa khuôn mặt WebGL theo ý muốn."
      headerTheme="peach"
      className="w-[min(720px,calc(100vw-32px))] max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
          <div className="flex flex-col items-center justify-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
            <svg viewBox="0 0 120 120" className="h-32 w-32" aria-label="Mô phỏng biến dạng">
              <ellipse
                cx="60"
                cy="62"
                rx={Math.max(24, Math.min(54, faceRx))}
                ry={Math.max(28, Math.min(56, faceRy))}
                fill="var(--kb-peach-soft)"
                stroke="var(--kb-ink-deep)"
                strokeWidth="2.5"
              />
              <circle cx="44" cy="52" r={Math.max(2.5, Math.min(12, eyeR))} fill="var(--kb-ink-deep)" />
              <circle cx="76" cy="52" r={Math.max(2.5, Math.min(12, eyeR))} fill="var(--kb-ink-deep)" />
              <ellipse
                cx="60"
                cy={76 + params.poutWarp * 5 * k}
                rx={Math.max(6, Math.min(34, mouthRx))}
                ry={Math.max(2.5, Math.min(18, mouthRy))}
                fill="var(--kb-strawberry)"
                stroke="var(--kb-ink-deep)"
                strokeWidth="2"
              />
            </svg>
            <span className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
              Cường độ mặc định {defaultIntensity}%
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Tên hiệu ứng
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                placeholder="VD: Miệng bự siêu hài"
                maxLength={60}
                required
                className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] outline-none focus:border-[var(--kb-strawberry)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  Nhóm
                </label>
                <KittySelect
                  value={category}
                  onValueChange={(val) => setCategory(val as FaceEffectCategory)}
                  options={[
                    { value: "funny", label: "Hài hước" },
                    { value: "cute", label: "Dễ thương" },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.currentTarget.value) || 0)}
                  className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] outline-none focus:border-[var(--kb-strawberry)]"
                />
              </div>
            </div>

            <KittySlider
              label="Mức độ mặc định"
              min={0}
              max={100}
              step={5}
              value={defaultIntensity}
              tone="strawberry"
              onValueChange={setDefaultIntensity}
            />
          </div>
        </div>

        <div className="grid gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5 sm:grid-cols-2">
          {WARP_FIELDS.map((field) => {
            const pct = Math.round((params[field.key] ?? 0) * 100);
            return (
              <KittySlider
                key={field.key}
                label={field.label}
                min={field.min}
                max={field.max}
                step={5}
                value={pct}
                tone="butter"
                onValueChange={(v) =>
                  setParams((prev) => ({ ...prev, [field.key]: v / 100 }))
                }
              />
            );
          })}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <KittyButton
            type="button"
            variant="neutral"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </KittyButton>
          <KittyButton type="submit" disabled={saving || !name.trim()}>
            {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo hiệu ứng"}
          </KittyButton>
        </div>
      </form>
    </KittyDialog>
  );
}
