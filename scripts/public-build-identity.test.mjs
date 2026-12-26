import assert from "node:assert/strict";
import test from "node:test";
import { getPublicBuildIdentity, isAdminOnlyCommit } from "./public-build-identity.mjs";

const publicCommit = {
  sha: "4a6fa1fb71e0580781722c926a29ba4033264daa",
  shortSha: "4a6fa1f",
  date: "2026-12-25T03:44:00Z",
  subject: "fix(catalog): preload next page",
};
const admin = { sha: "aaaaaaaa", subject: "fix(admin): sharpen previews" };
const nextPublic = { sha: "bbbbbbbb", shortSha: "bbbbbbb", subject: "fix(studio): improve capture", date: "2026-12-25T05:00:00Z" };
function build(commits) {
  return getPublicBuildIdentity({
    latestPublicCommit: commits.find((c) => !isAdminOnlyCommit(c.subject)),
    version: "0.2.0",
    deploymentSha: commits[0].sha,
  });
}
test("first admin deployment keeps EXACT production ID and SHA for legacy open tabs", () => {
  const before = build([publicCommit]);
  const after = build([admin, publicCommit]);
  assert.equal(after.buildId, "0.2.0-4a6fa1f-mpRBX1");
  assert.deepEqual(before, after);
});
test("public release notifies; later admin-only commits and redeploys stay silent", () => {
  const before = build([publicCommit]);
  const after = build([nextPublic, admin, publicCommit]);
  assert.notEqual(before.buildId, after.buildId);
  assert.notEqual(before.commitSha, after.commitSha);
  assert.deepEqual(build([admin, nextPublic, publicCommit]), after);
});
test("only exact admin scope is silent, mixed/public changes notify", () => {
  assert.equal(isAdminOnlyCommit("feat(admin): dashboard"), true);
  assert.equal(isAdminOnlyCommit("fix(admin)!: refactor"), true);
  for (const subject of ["fix(catalog): gated admin publication", "fix(admin,studio): both", "fix: admin and studio", "Merge branch"]) {
    assert.equal(isAdminOnlyCommit(subject), false);
  }
});
test("missing public history fails safely, not a false public upgrade", () => {
  assert.throws(() => build([admin]), /No public commit/);
});
