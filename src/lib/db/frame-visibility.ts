import { eq, or, sql, type SQL } from "drizzle-orm";
import { COMMUNITY_FRAME_PREFIX } from "@/lib/frame-publication";
import { frames } from "./schema";

/** Legacy imports were published before isVerified existed. Only community drafts are hidden. */
export function publicFrameVisibility(): SQL {
  return or(
    sql`left(${frames.sourceFilename}, ${COMMUNITY_FRAME_PREFIX.length}) <> ${COMMUNITY_FRAME_PREFIX}`,
    eq(frames.isVerified, true),
  )!;
}
