"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/** Isolated browser print document: print media cannot remount the Studio. */
function printDocument(photoUrl: string, strip: boolean, landscape: boolean) {
  const src = photoUrl.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const width = landscape ? 6 : 4;
  const height = landscape ? 4 : 6;
  const cellWidth = strip ? 2 : width;
  const photo = `<img src="${src}" alt="">`;
  return `<!doctype html><html lang="vi" data-copies="1"><head><meta charset="utf-8">
    <title>KittyBooth · In ảnh 4×6</title><style>
    @page { size: ${width}in ${height}in; margin: 0; }
    html,body { margin: 0; padding: 0; width: ${width}in; height: ${height}in; background: white; }
    body { display: flex; align-items: center; justify-content: center; overflow: hidden; }
    img { display: block; width: ${cellWidth}in; height: ${height}in; flex: 0 0 ${cellWidth}in; object-fit: contain; }
    html[data-copies="1"] img:nth-of-type(2) { display: none; }
    </style></head><body>${strip ? photo + photo : photo}</body></html>`;
}

interface PhotoPrintShortcutProps {
  photoUrl: string;
  strip?: boolean;
  copies?: 1 | 2;
  landscape?: boolean;
}

export function PhotoPrintShortcut({ photoUrl, strip = false, copies = 1, landscape = false }: PhotoPrintShortcutProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const print = useCallback(() => {
    if (loaded && !failed) frameRef.current?.contentWindow?.print();
  }, [loaded, failed]);

  useLayoutEffect(() => {
    const root = frameRef.current?.contentDocument?.documentElement;
    if (root) root.dataset.copies = String(copies);
  }, [copies]);

  // The shortcut applies only while the photo result is open.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey &&
          !event.shiftKey && event.key.toLowerCase() === "p") {
        event.preventDefault();
        if (!event.repeat) print();
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [print]);

  async function onFrameLoad() {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!doc || !frame) return;
    doc.documentElement.dataset.copies = String(copies);
    try {
      const photos = Array.from(doc.images);
      if (photos.length !== (strip ? 2 : 1)) return;
      await Promise.all(photos.map((image) => image.decode()));
      if (frameRef.current === frame) setLoaded(true);
    } catch {
      if (frameRef.current === frame) setFailed(true);
    }
  }

  return (
    <>
      {failed ? (
        <p role="alert" className="pb-2 text-xs font-bold text-[var(--kb-danger-edge)]">Chưa tải được ảnh in. Mở lại kết quả để thử lại.</p>
      ) : (
        <button
          type="button"
          disabled={!loaded}
          onClick={print}
          className="mb-1 min-h-9 rounded-full px-3 text-[11px] font-bold text-[var(--kb-ink-soft)] hover:bg-[var(--kb-surface-card)] disabled:opacity-60"
          aria-label="In ảnh bằng Ctrl hoặc Command + P"
        >
          Ctrl / ⌘ + P để in
        </button>
      )}
      <iframe
        ref={frameRef}
        id={strip ? "kb-strip-print" : "kb-photo-print"}
        title="Trang in KittyBooth 4×6"
        aria-hidden="true"
        tabIndex={-1}
        srcDoc={printDocument(photoUrl, strip, landscape)}
        onLoad={() => void onFrameLoad()}
        style={{ width: landscape ? "6in" : "4in", height: landscape ? "4in" : "6in" }}
        className="pointer-events-none fixed -left-[10000px] top-0 border-0"
      />
    </>
  );
}
