import assert from "node:assert/strict";
import test from "node:test";
import {
  canAutoReloadUpdate,
  extractChangedCommits,
  getReleaseNoteForBuild,
  groupCommitsByCategory,
  isNewerBuild,
  isProtectedUpdateRoute,
  summarizeCardHighlights,
  summarizeUpdateChanges,
} from "./update-logic";
import type { BuildCommit, BuildInfo } from "./update-types";

const COMMITS: readonly BuildCommit[] = [
  {
    sha: "aaaa1111aaaa1111aaaa1111aaaa1111aaaa1111",
    shortSha: "aaaa111",
    date: "2026-12-23T14:00:00+07:00",
    author: "Kien",
    subject: "feat(updates): add Nyan auto-update card",
    body: "",
    category: "feat",
    scope: "updates",
    summary: "add Nyan auto-update card",
  },
  {
    sha: "bbbb2222bbbb2222bbbb2222bbbb2222bbbb2222",
    shortSha: "bbbb222",
    date: "2026-12-23T13:30:00+07:00",
    author: "Kien",
    subject: "fix(mobile): recover audio after tab switch",
    body: "",
    category: "fix",
    scope: "mobile",
    summary: "recover audio after tab switch",
  },
  {
    sha: "cccc3333cccc3333cccc3333cccc3333cccc3333",
    shortSha: "cccc333",
    date: "2026-12-23T13:00:00+07:00",
    author: "Kien",
    subject: "style(landing): animate drifting clouds",
    body: "",
    category: "ui",
    scope: "landing",
    summary: "animate drifting clouds",
  },
  {
    sha: "dddd4444dddd4444dddd4444dddd4444dddd4444",
    shortSha: "dddd444",
    date: "2026-12-23T12:00:00+07:00",
    author: "Kien",
    subject: "refactor(fonts): bundle local woff2",
    body: "",
    category: "ui",
    scope: "fonts",
    summary: "bundle local woff2",
  },
];

const BASE_BUILD: BuildInfo = {
  buildId: "0.1.0-cccc333",
  version: "0.1.0",
  commitSha: COMMITS[2]!.sha,
  shortSha: "cccc333",
  branch: "main",
  commitCount: 12,
  builtAt: "2026-12-23T13:00:00+07:00",
  repoUrl: "https://github.com/kienit2407/kittybooth",
  commits: COMMITS.slice(2),
};

test("isNewerBuild detects buildId and commitSha changes", () => {
  assert.equal(isNewerBuild(BASE_BUILD, BASE_BUILD), false);
  assert.equal(
    isNewerBuild(
      { ...BASE_BUILD, buildId: "0.1.0-aaaa111", commitSha: COMMITS[0]!.sha },
      BASE_BUILD,
    ),
    true,
  );
});

test("extractChangedCommits stops right at previousSha", () => {
  const delta = extractChangedCommits(COMMITS, "cccc333");
  assert.equal(delta.length, 2);
  assert.equal(delta[0]!.shortSha, "aaaa111");
  assert.equal(delta[1]!.shortSha, "bbbb222");

  const none = extractChangedCommits(COMMITS, "aaaa111");
  assert.equal(none.length, 0);

  const fallback = extractChangedCommits(COMMITS, "zzzz999", 3);
  assert.equal(fallback.length, 3);
});

test("summarizeUpdateChanges caps at 3 items and reports remaining count", () => {
  const { items, moreCount } = summarizeUpdateChanges(COMMITS, 3);
  assert.deepEqual(items, [
    "add Nyan auto-update card",
    "recover audio after tab switch",
    "animate drifting clouds",
  ]);
  assert.equal(moreCount, 1);
});

test("groupCommitsByCategory groups in feat -> fix -> ui order", () => {
  const groups = groupCommitsByCategory(COMMITS);
  assert.deepEqual(
    groups.map((g) => [g.category, g.commits.length]),
    [
      ["feat", 1],
      ["fix", 1],
      ["ui", 2],
    ],
  );
});

test("summarizeCardHighlights prefers CHANGELOG highlights on version bump and falls back to git on hotfix", () => {
  const withRelease: BuildInfo = {
    ...BASE_BUILD,
    version: "0.2.0",
    releases: [
      {
        version: "0.2.0",
        date: "2026-12-23",
        title: "Mây trôi mượt",
        highlights: [
          "Thêm mây mờ trôi sinh động",
          "Thêm tự động cập nhật kiểu Nyan",
          "Sửa âm thanh iOS Safari",
          "Tối ưu cuộn mượt Lenis",
        ],
      },
    ],
  };

  assert.equal(getReleaseNoteForBuild(withRelease, true)?.title, "Mây trôi mượt");

  const fromChangelog = summarizeCardHighlights(withRelease, "0.1.0", COMMITS, 3);
  assert.equal(fromChangelog.source, "changelog");
  assert.equal(fromChangelog.moreCount, 1);
  assert.equal(fromChangelog.items[0], "Thêm mây mờ trôi sinh động");

  const fromHotfix = summarizeCardHighlights(withRelease, "0.2.0", COMMITS.slice(0, 2), 3);
  assert.equal(fromHotfix.source, "git");
  assert.equal(fromHotfix.items[0], "add Nyan auto-update card");
});

test("canAutoReloadUpdate reloads on landing/gallery, blocks /studio, /admin, open dialogs, and loops", () => {
  assert.equal(isProtectedUpdateRoute("/studio"), true);
  assert.equal(isProtectedUpdateRoute("/studio?frameId=1"), true);
  assert.equal(isProtectedUpdateRoute("/admin"), true);
  assert.equal(isProtectedUpdateRoute("/"), false);
  assert.equal(isProtectedUpdateRoute("/gallery"), false);

  const base = {
    autoUpdateEnabled: true,
    pathname: "/",
    hasOpenDialog: false,
    targetBuildId: "0.2.0-aaaa111",
    alreadyReloadedTargetId: null,
  };

  assert.equal(canAutoReloadUpdate(base), true);
  assert.equal(canAutoReloadUpdate({ ...base, pathname: "/gallery" }), true);
  assert.equal(canAutoReloadUpdate({ ...base, pathname: "/studio" }), false);
  assert.equal(canAutoReloadUpdate({ ...base, pathname: "/admin" }), false);
  assert.equal(canAutoReloadUpdate({ ...base, hasOpenDialog: true }), false);
  assert.equal(canAutoReloadUpdate({ ...base, autoUpdateEnabled: false }), false);
  assert.equal(
    canAutoReloadUpdate({ ...base, alreadyReloadedTargetId: "0.2.0-aaaa111" }),
    false,
  );
});
