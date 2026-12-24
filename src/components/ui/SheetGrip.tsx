"use client";

import { useRef } from "react";
import { Drawer } from "vaul";

export function SheetGrip({ expandable, expanded, onToggle }: { expandable: boolean; expanded: boolean; onToggle: () => void }) {
  const pointer = useRef({ x: 0, y: 0, moved: false });
  return (
    <Drawer.Handle
      preventCycle
      className="kb-sheet-grip"
      data-expanded={expanded ? "true" : undefined}
      aria-hidden={!expandable}
      role={expandable ? "button" : undefined}
      tabIndex={expandable ? 0 : undefined}
      aria-expanded={expandable ? expanded : undefined}
      aria-label={expandable ? (expanded ? "Thu gọn bảng chọn về nấc thấp" : "Mở rộng bảng chọn lên cao hơn") : undefined}
      onPointerDownCapture={e => { pointer.current = { x: e.clientX, y: e.clientY, moved: false }; }}
      onPointerMoveCapture={e => {
        if (Math.abs(e.clientY - pointer.current.y) > 8 || Math.abs(e.clientX - pointer.current.x) > 8) pointer.current.moved = true;
      }}
      onClick={e => {
        // Tapping the original grip still toggles; the rest of the header is drag-only.
        if (!pointer.current.moved && (e.detail === 0 || e.clientY - e.currentTarget.getBoundingClientRect().top <= 34)) onToggle();
      }}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); }
      }}
    />
  );
}
