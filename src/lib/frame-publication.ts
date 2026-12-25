export const COMMUNITY_FRAME_PREFIX = "community_";

export function isCommunityFrame(sourceFilename: string): boolean {
  return sourceFilename.startsWith(COMMUNITY_FRAME_PREFIX);
}
