"use client";

import { cn } from "@/lib/utils";
import {
  formatGitTimestamp,
  groupCommitsByCategory,
} from "../core/update-logic";
import type { BuildCommit, CommitCategory } from "../core/update-types";

const CATEGORY_BADGE_CLASS: Record<CommitCategory, string> = {
  feat: "border-[var(--kb-strawberry)]/35 bg-[var(--kb-strawberry-soft)] text-[var(--kb-strawberry-deep)]",
  fix: "border-[var(--kb-peach-deep)]/40 bg-[var(--kb-peach-soft)] text-[var(--kb-ink-deep)]",
  ui: "border-[var(--kb-mint-deep)]/40 bg-[var(--kb-mint-soft)] text-[var(--kb-ink-deep)]",
  other: "border-[var(--kb-butter-deep)]/45 bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)]",
};

interface GitCommitListProps {
  commits: readonly BuildCommit[];
  repoUrl: string;
  heading: string;
}

export function GitCommitList({
  commits,
  repoUrl,
  heading,
}: GitCommitListProps) {
  const grouped = groupCommitsByCategory(commits);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-ink-deep)]">
          {heading}
        </h3>
        <span className="kb-tabular shrink-0 rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper-grid)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
          {commits.length} commit
        </span>
      </div>

      {grouped.length === 0 ? (
        <p className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] px-4 py-5 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
          Chưa có danh sách commit nào trong bản dựng này.
        </p>
      ) : (
        <div className="space-y-3">
          {grouped.map((group) => (
            <div key={group.category} className="space-y-1.5">
              <span
                className={cn(
                  "inline-flex items-center rounded-[var(--kb-radius-pill)] border px-2.5 py-0.5 text-[11px] font-extrabold",
                  CATEGORY_BADGE_CLASS[group.category],
                )}
              >
                {group.label} ({group.commits.length})
              </span>

              <ul className="space-y-1.5">
                {group.commits.map((commit) => (
                  <li
                    key={commit.sha}
                    className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 py-2 shadow-[0_2px_0_var(--kb-ink-line)]/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs leading-relaxed font-bold text-[var(--kb-ink-deep)]">
                        {commit.scope && (
                          <span className="mr-1.5 inline-block rounded-md bg-[var(--kb-paper-grid)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--kb-ink-soft)]">
                            {commit.scope}
                          </span>
                        )}
                        {commit.summary}
                      </p>
                      <a
                        href={`${repoUrl}/commit/${commit.sha}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="kb-tabular shrink-0 rounded-md border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[var(--kb-strawberry-deep)] transition-colors hover:border-[var(--kb-strawberry)]"
                      >
                        {commit.shortSha}
                      </a>
                    </div>
                    <p className="mt-1 text-[10.5px] font-semibold text-[var(--kb-ink-soft)]">
                      {commit.author} · {formatGitTimestamp(commit.date)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
