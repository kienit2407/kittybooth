import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT, "src", "generated", "build-info.json");
const CHANGELOG_PATH = path.join(ROOT, "CHANGELOG.md");
const MAX_COMMITS = 18;
const MAX_RELEASES = 6;

function git(args) {
  try {
    return execFileSync("git", args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function normalizeRepoUrl(raw) {
  if (!raw) return "https://github.com/kienit2407/kittybooth";
  if (raw.startsWith("git@github.com:")) {
    return `https://github.com/${raw.slice("git@github.com:".length).replace(/\.git$/, "")}`;
  }
  return raw.replace(/\.git$/, "");
}

function classifyCommit(subject) {
  const match = subject.match(/^([a-zA-Z]+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/);
  if (!match) {
    return {
      category: "other",
      scope: null,
      summary: subject.trim(),
    };
  }
  const type = match[1].toLowerCase();
  const scope = match[2]?.trim() || null;
  const summary = match[4].trim();

  if (type === "feat") return { category: "feat", scope, summary };
  if (type === "fix") return { category: "fix", scope, summary };
  if (
    type === "style" ||
    type === "ui" ||
    type === "design" ||
    type === "perf" ||
    type === "refactor"
  ) {
    return { category: "ui", scope, summary };
  }
  return { category: "other", scope, summary };
}

function readChangelogReleases() {
  if (!existsSync(CHANGELOG_PATH)) return [];
  const raw = readFileSync(CHANGELOG_PATH, "utf8");
  const releases = [];
  let current = null;

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    const headingMatch = trimmed.match(
      /^##\s+v?([0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?)(?:\s*\(([^)]+)\))?(?:\s*[—–-]\s*(.+))?$/,
    );
    if (headingMatch) {
      if (current) releases.push(current);
      current = {
        version: headingMatch[1].trim(),
        date: headingMatch[2]?.trim() || "",
        title: headingMatch[3]?.trim() || "",
        highlights: [],
      };
      continue;
    }

    if (current && (trimmed.startsWith("- ") || trimmed.startsWith("* "))) {
      const bullet = trimmed.slice(2).trim();
      if (bullet) current.highlights.push(bullet);
    }
  }

  if (current) releases.push(current);
  return releases.filter((r) => r.highlights.length > 0).slice(0, MAX_RELEASES);
}

function readGitCommits() {
  const format = "%H%x1f%h%x1f%aI%x1f%an%x1f%s%x1f%b%x1e";
  const raw = git(["log", "-n", String(MAX_COMMITS), `--pretty=format:${format}`]);
  if (!raw) return [];

  return raw
    .split("\x1e")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [sha = "", shortSha = "", date = "", author = "", subject = "", body = ""] =
        entry.split("\x1f");
      const parsed = classifyCommit(subject);
      return {
        sha: sha.trim(),
        shortSha: shortSha.trim(),
        date: date.trim(),
        author: author.trim(),
        subject: subject.trim(),
        body: body.trim(),
        category: parsed.category,
        scope: parsed.scope,
        summary: parsed.summary,
      };
    })
    .filter((c) => c.sha.length > 0 && c.subject.length > 0);
}

function main() {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const pkgVersion =
    typeof pkg.version === "string" && pkg.version ? pkg.version : "0.1.0";
  const exactTag = git(["describe", "--tags", "--exact-match", "HEAD"]);
  const version = exactTag ? exactTag.replace(/^v/, "") : pkgVersion;

  const envSha = process.env.VERCEL_GIT_COMMIT_SHA?.trim() || "";
  const gitSha = git(["rev-parse", "HEAD"]);
  const commitSha = envSha || gitSha || "dev";
  const shortSha = commitSha === "dev" ? "dev" : commitSha.slice(0, 7);

  const envBranch = process.env.VERCEL_GIT_COMMIT_REF?.trim() || "";
  const gitBranch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  const branch =
    envBranch || (gitBranch && gitBranch !== "HEAD" ? gitBranch : "main");

  const commitCountRaw = git(["rev-list", "--count", "HEAD"]);
  const commitCount = Number.parseInt(commitCountRaw, 10) || 0;
  const repoUrl = normalizeRepoUrl(git(["remote", "get-url", "origin"]));
  const releases = readChangelogReleases();

  let commits = readGitCommits();
  if (commits.length === 0 && commitSha !== "dev") {
    const fallbackSubject =
      process.env.VERCEL_GIT_COMMIT_MESSAGE?.trim().split("\n")[0] ||
      `Cập nhật bản ${shortSha}`;
    const parsed = classifyCommit(fallbackSubject);
    commits = [
      {
        sha: commitSha,
        shortSha,
        date: new Date().toISOString(),
        author:
          process.env.VERCEL_GIT_COMMIT_AUTHOR_NAME?.trim() || "KittyBooth",
        subject: fallbackSubject,
        body: "",
        category: parsed.category,
        scope: parsed.scope,
        summary: parsed.summary,
      },
    ];
  }

  const builtAt = new Date().toISOString();
  const deployId = process.env.VERCEL_DEPLOYMENT_ID?.trim();
  const buildId = deployId
    ? `${version}-${shortSha}-${deployId.slice(-6)}`
    : `${version}-${shortSha}`;

  const info = {
    buildId,
    version,
    commitSha,
    shortSha,
    branch,
    commitCount: Math.max(commitCount, commits.length),
    builtAt,
    repoUrl,
    releases,
    commits,
  };

  mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(info, null, 2)}\n`, "utf8");
}

main();
