// Canvas ink values must remain stable across UI themes.
export const STAMP_COLORS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Cam phim", value: "#FF8A3D" },
  { label: "Vàng cổ điển", value: "#F6C959" },
  { label: "Trắng kem", value: "#FFFDF7" },
  { label: "Hồng dâu", value: "#EE6C7F" },
  { label: "Mực đậm", value: "#352824" },
];

export const TEXT_COLORS = [
  "#352824",
  "#FFFFFF",
  "#EE6C7F",
  "#D9465B",
  "#F6C959",
  "#4E9A7B",
  "#5B8FD4",
  "#8C74CF",
] as const;

export const PILL_BG_COLORS: ReadonlyArray<{ label: string; value: string | null }> = [
  { label: "Không nền", value: null },
  { label: "Kem bơ", value: "#FFF6D6" },
  { label: "Hồng dâu", value: "#FFE5E9" },
  { label: "Trắng sữa", value: "#FFFFFF" },
  { label: "Mực đậm", value: "#352824" },
  { label: "Xanh mint", value: "#E3F4EC" },
];
