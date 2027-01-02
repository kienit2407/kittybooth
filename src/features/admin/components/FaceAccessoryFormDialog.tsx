"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { UploadAssetIcon } from "@/components/icons/UploadAssetIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittySelect } from "@/components/ui/KittySelect";
import { KittySlider } from "@/components/ui/KittySlider";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import {
  DEFAULT_ACCESSORY_TRANSFORM,
  FACE_ACCESSORY_ZONE_LABELS,
  normalizeAccessoryTransform,
  type AccessoryTransformConfig,
  type FaceAccessoryItem,
  type FaceAccessoryRenderMode,
  type FaceAccessoryZone,
} from "@/features/studio/core/face-ar-types";

const AdminAccessory3dPreview = dynamic(
  () =>
    import("./AdminAccessory3dPreview").then((m) => m.AdminAccessory3dPreview),
  { ssr: false },
);

interface FaceAccessoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: FaceAccessoryItem | null;
  onSaved: (item: FaceAccessoryItem, isNew: boolean) => void;
}

export function FaceAccessoryFormDialog({
  open,
  onOpenChange,
  editing,
  onSaved,
}: FaceAccessoryFormDialogProps) {
  const [name, setName] = useState("");
  const [zone, setZone] = useState<FaceAccessoryZone>("head_top");
  const [renderMode, setRenderMode] = useState<FaceAccessoryRenderMode>("glb_3d");
  const [sortOrder, setSortOrder] = useState(100);
  const [transform, setTransform] = useState<AccessoryTransformConfig>({
    ...DEFAULT_ACCESSORY_TRANSFORM,
  });
  const [assetFile, setAssetFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setZone(editing.zone);
      setRenderMode(editing.renderMode);
      setSortOrder(editing.sortOrder);
      setTransform(normalizeAccessoryTransform(editing.transformConfig));
      setAssetFile(null);
      setThumbFile(null);
    } else {
      setName("");
      setZone("head_top");
      setRenderMode("glb_3d");
      setSortOrder(100);
      setTransform({ ...DEFAULT_ACCESSORY_TRANSFORM });
      setAssetFile(null);
      setThumbFile(null);
    }
  }, [open, editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    if (!editing && !assetFile) {
      kittyToast.warning({
        id: "acc-missing-file",
        title: "Vui lòng chọn tệp phụ kiện (.glb hoặc .png)",
      });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const res = await adminFetchJson<{ data: FaceAccessoryItem }>(
          `/api/v1/admin/face-accessories/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              name: name.trim(),
              zone,
              renderMode,
              sortOrder,
              transformConfig: transform,
            }),
          },
        );
        onSaved(res.data, false);
        kittyToast.success({ id: "acc-updated", title: "Đã cập nhật phụ kiện" });
      } else {
        const fd = new FormData();
        fd.append("name", name.trim());
        fd.append("zone", zone);
        fd.append("renderMode", renderMode);
        fd.append("sortOrder", String(sortOrder));
        fd.append("transformConfig", JSON.stringify(transform));
        if (assetFile) fd.append("file", assetFile);
        if (thumbFile) fd.append("thumbnail", thumbFile);

        const res = await fetch("/api/v1/admin/face-accessories", {
          method: "POST",
          body: fd,
        });
        const json = (await res.json()) as { data?: FaceAccessoryItem; message?: string };
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Không thể tải phụ kiện lên.");
        }
        onSaved(json.data, true);
        kittyToast.success({ id: "acc-created", title: "Đã thêm phụ kiện mới" });
      }
      onOpenChange(false);
    } catch (err) {
      kittyToast.error({
        id: "acc-save-err",
        title: "Không thể lưu phụ kiện",
        description:
          err instanceof AdminApiError || err instanceof Error
            ? err.message
            : "Vui lòng thử lại.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KittyDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Chỉnh phụ kiện AR." : "Thêm phụ kiện AR mới."}
      description="Hỗ trợ cả 3 định dạng: 3D .glb, Lưới mặt .png và 2.5D .png — xem trước trực tiếp ở 3 góc quay."
      headerTheme="sky"
      className="w-[min(820px,calc(100vw-32px))] max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-[290px_minmax(0,1fr)]">
          <AdminAccessory3dPreview
            assetUrl={editing?.assetUrl ?? null}
            localFile={assetFile}
            renderMode={renderMode}
            zone={zone}
            transformConfig={transform}
          />

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Tên phụ kiện
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                placeholder="VD: Nón kết Đen Khuyên Sắt"
                maxLength={60}
                required
                className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] outline-none focus:border-[var(--kb-strawberry)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  Vùng đeo
                </label>
                <KittySelect
                  value={zone}
                  onValueChange={(v) => setZone(v as FaceAccessoryZone)}
                  options={Object.entries(FACE_ACCESSORY_ZONE_LABELS).map(
                    ([value, label]) => ({ value, label }),
                  )}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  Chế độ hiển thị
                </label>
                <KittySelect
                  value={renderMode}
                  onValueChange={(v) => setRenderMode(v as FaceAccessoryRenderMode)}
                  options={[
                    { value: "glb_3d", label: "3D (.glb) có che tóc" },
                    { value: "face_mesh", label: "Lưới mặt 3D (.png)" },
                    { value: "overlay_25d", label: "Ảnh 2.5D (.png)" },
                  ]}
                />
              </div>
            </div>

            {!editing && (
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={renderMode === "glb_3d" ? ".glb" : "image/png,image/webp"}
                  className="sr-only"
                  onChange={(e) => setAssetFile(e.currentTarget.files?.[0] ?? null)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--kb-radius-control)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
                >
                  <UploadAssetIcon className="size-4 shrink-0" />
                  <span className="truncate">
                    {assetFile ? assetFile.name : "Chọn tệp chính"}
                  </span>
                </button>

                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => setThumbFile(e.currentTarget.files?.[0] ?? null)}
                />
                <button
                  type="button"
                  onClick={() => thumbInputRef.current?.click()}
                  className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]"
                >
                  <span className="truncate">
                    {thumbFile ? thumbFile.name : "Ảnh đại diện (tuỳ chọn)"}
                  </span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
              <KittySlider
                label="Tỷ lệ"
                min={30}
                max={220}
                step={5}
                value={Math.round(transform.scale * 100)}
                tone="strawberry"
                onValueChange={(v) =>
                  setTransform((t) => ({ ...t, scale: v / 100 }))
                }
              />
              <KittySlider
                label="Cao / Thấp (Y)"
                min={-100}
                max={100}
                step={2}
                value={Math.round(transform.offsetY * 10)}
                tone="butter"
                onValueChange={(v) =>
                  setTransform((t) => ({ ...t, offsetY: v / 10 }))
                }
              />
              <KittySlider
                label="Trái / Phải (X)"
                min={-100}
                max={100}
                step={2}
                value={Math.round(transform.offsetX * 10)}
                tone="butter"
                onValueChange={(v) =>
                  setTransform((t) => ({ ...t, offsetX: v / 10 }))
                }
              />
              <KittySlider
                label="Trước / Sau (Z)"
                min={-100}
                max={100}
                step={2}
                value={Math.round(transform.offsetZ * 10)}
                tone="butter"
                onValueChange={(v) =>
                  setTransform((t) => ({ ...t, offsetZ: v / 10 }))
                }
              />
            </div>
          </div>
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
            {saving ? "Đang lưu..." : editing ? "Lưu căn chỉnh" : "Tải lên & Lưu"}
          </KittyButton>
        </div>
      </form>
    </KittyDialog>
  );
}
