"use client";

import { AdminCommunityPanel } from "@/features/community/components/AdminCommunityPanel";
import * as Tabs from "@radix-ui/react-tabs";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { AdminLogoutButton } from "@/features/admin/AdminLogoutButton";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type {
  AdminCategoryItem,
  AdminFramesSummary,
  AdminFramesResponse,
  AdminStickersResponse,
  AdminTabKey,
  AdminUserSummary,
} from "@/features/admin/core/types";
import { adminTabLabel, AdminDashboardNav } from "./AdminDashboardNav";
import { AdminErrorBoundary } from "./AdminErrorBoundary";
import { AdminSummaryCards } from "./AdminSummaryCards";
import { CategoriesPanel } from "./CategoriesPanel";
import { FaceAccessoriesAdminPanel } from "./FaceAccessoriesAdminPanel";
import { FaceEffectsAdminPanel } from "./FaceEffectsAdminPanel";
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
    raw === "face-effects" ||
    raw === "face-accessories" ||
    raw === "submissions" || raw === "community"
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
  const [frameSummary, setFrameSummary] = useState<AdminFramesSummary | null>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (activeTab === "frames" || activeTab === "community" || frameSummary !== null) return;
    let ignore = false;
    adminFetchJson<AdminFramesResponse>("/api/v1/admin/frames?limit=1")
      .then((res) => { if (!ignore) setFrameSummary(res.summary); })
      .catch(() => {});
    return () => { ignore = true; };
  }, [activeTab, frameSummary]);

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

  const needsCatalog = activeTab !== "community";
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
    <main className="kb-admin-dashboard min-h-dvh w-full">
      <Tabs.Root
        value={activeTab}
        onValueChange={handleTabChange}
        orientation={wide ? "vertical" : "horizontal"}
        className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]"
      >
        <AdminDashboardNav admin={admin} />
        <section className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <header className="flex min-w-0 flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-black text-[var(--kb-ink-deep)]">{adminTabLabel(activeTab)}</h1>
            <div className="flex shrink-0 items-center gap-2.5">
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
          {needsCatalog && <AdminSummaryCards
            frameSummary={frameSummary}
            categoryCount={catLoading ? null : categories.length}
            stickerCount={stickerCount}
          />}
          <div className="mt-5 min-w-0">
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

            <Tabs.Content value="face-effects" className="focus:outline-none">
              <AdminErrorBoundary sectionName="Hiệu ứng mặt">
                <FaceEffectsAdminPanel />
              </AdminErrorBoundary>
            </Tabs.Content>

            <Tabs.Content value="face-accessories" className="focus:outline-none">
              <AdminErrorBoundary sectionName="Phụ kiện 3D">
                <FaceAccessoriesAdminPanel />
              </AdminErrorBoundary>
            </Tabs.Content>

            <Tabs.Content value="community" className="focus:outline-none">
              <AdminErrorBoundary sectionName="Ảnh cộng đồng"><AdminCommunityPanel /></AdminErrorBoundary>
            </Tabs.Content>
            <Tabs.Content value="submissions" className="focus:outline-none">
              <AdminErrorBoundary sectionName="Khung đóng góp">
                <SubmissionsPanel categories={categories} />
              </AdminErrorBoundary>
            </Tabs.Content>
          </div>
        </section>
      </Tabs.Root>
    </main>
  );
}
