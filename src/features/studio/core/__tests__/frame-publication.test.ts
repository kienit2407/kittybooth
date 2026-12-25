import assert from "node:assert/strict";
import test from "node:test";
import { PgDialect } from "drizzle-orm/pg-core";
import { publicFrameVisibility } from "@/lib/db/frame-visibility";
import { COMMUNITY_FRAME_PREFIX, isCommunityFrame } from "@/lib/frame-publication";

test("community prefix is exact; legacy names are not community drafts", () => {
  assert.equal(isCommunityFrame("community_12_example.png"), true);
  assert.equal(isCommunityFrame("communityX12.png"), false);
  assert.equal(isCommunityFrame("69d9c812f05e6.png"), false);
});

test("public query keeps legacy rows and gates community rows on verification", () => {
  const query = new PgDialect().sqlToQuery(publicFrameVisibility());
  assert.match(query.sql, /left\("frames"\."source_filename", \$1\) <> \$2 or "frames"\."is_verified" = \$3/);
  assert.deepEqual(query.params, [COMMUNITY_FRAME_PREFIX.length, COMMUNITY_FRAME_PREFIX, true]);
});
