export type CommitCategory = "feat" | "fix" | "ui" | "other";

export interface ReleaseNote {
  readonly version: string;
  readonly date: string;
  readonly title: string;
  readonly highlights: readonly string[];
}

export interface BuildCommit {
  readonly sha: string;
  readonly shortSha: string;
  readonly date: string;
  readonly author: string;
  readonly subject: string;
  readonly body: string;
  readonly category: CommitCategory;
  readonly scope: string | null;
  readonly summary: string;
}

export interface BuildInfo {
  readonly buildId: string;
  readonly version: string;
  readonly commitSha: string;
  readonly shortSha: string;
  readonly branch: string;
  readonly commitCount: number;
  readonly builtAt: string;
  readonly repoUrl: string;
  readonly releases?: readonly ReleaseNote[];
  readonly commits: readonly BuildCommit[];
}

export type UpdateStatus =
  | "idle"
  | "checking"
  | "up-to-date"
  | "available"
  | "just-updated"
  | "error";

export interface CommitGroup {
  readonly category: CommitCategory;
  readonly label: string;
  readonly commits: readonly BuildCommit[];
}
