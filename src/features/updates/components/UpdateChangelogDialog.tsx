"use client";

import { AppUpdateIcon } from "@/components/icons/AppUpdateIcon";
import { GitBranchBadgeIcon } from "@/components/icons/GitBranchBadgeIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  formatGitTimestamp,
  getReleaseNoteForBuild,
} from "../core/update-logic";
import { useAppUpdaterStore } from "../hooks/useAppUpdater";
import { GitCommitList } from "./GitCommitList";

export function UpdateChangelogDialog() {
  const dialogOpen = useAppUpdaterStore((s) => s.dialogOpen);
  const closeDialog = useAppUpdaterStore((s) => s.closeDialog);
  const currentBuild = useAppUpdaterStore((s) => s.currentBuild);
  const latestBuild = useAppUpdaterStore((s) => s.latestBuild);
  const changedCommits = useAppUpdaterStore((s) => s.changedCommits);
  const status = useAppUpdaterStore((s) => s.status);
  const errorMessage = useAppUpdaterStore((s) => s.errorMessage);
  const autoUpdateEnabled = useAppUpdaterStore((s) => s.autoUpdateEnabled);
  const applying = useAppUpdaterStore((s) => s.applying);
  const setAutoUpdateEnabled = useAppUpdaterStore((s) => s.setAutoUpdateEnabled);
  const checkNow = useAppUpdaterStore((s) => s.checkNow);
  const applyUpdate = useAppUpdaterStore((s) => s.applyUpdate);

  const isAvailable = status === "available" && latestBuild !== null;
  const activeBuild = isAvailable ? latestBuild : currentBuild;
  const commitList = isAvailable ? changedCommits : activeBuild.commits;
  const releaseNote = getReleaseNoteForBuild(activeBuild);
  const builtLabel = formatGitTimestamp(activeBuild.builtAt);

  const statusText =
    status === "checking"
      ? "Đang kiểm tra bản mới từ máy chủ..."
      : isAvailable
        ? `Có bản mới #${latestBuild.shortSha} (đang dùng #${currentBuild.shortSha})`
        : status === "error"
          ? (errorMessage ?? "Không kiểm tra được lúc này.")
          : status === "up-to-date"
            ? `Đang dùng bản mới nhất (v${currentBuild.version} · #${currentBuild.shortSha})`
            : `Phiên bản hiện tại v${currentBuild.version} · #${currentBuild.shortSha}`;

  return (
    <KittyDialog
      open={dialogOpen}
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
      headerTheme="sky"
      mascotExpression={isAvailable ? "idol" : "happy"}
      title={
        isAvailable
          ? `Có bản mới v${latestBuild.version}.`
          : `KittyBooth v${currentBuild.version}.`
      }
      description={
        isAvailable
          ? "Bản cập nhật mới đã sẵn sàng cùng danh sách thay đổi từ Git."
          : "Thông tin bản dựng Git và lịch sử thay đổi gần đây."
      }
      className="w-[min(560px,calc(100vw-24px))]"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <a
            href={`${activeBuild.repoUrl}/commits/${activeBuild.branch}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--kb-radius-pill)] px-2.5 text-xs font-extrabold text-[var(--kb-strawberry-deep)] transition-colors hover:bg-[var(--kb-strawberry-soft)]/70"
          >
            <GitBranchBadgeIcon className="size-3.5" />
            <span>Xem lịch sử trên GitHub</span>
          </a>

          <div className="flex items-center gap-2">
            {isAvailable ? (
              <>
                <KittyButton variant="neutral" size="sm" onClick={closeDialog}>
                  Để sau
                </KittyButton>
                <KittyButton
                  variant="primary"
                  size="sm"
                  loading={applying}
                  onClick={() => void applyUpdate()}
                >
                  Cập nhật ngay
                </KittyButton>
              </>
            ) : (
              <KittyButton variant="butter" size="sm" onClick={closeDialog}>
                Đóng
              </KittyButton>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Nyan Pastel Git Info Bento Strip */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/75 px-3 py-2">
            <p className="text-[10px] font-extrabold text-[var(--kb-ink-soft)] uppercase">
              Phiên bản
            </p>
            <p className="kb-tabular mt-0.5 font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)]">
              v{activeBuild.version}
            </p>
          </div>

          <a
            href={
              activeBuild.commitSha !== "dev"
                ? `${activeBuild.repoUrl}/commit/${activeBuild.commitSha}`
                : activeBuild.repoUrl
            }
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-strawberry-soft)]/65 px-3 py-2 transition-colors hover:border-[var(--kb-strawberry)]"
          >
            <p className="text-[10px] font-extrabold text-[var(--kb-ink-soft)] uppercase">
              Commit Git
            </p>
            <p className="kb-tabular mt-0.5 font-mono text-xs font-extrabold text-[var(--kb-strawberry-deep)] group-hover:underline">
              #{activeBuild.shortSha}
            </p>
          </a>

          <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-mint-soft)]/75 px-3 py-2">
            <p className="text-[10px] font-extrabold text-[var(--kb-ink-soft)] uppercase">
              Nhánh
            </p>
            <p className="mt-0.5 truncate text-xs font-extrabold text-[var(--kb-ink-deep)]">
              {activeBuild.branch} · {activeBuild.commitCount}
            </p>
          </div>

          <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-lavender-soft)]/70 px-3 py-2">
            <p className="text-[10px] font-extrabold text-[var(--kb-ink-soft)] uppercase">
              Dựng lúc
            </p>
            <p className="kb-tabular mt-0.5 text-xs font-extrabold text-[var(--kb-ink-deep)]">
              {builtLabel || "Mới nhất"}
            </p>
          </div>
        </div>

        {/* Auto-Update Status & Controls */}
        <div className="rounded-[var(--kb-radius-card)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <AppUpdateIcon className="size-6 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  Tự động kiểm tra cập nhật
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-[11.5px] font-semibold",
                    status === "error"
                      ? "text-[var(--kb-danger)]"
                      : "text-[var(--kb-ink-soft)]",
                  )}
                >
                  {statusText}
                </p>
              </div>
            </div>

            {isAvailable ? (
              <KittyButton
                variant="primary"
                size="sm"
                loading={applying}
                className="rounded-[var(--kb-radius-pill)] text-xs"
                onClick={() => void applyUpdate()}
              >
                Cập nhật ngay
              </KittyButton>
            ) : (
              <KittyButton
                variant="neutral"
                size="sm"
                loading={status === "checking"}
                className="rounded-[var(--kb-radius-pill)] text-xs"
                onClick={() => void checkNow({ manual: true })}
              >
                Kiểm tra ngay
              </KittyButton>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--kb-ink-line)]/70 pt-2.5">
            <span className="text-xs font-bold text-[var(--kb-ink-soft)]">
              Tự cập nhật khi có bản mới (không làm gián đoạn lúc đang chụp)
            </span>
            <KittySwitch
              checked={autoUpdateEnabled}
              onCheckedChange={setAutoUpdateEnabled}
              ariaLabel="Bật hoặc tắt tự động cập nhật"
            />
          </div>
        </div>

        {/* Human-Friendly Vietnamese Release Highlights from CHANGELOG.md */}
        {releaseNote && (
          <div
            className="rounded-[var(--kb-radius-card)] border-[1.5px] border-[var(--kb-butter-deep)]/55 p-3.5 shadow-[0_3px_0_var(--kb-butter-soft)]"
            style={{
              background:
                "linear-gradient(135deg, var(--kb-butter-soft) 0%, var(--kb-paper) 65%, var(--kb-peach-soft) 100%)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)]">
                Có gì mới ở v{releaseNote.version}
                {releaseNote.title ? ` — ${releaseNote.title}` : ""}
              </p>
              {releaseNote.date && (
                <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)]/90 px-2 py-0.5 text-[10.5px] font-extrabold text-[var(--kb-ink-soft)]">
                  {releaseNote.date}
                </span>
              )}
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed font-semibold text-[var(--kb-ink)]">
              {releaseNote.highlights.map((line, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--kb-strawberry)]"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <GitCommitList
          commits={commitList}
          repoUrl={activeBuild.repoUrl}
          heading={
            isAvailable
              ? `Chi tiết Git (#${currentBuild.shortSha} → #${latestBuild.shortSha})`
              : "Chi tiết commit trên Git"
          }
        />
      </div>
    </KittyDialog>
  );
}
