import { z } from "zod";

export const frameSlotSchema = z.object({
  index: z.number().int().min(0),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  w: z.number().gt(0).max(1),
  h: z.number().gt(0).max(1),
  rotation: z.number().min(-180).max(180).default(0),
});

export type FrameSlot = z.infer<typeof frameSlotSchema>;
