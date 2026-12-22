"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import { slugifyVietnamese } from "@/features/admin/core/schemas";
import type { AdminCategoryItem } from "@/features/admin/core/types";

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AdminCategoryItem | null;
  onSaved: (category: AdminCategoryItem) => void;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  editing,
  onSaved,
}: CategoryFormDialogProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? "");
    setSlug(editing?.slug ?? "");
    setSlugTouched(Boolean(editing));
    setSortOrder(String(editing?.sortOrder ?? 0));
    setIsActive(editing?.isActive ?? true);
    setError(null);
  }, [open, editing]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        sortOrder: Number(sortOrder) || 0,
        isActive,
      };

      const url = editing
        ? `/api/v1/admin/categories/${editing.id}`
        : "/api/v1/admin/categories";
      const method = editing ? "PATCH" : "POST";

      const result = await adminFetchJson<{ data: AdminCategoryItem }>(url, {
        method,
        body: JSON.stringify(payload),
      });

      kittyToast.success({
        id: "admin-cat-saved",
        title: editing ? "Đã cập nhật danh mục" : "Đã tạo danh mục mới",
        description: result.data.name,
      });
      onSaved(result.data);
      onOpenChange(false);
    } catch (err) {
      const msg =
        err instanceof AdminApiError
          ? err.message
          : "Không thể lưu danh mục. Vui lòng thử lại.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KittyDialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next);
      }}
      title={editing ? "Chỉnh sửa danh mục" : "Tạo danh mục mới"}
      description="Tên và đường dẫn slug hiển thị trong bộ lọc khung ảnh Studio."
      footer={
        <>
          <KittyButton
            variant="neutral"
            size="sm"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </KittyButton>
          <KittyButton
            type="submit"
            form="kitty-category-form"
            size="sm"
            loading={submitting}
          >
            {editing ? "Lưu thay đổi" : "Tạo danh mục"}
          </KittyButton>
        </>
      }
    >
      <form
        id="kitty-category-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {error && (
          <div
            role="alert"
            className="rounded-[var(--kb-radius-control)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--kb-danger)]"
          >
            {error}
          </div>
        )}

        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Tên danh mục
          </span>
          <input
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => {
              const nextName = e.target.value;
              setName(nextName);
              if (!slugTouched) setSlug(slugifyVietnamese(nextName));
              if (error) setError(null);
            }}
            placeholder="Ví dụ: Chụp cùng Idol"
            className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
            Slug (URL)
          </span>
          <input
            type="text"
            required
            maxLength={64}
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
              if (error) setError(null);
            }}
            placeholder="chup-cung-idol"
            className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3.5 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
              Thứ tự hiển thị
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

          <div className="flex flex-col justify-between rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3.5 py-2.5">
            <span className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
              Hiển thị công khai
            </span>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
                {isActive ? "Đang bật" : "Đang ẩn"}
              </span>
              <KittySwitch
                checked={isActive}
                onCheckedChange={setIsActive}
                ariaLabel="Hiển thị danh mục công khai"
              />
            </div>
          </div>
        </div>
      </form>
    </KittyDialog>
  );
}
