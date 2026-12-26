import { and, eq, type SQL } from "drizzle-orm";
import { frames } from "./schema";

/** Only approved, explicitly visible frames belong to the public catalog. */
export function publicFrameVisibility(): SQL {
  return and(eq(frames.isVerified, true), eq(frames.isPublished, true))!;
}
