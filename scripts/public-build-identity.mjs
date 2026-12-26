// Keep the already deployed public ID intact so existing browser bundles do not
// mistake the first admin-only deployment for a public upgrade.
const LIVE_BASELINE = {
  buildId: "0.2.0-4a6fa1f-mpRBX1",
  version: "0.2.0",
  commitSha: "4a6fa1fb71e0580781722c926a29ba4033264daa",
  shortSha: "4a6fa1f",
  builtAt: "2026-12-26T15:53:00.440Z",
};

export function isAdminOnlyCommit(subject) {
  return /^[a-z]+\(admin\)!?:/i.test(subject);
}

export function getPublicBuildIdentity({ latestPublicCommit, version, deploymentSha }) {
  if (!latestPublicCommit) {
    if (deploymentSha === "dev") {
      return { buildId: `${version}-dev`, version, commitSha: "dev", shortSha: "dev", builtAt: new Date().toISOString() };
    }
    // Never announce a false rollback or internal release when a shallow checkout
    // omits the previous public commit. Fetch more history before deploying.
    throw new Error("No public commit in Git history; fetch a deeper history before building.");
  }
  if (latestPublicCommit.sha === LIVE_BASELINE.commitSha && version === LIVE_BASELINE.version) {
    return { ...LIVE_BASELINE };
  }
  return {
    buildId: `${version}-${latestPublicCommit.shortSha}`,
    version,
    commitSha: latestPublicCommit.sha,
    shortSha: latestPublicCommit.shortSha,
    builtAt: latestPublicCommit.date,
  };
}
