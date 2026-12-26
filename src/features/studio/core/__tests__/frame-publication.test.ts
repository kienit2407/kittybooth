import assert from "node:assert/strict";
import test from "node:test";
import { PgDialect } from "drizzle-orm/pg-core";
import { publicFrameVisibility } from "@/lib/db/frame-visibility";
import { isCommunityFrame } from "@/lib/frame-publication";

test("community prefix is exact; legacy names are not community drafts", () => {
  assert.equal(isCommunityFrame("community_12_example.png"), true);
  assert.equal(isCommunityFrame("communityX12.png"), false);
  assert.equal(isCommunityFrame("69d9c812f05e6.png"), false);
});

test("public query requires approval AND publication for every row", () => {
  const query = new PgDialect().sqlToQuery(publicFrameVisibility());
  assert.match(query.sql, /"frames"\."is_verified" = \$1 and "frames"\."is_published" = \$2/);
  assert.deepEqual(query.params, [true, true]);
});
