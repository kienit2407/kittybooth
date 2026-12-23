"use client";

import { useEffect, useMemo, useState } from "react";
import {
  normalizePoseCategory,
  resolveStudioPoses,
  type ResolvedStudioPoses,
  type StudioPoseItem,
} from "../core/pose-catalog";
import type { PoseGuideMode } from "../core/studio-types";

interface ApiPoseRow {
  id: number | string;
  title: string;
  category: string;
  imageUrl: string;
  sortOrder?: number;
}

let cachedRemotePoses: readonly StudioPoseItem[] | null = null;
let inflightRequest: Promise<readonly StudioPoseItem[]> | null = null;

async function fetchRemotePoses(): Promise<readonly StudioPoseItem[]> {
  if (cachedRemotePoses !== null) return cachedRemotePoses;
  if (!inflightRequest) {
    inflightRequest = fetch("/api/v1/poses", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return [];
        const json = (await res.json()) as { data?: ApiPoseRow[] };
        const rows = Array.isArray(json.data) ? json.data : [];
        return rows
          .filter((row) => typeof row.imageUrl === "string" && row.imageUrl.length > 0)
          .map((row, idx) => ({
            id: String(row.id),
            title: row.title || "Dáng chụp mẫu",
            category: normalizePoseCategory(row.category),
            imageUrl: row.imageUrl,
            sortOrder: typeof row.sortOrder === "number" ? row.sortOrder : idx,
          }));
      })
      .catch(() => [])
      .then((items) => {
        cachedRemotePoses = items;
        inflightRequest = null;
        return items;
      });
  }
  return inflightRequest;
}

export function useStudioPoses(mode: PoseGuideMode): ResolvedStudioPoses & {
  readonly loading: boolean;
} {
  const [remotePoses, setRemotePoses] = useState<readonly StudioPoseItem[] | null>(
    () => cachedRemotePoses,
  );
  const [loading, setLoading] = useState(cachedRemotePoses === null);

  useEffect(() => {
    let alive = true;
    void fetchRemotePoses().then((items) => {
      if (!alive) return;
      setRemotePoses(items);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const resolved = useMemo(
    () => resolveStudioPoses(remotePoses, mode),
    [remotePoses, mode],
  );

  return { ...resolved, loading };
}
