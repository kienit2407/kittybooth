import type {
  BuildCommit,
  BuildInfo,
  CommitCategory,
  CommitGroup,
  ReleaseNote,
} from "./update-types";

export const UPDATE_STORAGE_KEYS = {
  lastSeenBuild: "kb_last_seen_build",
  lastSeenSha: "kb_last_seen_sha",
  autoUpdateEnabled: "kb_auto_update_enabled",
  dismissedBuild: "kb_dismissed_update_build",
  autoReloadedTarget: "kb_auto_reloaded_target",
} as const;

/**
 * Routes where silent auto-reload must NEVER interrupt active user work.
 */
export function isProtectedUpdateRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname.startsWith("/studio") || pathname.startsWith("/admin");
}

/**
 * Pure guard deciding whether an available update can auto-reload immediately.
 */
export function canAutoReloadUpdate(params: {
  autoUpdateEnabled: boolean;
  pathname: string | null | undefined;
  hasOpenDialog: boolean;
  targetBuildId: string;
  alreadyReloadedTargetId: string | null;
}): boolean {
  if (!params.autoUpdateEnabled) return false;
  if (isProtectedUpdateRoute(params.pathname)) return false;
  if (params.hasOpenDialog) return false;
  if (!params.targetBuildId) return false;
  if (params.alreadyReloadedTargetId === params.targetBuildId) return false;
  return true;
}

const CATEGORY_ORDER: readonly CommitCategory[] = [
  "feat",
  "fix",
  "ui",
  "other",
];

const CATEGORY_LABELS: Record<CommitCategory, string> = {
  feat: "Tính năng mới",
  fix: "Sửa lỗi",
  ui: "Giao diện & tối ưu",
  other: "Cập nhật khác",
};

/**
 * Determines whether the server build differs from the currently loaded client bundle.
 */
export function isNewerBuild(server: BuildInfo, client: BuildInfo): boolean {
  if (!server.buildId || !client.buildId) return false;
  if (server.buildId !== client.buildId) return true;
  if (
    server.commitSha &&
    client.commitSha &&
    server.commitSha !== "dev" &&
    client.commitSha !== "dev" &&
    server.commitSha !== client.commitSha
  ) {
    return true;
  }
  return false;
}

/**
 * Finds the human-friendly CHANGELOG.md release entry matching `build.version`
 * (or the latest documented release as fallback).
 */
export function getReleaseNoteForBuild(
  build: BuildInfo,
  exactOnly = false,
): ReleaseNote | null {
  const list = build.releases ?? [];
  if (list.length === 0) return null;
  const exact = list.find((r) => r.version === build.version);
  if (exact) return exact;
  return exactOnly ? null : list[0] ?? null;
}

/**
 * Extracts commits added after `previousSha` (stopping once `previousSha` is reached).
 * Falls back to the newest commits when `previousSha` is outside the embedded window.
 */
export function extractChangedCommits(
  commits: readonly BuildCommit[],
  previousSha: string | null | undefined,
  fallbackLimit = 6,
): readonly BuildCommit[] {
  if (commits.length === 0) return [];
  if (!previousSha || previousSha === "dev") {
    return commits.slice(0, fallbackLimit);
  }

  const normalized = previousSha.trim().toLowerCase();
  const stopIdx = commits.findIndex(
    (c) =>
      c.sha.toLowerCase() === normalized ||
      c.shortSha.toLowerCase() === normalized.slice(0, c.shortSha.length),
  );

  if (stopIdx === 0) return [];
  if (stopIdx > 0) return commits.slice(0, stopIdx);
  return commits.slice(0, fallbackLimit);
}

/**
 * Mirrors ytm-rs's compact summary card: up to `maxItems` clean bullet lines plus remaining count.
 */
export function summarizeUpdateChanges(
  commits: readonly BuildCommit[],
  maxItems = 3,
): { items: readonly string[]; moreCount: number } {
  const clean = commits
    .map((c) => c.summary.trim() || c.subject.trim())
    .filter(Boolean);
  const items = clean.slice(0, maxItems);
  const moreCount = Math.max(0, clean.length - items.length);
  return { items, moreCount };
}

/**
 * Picks user-facing highlights for the floating card: prefers matching CHANGELOG.md highlights
 * when a new version is released, and falls back smoothly to recent Git commits for hotfixes.
 */
export function summarizeCardHighlights(
  targetBuild: BuildInfo,
  previousVersion: string | null,
  changedCommits: readonly BuildCommit[],
  maxItems = 3,
): {
  items: readonly string[];
  moreCount: number;
  source: "changelog" | "git";
} {
  const exactRelease = getReleaseNoteForBuild(targetBuild, true);
  const versionChanged =
    previousVersion === null || targetBuild.version !== previousVersion;

  if (exactRelease && exactRelease.highlights.length > 0 && versionChanged) {
    const items = exactRelease.highlights.slice(0, maxItems);
    return {
      items,
      moreCount: Math.max(0, exactRelease.highlights.length - items.length),
      source: "changelog",
    };
  }

  if (changedCommits.length > 0) {
    const summary = summarizeUpdateChanges(changedCommits, maxItems);
    return { ...summary, source: "git" };
  }

  if (exactRelease && exactRelease.highlights.length > 0) {
    const items = exactRelease.highlights.slice(0, maxItems);
    return {
      items,
      moreCount: Math.max(0, exactRelease.highlights.length - items.length),
      source: "changelog",
    };
  }

  return { items: [], moreCount: 0, source: "git" };
}

/**
 * Groups git commits by user-friendly Vietnamese category for the full changelog dialog.
 */
export function groupCommitsByCategory(
  commits: readonly BuildCommit[],
): readonly CommitGroup[] {
  const buckets = new Map<CommitCategory, BuildCommit[]>();
  for (const commit of commits) {
    const list = buckets.get(commit.category) ?? [];
    list.push(commit);
    buckets.set(commit.category, list);
  }

  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    commits: buckets.get(category) ?? [],
  })).filter((group) => group.commits.length > 0);
}

/**
 * Formats an ISO timestamp into a compact Vietnamese label (e.g., "23/12 · 14:20").
 */
export function formatGitTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${day}/${month} · ${hour}:${minute}`;
}

export function isValidBuildInfo(value: unknown): value is BuildInfo {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.buildId === "string" &&
    typeof v.version === "string" &&
    typeof v.commitSha === "string" &&
    typeof v.shortSha === "string" &&
    Array.isArray(v.commits)
  );
}
