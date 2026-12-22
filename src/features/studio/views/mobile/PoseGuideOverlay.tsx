"use client";

import type { PoseGuideMode } from "../../core/studio-types";

interface PoseGuideOverlayProps {
  mode: PoseGuideMode;
}

const POSE_LABELS: Record<Exclude<PoseGuideMode, "off">, string> = {
  solo: "Gợi ý 1 người: Nghiêng nhẹ cằm & thả tim",
  couple: "Gợi ý cặp đôi: Tựa vai tạo hình trái tim",
  group: "Gợi ý nhóm: Xếp tầng cao thấp thật tự nhiên",
};

export function PoseGuideOverlay({ mode }: PoseGuideOverlayProps) {
  if (mode === "off") return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between p-3">
      <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/65 px-3 py-1 text-[11px] font-extrabold text-[var(--kb-surface-card)] backdrop-blur-xs">
        {POSE_LABELS[mode]}
      </span>

      <svg
        viewBox="0 0 240 280"
        fill="none"
        aria-hidden="true"
        className="h-[74%] w-[78%] opacity-75"
      >
        {mode === "solo" && (
          <g
            stroke="var(--kb-surface-card)"
            strokeWidth="2.4"
            strokeDasharray="6 6"
            strokeLinecap="round"
          >
            <circle cx="120" cy="82" r="34" />
            <path d="M58 248C62 178 86 144 120 144C154 144 178 178 182 248" />
            <path d="M158 148L178 118M178 118L190 128" />
          </g>
        )}

        {mode === "couple" && (
          <g
            stroke="var(--kb-surface-card)"
            strokeWidth="2.3"
            strokeDasharray="6 6"
            strokeLinecap="round"
          >
            <circle cx="88" cy="92" r="28" />
            <path d="M32 252C38 186 58 152 88 152C112 152 126 176 130 220" />
            <circle cx="156" cy="86" r="29" />
            <path d="M114 252C120 184 134 148 158 148C186 148 204 184 210 252" />
          </g>
        )}

        {mode === "group" && (
          <g
            stroke="var(--kb-surface-card)"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
          >
            <circle cx="120" cy="68" r="24" />
            <path d="M84 198C88 144 102 122 120 122C138 122 152 144 156 198" />
            <circle cx="62" cy="126" r="22" />
            <path d="M22 256C28 202 42 176 64 176C86 176 98 202 102 256" />
            <circle cx="178" cy="126" r="22" />
            <path d="M138 256C142 202 154 176 176 176C198 176 212 202 218 256" />
          </g>
        )}
      </svg>

      <span className="h-1" />
    </div>
  );
}
