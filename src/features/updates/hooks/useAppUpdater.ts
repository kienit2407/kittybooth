"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { kittyToast } from "@/components/ui/KittyToast";
import rawBuildInfo from "@/generated/build-info.json";
import {
  canAutoReloadUpdate,
  extractChangedCommits,
  isNewerBuild,
  isValidBuildInfo,
  UPDATE_STORAGE_KEYS,
} from "../core/update-logic";
import type { BuildCommit, BuildInfo, UpdateStatus } from "../core/update-types";

export const CLIENT_BUILD_INFO = rawBuildInfo as BuildInfo;

const POLL_INTERVAL_MS = 5 * 60 * 1000;
const INITIAL_CHECK_DELAY_MS = 3200;
const FOCUS_THROTTLE_MS = 60 * 1000;
const AUTO_RELOAD_NOTICE_MS = 1100;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore private-mode storage quota errors
  }
}

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore restricted sessionStorage
  }
}

function hasBlockingDialogOpen(): boolean {
  if (typeof document === "undefined") return false;
  return Boolean(
    document.querySelector('[role="dialog"], [data-vaul-drawer]'),
  );
}

async function clearRuntimeCaches(): Promise<void> {
  try {
    if ("caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // Proceed cleanly even if CacheStorage is restricted
  }
}

interface AppUpdaterStore {
  readonly currentBuild: BuildInfo;
  readonly latestBuild: BuildInfo | null;
  readonly changedCommits: readonly BuildCommit[];
  readonly status: UpdateStatus;
  readonly errorMessage: string | null;
  readonly lastCheckedAt: number | null;
  readonly autoUpdateEnabled: boolean;
  readonly cardVisible: boolean;
  readonly dialogOpen: boolean;
  readonly applying: boolean;
  readonly initialized: boolean;
  initFromStorage: () => void;
  setAutoUpdateEnabled: (enabled: boolean) => void;
  checkNow: (opts?: { manual?: boolean; pathname?: string | null }) => Promise<void>;
  tryAutoReloadIfSafe: (pathname: string | null | undefined) => Promise<boolean>;
  openDialog: () => void;
  closeDialog: () => void;
  dismissCard: () => void;
  applyUpdate: (opts?: { preserveWhatsNewAfterReload?: boolean }) => Promise<void>;
}

export const useAppUpdaterStore = create<AppUpdaterStore>((set, get) => ({
  currentBuild: CLIENT_BUILD_INFO,
  latestBuild: null,
  changedCommits: CLIENT_BUILD_INFO.commits.slice(0, 6),
  status: "idle",
  errorMessage: null,
  lastCheckedAt: null,
  autoUpdateEnabled: true,
  cardVisible: false,
  dialogOpen: false,
  applying: false,
  initialized: false,

  initFromStorage: () => {
    if (get().initialized || typeof window === "undefined") return;

    const savedAuto = readStorage(UPDATE_STORAGE_KEYS.autoUpdateEnabled);
    const autoUpdateEnabled = savedAuto === null ? true : savedAuto !== "0";

    const prevBuildId = readStorage(UPDATE_STORAGE_KEYS.lastSeenBuild);
    const prevSha = readStorage(UPDATE_STORAGE_KEYS.lastSeenSha);
    const current = get().currentBuild;

    if (!prevBuildId) {
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenBuild, current.buildId);
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenSha, current.commitSha);
      set({ initialized: true, autoUpdateEnabled });
      return;
    }

    if (prevBuildId !== current.buildId) {
      const delta = extractChangedCommits(current.commits, prevSha, 6);
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenBuild, current.buildId);
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenSha, current.commitSha);
      set({
        initialized: true,
        autoUpdateEnabled,
        status: "just-updated",
        changedCommits: delta.length > 0 ? delta : current.commits.slice(0, 4),
        cardVisible: true,
      });
      return;
    }

    set({ initialized: true, autoUpdateEnabled });
  },

  setAutoUpdateEnabled: (enabled) => {
    writeStorage(UPDATE_STORAGE_KEYS.autoUpdateEnabled, enabled ? "1" : "0");
    set({ autoUpdateEnabled: enabled });
  },

  tryAutoReloadIfSafe: async (pathname) => {
    const { status, latestBuild, autoUpdateEnabled, applying } = get();
    if (applying || status !== "available" || !latestBuild) return false;

    const allowed = canAutoReloadUpdate({
      autoUpdateEnabled,
      pathname,
      hasOpenDialog: hasBlockingDialogOpen(),
      targetBuildId: latestBuild.buildId,
      alreadyReloadedTargetId: readSession(UPDATE_STORAGE_KEYS.autoReloadedTarget),
    });
    if (!allowed) return false;

    writeSession(UPDATE_STORAGE_KEYS.autoReloadedTarget, latestBuild.buildId);
    set({ cardVisible: false });
    kittyToast.info({
      title: `Đang tự cập nhật KittyBooth v${latestBuild.version}...`,
      description: `Bản #${latestBuild.shortSha} sẽ sẵn sàng sau giây lát.`,
      duration: AUTO_RELOAD_NOTICE_MS + 600,
    });

    await new Promise((resolve) => window.setTimeout(resolve, AUTO_RELOAD_NOTICE_MS));
    await get().applyUpdate({ preserveWhatsNewAfterReload: true });
    return true;
  },

  checkNow: async (opts) => {
    const manual = opts?.manual === true;
    const pathname =
      opts?.pathname ??
      (typeof window !== "undefined" ? window.location.pathname : null);
    const state = get();
    if (state.status === "checking") return;
    if (!manual && !state.autoUpdateEnabled) return;

    const previousStatus = state.status;
    set({ status: "checking", errorMessage: null });

    try {
      const res = await fetch(`/api/v1/version?t=${Date.now()}`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const payload: unknown = await res.json();
      if (!isValidBuildInfo(payload)) {
        throw new Error("Dữ liệu phiên bản không hợp lệ");
      }

      const now = Date.now();
      const current = get().currentBuild;
      if (isNewerBuild(payload, current)) {
        const delta = extractChangedCommits(payload.commits, current.commitSha, 6);
        const dismissedId = readStorage(UPDATE_STORAGE_KEYS.dismissedBuild);
        const shouldShowCard = manual || dismissedId !== payload.buildId;
        set({
          latestBuild: payload,
          changedCommits: delta.length > 0 ? delta : payload.commits.slice(0, 4),
          status: "available",
          lastCheckedAt: now,
          cardVisible: shouldShowCard,
          errorMessage: null,
        });

        if (!manual) {
          await get().tryAutoReloadIfSafe(pathname);
        }
        return;
      }

      set({
        latestBuild: payload,
        status:
          previousStatus === "just-updated" && !manual
            ? "just-updated"
            : "up-to-date",
        lastCheckedAt: now,
        errorMessage: null,
      });
    } catch (err) {
      set({
        status: manual ? "error" : previousStatus,
        lastCheckedAt: Date.now(),
        errorMessage: manual
          ? err instanceof Error
            ? `Không kiểm tra được bản mới (${err.message}).`
            : "Không kết nối được máy chủ kiểm tra bản mới."
          : null,
      });
    }
  },

  openDialog: () => set({ dialogOpen: true, cardVisible: false }),
  closeDialog: () => set({ dialogOpen: false }),

  dismissCard: () => {
    const { status, latestBuild } = get();
    if (status === "available" && latestBuild) {
      writeStorage(UPDATE_STORAGE_KEYS.dismissedBuild, latestBuild.buildId);
    }
    set({ cardVisible: false });
  },

  applyUpdate: async (opts) => {
    const { applying, latestBuild, currentBuild } = get();
    if (applying) return;
    set({ applying: true });

    if (opts?.preserveWhatsNewAfterReload) {
      // Keep currentBuild as last-seen so the freshly reloaded build opens the Nyan "Đã cập nhật" card.
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenBuild, currentBuild.buildId);
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenSha, currentBuild.commitSha);
    } else if (latestBuild) {
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenBuild, latestBuild.buildId);
      writeStorage(UPDATE_STORAGE_KEYS.lastSeenSha, latestBuild.commitSha);
    }

    await clearRuntimeCaches();
    window.location.reload();
  },
}));

/**
 * Starts the single background auto-update polling loop (mounted once in RootLayout).
 * Auto-reloads seamlessly on non-Studio routes; defers safely while user is in /studio or /admin.
 */
export function useAppUpdaterBoot(pathname: string | null): void {
  const initFromStorage = useAppUpdaterStore((s) => s.initFromStorage);
  const autoUpdateEnabled = useAppUpdaterStore((s) => s.autoUpdateEnabled);
  const status = useAppUpdaterStore((s) => s.status);

  useEffect(() => {
    initFromStorage();
  }, [initFromStorage]);

  // If an update was deferred while inside /studio, auto-apply right after leaving /studio.
  useEffect(() => {
    if (status === "available" && autoUpdateEnabled) {
      void useAppUpdaterStore.getState().tryAutoReloadIfSafe(pathname);
    }
  }, [pathname, status, autoUpdateEnabled]);

  useEffect(() => {
    if (!autoUpdateEnabled) return;

    const initialTimer = window.setTimeout(() => {
      void useAppUpdaterStore
        .getState()
        .checkNow({ manual: false, pathname: window.location.pathname });
    }, INITIAL_CHECK_DELAY_MS);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void useAppUpdaterStore
          .getState()
          .checkNow({ manual: false, pathname: window.location.pathname });
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      const last = useAppUpdaterStore.getState().lastCheckedAt ?? 0;
      if (Date.now() - last >= FOCUS_THROTTLE_MS) {
        void useAppUpdaterStore
          .getState()
          .checkNow({ manual: false, pathname: window.location.pathname });
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [autoUpdateEnabled]);
}
