"use client";

import * as Tabs from "@radix-ui/react-tabs";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AdminCategoriesTabIcon } from "@/components/icons/AdminCategoriesTabIcon";
import { AdminPosesTabIcon } from "@/components/icons/AdminPosesTabIcon";
import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { AdminStickersTabIcon } from "@/components/icons/AdminStickersTabIcon";
import { AdminSubmissionsTabIcon } from "@/components/icons/AdminSubmissionsTabIcon";
import { FrameCatalogNavIcon } from "@/components/icons/FrameCatalogNavIcon";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { AdminLogoutButton } from "@/features/admin/AdminLogoutButton";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type {
  AdminCategoryItem,
  AdminFramesSummary,
  AdminStickersResponse,
  AdminTabKey,
  AdminUserSummary,
} from "@/features/admin/core/types";
import { AdminErrorBoundary } from "./AdminErrorBoundary";
import { AdminSummaryCards } from "./AdminSummaryCards";
import { CategoriesPanel } from "./CategoriesPanel";
import { FramesPanel } from "./FramesPanel";
import { PosesPanel } from "./PosesPanel";
import { StickersPanel } from "./StickersPanel";
import { SubmissionsPanel } from "./SubmissionsPanel";

interface AdminDashboardShellProps {
  admin: AdminUserSummary;
}

function parseTab(raw: string | null): AdminTabKey {
  if (
    raw === "categories" ||
    raw === "stickers" ||
    raw === "poses" ||
    raw === "submissions"
  ) {
    return raw;
  }
  return "frames";
}

export function AdminDashboardShell({ admin }: AdminDashboardShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<AdminTabKey>(() =>
    parseTab(searchParams.get("tab")),
  );

  const [categories, setCategories] = useState<AdminCategoryItem[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);
  const [stickerCount, setStickerCount] = useState<number | null>(null);
  const [frameSummary, setFrameSummary] = useState<AdminFramesSummary>({
    totalFrames: 0,
    verifiedCount: 0,
    unverifiedCount: 0,
  });

  const loadCategories = useCallback(async () => {
    setCatLoading(true);
    setCatError(null);
    try {
      const res = await adminFetchJson<{ data: AdminCategoryItem[] }>(
        "/api/v1/admin/categories",
      );
      setCategories(res.data);
    } catch (err) {
      setCatError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách danh mục.",
      );
    } finally {
      setCatLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
    adminFetchJson<AdminStickersResponse>("/api/v1/admin/stickers")
      .then((res) => setStickerCount(res.data.length))
      .catch(() => {});
  }, [loadCategories]);

  function handleTabChange(nextTab: string) {
    const valid = parseTab(nextTab);
    setActiveTab(valid);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", valid);
    router.replace(`/admin?${params.toString()}`, { scroll: false });
  }

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-5 py-4 shadow-[var(--kb-shadow-soft)]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--kb-radius-tile)] bg-[var(--kb-lavender-soft)]">
            <AdminShieldNavIcon
              className="h-7 w-7"
              style={{
                ["--ni-main" as string]: "var(--kb-lavender)",
                ["--ni-cut" as string]: "var(--kb-lavender-soft)",
              }}
            />
          </div>
          <div>
            <h1 className="text-xl font-black text-[var(--kb-ink-deep)]">
              KittyBooth Admin
            </h1>
            <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
              {admin.name} · {admin.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3.5 text-sm font-extrabold text-[var(--kb-ink)] transition-colors hover:bg-[var(--kb-paper-grid)]"
          >
            <ReturnHomeIcon className="h-4 w-4" />
            <span>Studio</span>
          </Link>
          <AdminLogoutButton />
        </div>
      </header>

      <AdminSummaryCards
        frameSummary={frameSummary}
        categoryCount={categories.length}
        stickerCount={stickerCount}
      />

      <Tabs.Root
        value={activeTab}
        onValueChange={handleTabChange}
        className="mt-6 space-y-5"
      >
        <Tabs.List
          aria-label="Quản lý nội dung KittyBooth"
          className="inline-flex flex-wrap gap-2 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper-grid)]/70 p-1.5"
        >
          <Tabs.Trigger
            value="frames"
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-4 text-sm font-extrabold text-[var(--kb-ink-soft)] transition-[background-color,color,box-shadow] data-[state=active]:bg-[var(--kb-surface-card)] data-[state=active]:text-[var(--kb-ink-deep)] data-[state=active]:shadow-[0_3px_0_var(--kb-ink-line-strong)]"
          >
            <FrameCatalogNavIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-strawberry)" }}
            />
            <span>Khung ảnh</span>
          </Tabs.Trigger>

          <Tabs.Trigger
            value="categories"
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-4 text-sm font-extrabold text-[var(--kb-ink-soft)] transition-[background-color,color,box-shadow] data-[state=active]:bg-[var(--kb-surface-card)] data-[state=active]:text-[var(--kb-ink-deep)] data-[state=active]:shadow-[0_3px_0_var(--kb-ink-line-strong)]"
          >
            <AdminCategoriesTabIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-butter-deep)" }}
            />
            <span>Danh mục</span>
          </Tabs.Trigger>

          <Tabs.Trigger
            value="stickers"
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-4 text-sm font-extrabold text-[var(--kb-ink-soft)] transition-[background-color,color,box-shadow] data-[state=active]:bg-[var(--kb-surface-card)] data-[state=active]:text-[var(--kb-ink-deep)] data-[state=active]:shadow-[0_3px_0_var(--kb-ink-line-strong)]"
          >
            <AdminStickersTabIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-mint)" }}
            />
            <span>Sticker</span>
          </Tabs.Trigger>

          <Tabs.Trigger
            value="poses"
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-4 text-sm font-extrabold text-[var(--kb-ink-soft)] transition-[background-color,color,box-shadow] data-[state=active]:bg-[var(--kb-surface-card)] data-[state=active]:text-[var(--kb-ink-deep)] data-[state=active]:shadow-[0_3px_0_var(--kb-ink-line-strong)]"
          >
            <AdminPosesTabIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-lavender)" }}
            />
            <span>Quản lý Pose</span>
          </Tabs.Trigger>

          <Tabs.Trigger
            value="submissions"
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-4 text-sm font-extrabold text-[var(--kb-ink-soft)] transition-[background-color,color,box-shadow] data-[state=active]:bg-[var(--kb-surface-card)] data-[state=active]:text-[var(--kb-ink-deep)] data-[state=active]:shadow-[0_3px_0_var(--kb-ink-line-strong)]"
          >
            <AdminSubmissionsTabIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-sky)" }}
            />
            <span>Khung đóng góp</span>
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="frames" className="focus:outline-none">
          <AdminErrorBoundary sectionName="Khung ảnh">
            <FramesPanel
              categories={categories}
              onSummaryChange={setFrameSummary}
              onMutated={() => void loadCategories()}
            />
          </AdminErrorBoundary>
        </Tabs.Content>

        <Tabs.Content value="categories" className="focus:outline-none">
          <AdminErrorBoundary sectionName="Danh mục">
            <CategoriesPanel
              categories={categories}
              loading={catLoading}
              error={catError}
              onRefresh={() => void loadCategories()}
            />
          </AdminErrorBoundary>
        </Tabs.Content>

        <Tabs.Content value="stickers" className="focus:outline-none">
          <AdminErrorBoundary sectionName="Sticker">
            <StickersPanel onCountChange={setStickerCount} />
          </AdminErrorBoundary>
        </Tabs.Content>

        <Tabs.Content value="poses" className="focus:outline-none">
          <AdminErrorBoundary sectionName="Quản lý Pose">
            <PosesPanel />
          </AdminErrorBoundary>
        </Tabs.Content>

        <Tabs.Content value="submissions" className="focus:outline-none">
          <AdminErrorBoundary sectionName="Khung đóng góp">
            <SubmissionsPanel categories={categories} />
          </AdminErrorBoundary>
        </Tabs.Content>
      </Tabs.Root>
    </main>
  );
}
