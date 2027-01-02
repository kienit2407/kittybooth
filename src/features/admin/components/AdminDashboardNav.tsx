"use client";

import { AdminCommunityTabIcon } from "@/components/icons/AdminCommunityTabIcon";
import * as Tabs from "@radix-ui/react-tabs";
import { AdminCategoriesTabIcon } from "@/components/icons/AdminCategoriesTabIcon";
import { AdminFaceAccessoriesTabIcon } from "@/components/icons/AdminFaceAccessoriesTabIcon";
import { AdminFaceEffectsTabIcon } from "@/components/icons/AdminFaceEffectsTabIcon";
import { AdminPosesTabIcon } from "@/components/icons/AdminPosesTabIcon";
import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { AdminStickersTabIcon } from "@/components/icons/AdminStickersTabIcon";
import { AdminSubmissionsTabIcon } from "@/components/icons/AdminSubmissionsTabIcon";
import { FrameCatalogNavIcon } from "@/components/icons/FrameCatalogNavIcon";
import type { AdminTabKey, AdminUserSummary } from "@/features/admin/core/types";

const items = [
  { value: "frames", label: "Khung ảnh", Icon: FrameCatalogNavIcon, color: "var(--kb-strawberry)" },
  { value: "categories", label: "Danh mục", Icon: AdminCategoriesTabIcon, color: "var(--kb-butter-deep)" },
  { value: "stickers", label: "Sticker", Icon: AdminStickersTabIcon, color: "var(--kb-mint)" },
  { value: "poses", label: "Quản lý Pose", Icon: AdminPosesTabIcon, color: "var(--kb-lavender)" },
  { value: "face-effects", label: "Hiệu ứng mặt", Icon: AdminFaceEffectsTabIcon, color: "var(--kb-strawberry)" },
  { value: "face-accessories", label: "Phụ kiện 3D", Icon: AdminFaceAccessoriesTabIcon, color: "var(--kb-lavender-deep)" },
  { value: "submissions", label: "Khung đóng góp", Icon: AdminSubmissionsTabIcon, color: "var(--kb-sky)" },
  { value: "community", label: "Ảnh cộng đồng", Icon: AdminCommunityTabIcon, color: "var(--kb-mint)" },
] as const;

export function adminTabLabel(tab: AdminTabKey) {
  return items.find((item) => item.value === tab)?.label ?? items[0].label;
}

export function AdminDashboardNav({ admin }: { admin: AdminUserSummary }) {
  return (
    <aside className="min-w-0 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:border-r lg:border-b-0">
      <div className="flex min-w-0 items-center gap-3 px-4 py-4 lg:px-5 lg:py-6">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-[var(--kb-radius-tile)] bg-[var(--kb-lavender-soft)]">
          <AdminShieldNavIcon
            className="size-7"
            style={{
              ["--ni-main" as string]: "var(--kb-lavender)",
              ["--ni-cut" as string]: "var(--kb-lavender-soft)",
            }}
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-black text-[var(--kb-ink-deep)]">KittyBooth Admin</p>
          <p className="truncate text-xs font-bold text-[var(--kb-ink-soft)] lg:hidden">{admin.name}</p>
        </div>
      </div>
      <Tabs.List
        aria-label="Quản lý nội dung KittyBooth"
        className="flex min-w-0 gap-1.5 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-4"
      >
        {items.map(({ value, label, Icon, color }) => (
          <Tabs.Trigger
            key={value}
            value={value}
            className="group flex min-h-11 shrink-0 cursor-pointer items-center justify-start gap-2.5 whitespace-nowrap rounded-[var(--kb-radius-control)] border border-transparent px-3 text-sm font-extrabold text-[var(--kb-ink-soft)] transition-[background-color,color,border-color] hover:bg-[var(--kb-paper-grid)]/65 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--kb-strawberry)] data-[state=active]:border-[var(--kb-ink-line)] data-[state=active]:bg-[var(--kb-strawberry-soft)]/55 data-[state=active]:text-[var(--kb-ink-deep)] lg:w-full"
          >
            <Icon className="size-5 shrink-0" style={{ ["--ni-main" as string]: color }} />
            <span>{label}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <div className="mt-auto hidden min-w-0 border-t border-[var(--kb-ink-line)] px-5 py-5 lg:block">
        <p className="truncate text-sm font-black text-[var(--kb-ink-deep)]">{admin.name}</p>
        <p className="mt-1 break-all text-xs font-semibold text-[var(--kb-ink-soft)]">{admin.email}</p>
      </div>
    </aside>
  );
}
