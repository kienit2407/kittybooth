"use client";

import type { CSSProperties } from "react";
import { getShotPreviewUrl } from "../../core/studio-types";
import type { Booth } from "../../hooks/useCaptureBooth";

export function FilmSlot({booth: b, index, style}: { booth: Booth; index: number; style?: CSSProperties }) {
  const shot = b.store.shots.find(s => s.slotIndex === index);
  const active = !b.full && b.slot === index;
  return (
    <button onClick={() => b.selectSlot(index)} disabled={b.locked} aria-pressed={active}
      aria-label={shot ? "Chụp lại tấm " + (index+1) : "Thêm ảnh vào ô " + (index+1)}
      className="booth-slot" style={style}>
      {shot ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={getShotPreviewUrl(shot)} alt="" className="size-full object-cover"/>
      ) : <span>{index + 1}</span>}
    </button>
  );
}
