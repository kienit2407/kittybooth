"use client";

import "@/components/ui/overlay-motion.css";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import * as Popover from "@radix-ui/react-popover";
import { StackAlbumMenuIcon } from "@/components/icons/StackAlbumMenuIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { StackPushpinArtwork } from "@/components/icons/StackPushpinArtwork";
import { StackTiltIcon } from "@/components/icons/StackTiltIcon";
import { StackBackgroundIcon } from "@/components/icons/StackBackgroundIcon";
import type { GalleryCaptureRecord } from "../../../core/gallery-db";
import { selectBoardIds, STACK_BOARD_LIMIT, STACK_IMPORT_PREFIX } from "../../../core/stack/stack-album";
import { useStackAlbum } from "../../../hooks/useStackAlbum";
import { useStackMotion } from "../../../hooks/useStackMotion";
import { useStackBoard } from "../../../hooks/useStackBoard";
import { useStackBackdrop } from "../../../hooks/useStackBackdrop";
import type { GalleryViewItem } from "../../../hooks/useLocalGallery";
import { StackBackdropPicker } from "./StackBackdropPicker";
import { StackAlbumDialog } from "./StackAlbumDialog";
import { StackImportedPhotoDialog } from "./StackImportedPhotoDialog";
import "./gallery-stack.css";

const StackMemoryVideoDialog = dynamic(() => import("./StackMemoryVideoDialog").then(mod => mod.StackMemoryVideoDialog), {
  ssr: false,
  loading: () => <div role="status" className="stack-note">Đang mở video kỷ niệm...</div>,
});

interface Props { items: readonly GalleryViewItem[]; onOpen: (record: GalleryCaptureRecord) => void; }

function StackPage({ items, onOpen }: Props) {
  const mobile = window.innerWidth < 640;
  const collection = useStackAlbum();
  const [menuOpen, setMenuOpen] = useState(false);
  const [albumMode, setAlbumMode] = useState<"arrange" | "import" | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [importedRecord, setImportedRecord] = useState<GalleryCaptureRecord | null>(null);
  const allItems = useMemo(() => [...items, ...collection.importedItems], [items, collection.importedItems]);
  const videoItems = useMemo(() => videoOpen ? [...allItems].sort((a, b) => b.record.createdAt - a.record.createdAt) : [], [allItems, videoOpen]);
  const selectedIds = useMemo(() => selectBoardIds(collection.album, items.map(x => x.record.id)), [collection.album, items]);
  const visible = useMemo(() => {
    if (collection.loading) return [];
    const byId = new Map(allItems.map(item => [item.record.id, item]));
    return selectedIds.map(id => byId.get(id)).filter((item): item is GalleryViewItem => Boolean(item));
  }, [allItems, selectedIds, collection.loading]);
  const ids = collection.loading || collection.error ? null : allItems.map(x => x.record.id);
  const specs = useMemo(() => visible.map(({ record }) => ({
    id: record.id, ratio: record.width / Math.max(1, record.height),
  })), [visible]);
  const state = useStackBoard(specs, ids);
  const motion = useStackMotion(state.physics);
  const background = useStackBackdrop();
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const canTilt = typeof window !== "undefined" && (navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches);
  const resume = () => { if (state.paused) state.setPaused(false); };

  function openPhoto(record: GalleryCaptureRecord) {
    if (record.id.startsWith(STACK_IMPORT_PREFIX)) setImportedRecord(record);
    else onOpen(record);
  }

  function openAlbum(mode: "arrange" | "import") {
    setMenuOpen(false); setAlbumMode(mode);
  }

  return <section aria-label="Hộp kỷ niệm" className="stack-shell mt-3 mb-8 sm:mt-5">
    <div className="stack-header">
      <div>
        <h2>Hộp kỷ niệm</h2>
        <p className="hidden sm:block">Những tấm ảnh bé xíu, những kỷ niệm thật to.</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="stack-counter" aria-label={`${visible.length}/${STACK_BOARD_LIMIT} ảnh trên bảng`}>{visible.length}/{STACK_BOARD_LIMIT} ảnh<span className="hidden sm:inline"> trên bảng</span></span>
        <KittyButton variant="neutral" size="sm" aria-label="Đổi nền" aria-haspopup="dialog"
          className="size-11 min-h-11 shrink-0 gap-0 p-0" onClick={() => setBackgroundOpen(true)}
          leftIcon={<StackBackgroundIcon className="size-6" />} />
        <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Popover.Trigger asChild>
            <KittyButton variant="neutral" size="sm" aria-label="Quản lý hộp kỷ niệm" aria-haspopup="dialog"
              className="size-11 min-h-11 shrink-0 gap-0 p-0" disabled={collection.loading || Boolean(collection.error)}
              leftIcon={<StackAlbumMenuIcon />} />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content align="end" sideOffset={8}
              onCloseAutoFocus={event => { if (albumMode || videoOpen) event.preventDefault(); }}
              className="z-[var(--z-popover)] grid w-[230px] gap-1 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2 shadow-[var(--kb-shadow-card)] kb-popover-motion outline-none">
              <button type="button" onClick={() => openAlbum("arrange")} className="min-h-11 rounded-[var(--kb-radius-control)] px-3 text-left text-sm font-extrabold hover:bg-[var(--kb-paper-grid)]">Sắp xếp hộp kỷ niệm</button>
              <button type="button" onClick={() => openAlbum("import")} className="min-h-11 rounded-[var(--kb-radius-control)] px-3 text-left text-sm font-extrabold hover:bg-[var(--kb-paper-grid)]">Thêm ảnh riêng</button>
              <button type="button" disabled={allItems.length === 0}
                onPointerEnter={() => { void import("./StackMemoryVideoDialog"); }}
                onFocus={() => { void import("./StackMemoryVideoDialog"); }}
                onClick={() => { setMenuOpen(false); setVideoOpen(true); }}
                className="min-h-11 rounded-[var(--kb-radius-control)] px-3 text-left text-sm font-extrabold hover:bg-[var(--kb-paper-grid)] disabled:opacity-50">Tạo video kỷ niệm</button>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>
    </div>
    <div className="stack-board-frame">
      <div className="stack-board" ref={state.board} data-testid="stack-board" data-backdrop={background.backdrop}
        data-lenis-prevent
        aria-label="Bảng ảnh tương tác"
        style={background.backdrop === "custom" && background.url ? {
          backgroundImage: `url("${background.url}")`, backgroundSize: "cover",
        } : undefined}>
        <div className="stack-board-flourish" aria-hidden="true">
          <span className="stack-washi stack-washi-left" /><span className="stack-washi stack-washi-right" />
        </div>
        {collection.loading && <div className="absolute inset-0 grid place-items-center"><span className="stack-load-label">Đang mở hộp kỷ niệm...</span></div>}
        {!collection.loading && visible.length === 0 && <div className="absolute inset-0 grid place-content-center gap-3 p-5 text-center">
          <p className="font-extrabold text-[var(--kb-ink-deep)]">Hộp kỷ niệm còn trống</p>
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">Chọn ảnh đã chụp hoặc thêm ảnh từ máy của bạn.</p>
          <KittyButton variant="butter" disabled={Boolean(collection.error)} onClick={() => openAlbum("arrange")}>Chọn ảnh</KittyButton>
        </div>}
        {visible.map(({ record, thumbnailUrl }) => <button
          ref={el => { if (el) state.elements.current.set(record.id, el); else state.elements.current.delete(record.id); }}
          key={record.id} type="button" className="stack-photo" data-photo-id={record.id}
          data-pinned={state.pinned.has(record.id)} data-selected={state.selected === record.id}
          aria-label={`${record.frameName}${state.pinned.has(record.id) ? ", đã ghim" : ""}. Chạm để xem ảnh, giữ để ghim hoặc bỏ ghim`}
          onPointerDown={e => state.down(record.id, e)}
          onContextMenu={e => { if (mobile) e.preventDefault(); }}
          onClick={e => { if (state.consumeTap(record.id, e.detail)) openPhoto(record); }}
          onPointerMove={state.move}
          onPointerUp={e => state.up(e)}
          onPointerCancel={e => state.up(e, true)}
          onLostPointerCapture={e => state.up(e, true)}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (e.key === "Enter") openPhoto(record);
              else { state.setSelected(record.id); state.togglePin(record.id); }
            } else if (e.key.startsWith("Arrow")) {
              e.preventDefault(); resume();
              state.physics.current?.nudge(record.id, Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"),
                Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp"));
            }
          }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumbnailUrl} alt="" draggable={false} />
          {state.pinned.has(record.id) && <StackPushpinArtwork className="stack-pin" />}
        </button>)}
        {background.loading && background.backdrop === "custom" && <span className="stack-load-label">Đang mở nền đã lưu...</span>}
      </div>
    </div>
    {(canTilt || motion.status !== "off" || state.paused || state.storageError || background.error || collection.error) && <div className="stack-control-tray">
      {canTilt && <div className="flex flex-wrap justify-center gap-2">
        <KittyButton variant={motion.active ? "butter" : "neutral"} size="sm"
          className="min-h-11" aria-pressed={motion.active} onClick={() => { resume(); void motion.toggle(); }}
          leftIcon={<StackTiltIcon className="size-5" />}>{motion.active ? "Tắt nghiêng" : "Bật nghiêng"}</KittyButton>
        {motion.status === "on" && <KittyButton variant="ghost" size="sm" onClick={motion.calibrate}>Cân lại hướng</KittyButton>}
      </div>}
      {motion.status === "waiting" && <p role="status" className="stack-note">Đang chờ cảm biến. Hãy nghiêng nhẹ điện thoại.</p>}
      {(motion.status === "denied" || motion.status === "unavailable") && <p role="status" className="stack-note">
        Không truy cập được cảm biến. Bạn vẫn có thể kéo, hất ảnh; hãy kiểm tra quyền cảm biến trong trình duyệt.</p>}
      {state.paused && <p role="status" className="stack-note">Thiết bị đang bật giảm chuyển động. <button type="button" onClick={resume}>Bật chuyển động</button></p>}
      {(state.storageError || background.error) && <p role="alert" className="stack-note stack-error">
        {background.error || "Không lưu được vị trí ảnh. Kiểm tra bộ nhớ trình duyệt."}
        {state.storageError && <button type="button" onClick={state.persist}>Thử lưu lại</button>}</p>}
      {collection.error && <p role="alert" className="stack-note stack-error">{collection.error} <button type="button" onClick={() => void collection.reload()}>Thử lại</button></p>}
    </div>}
    <StackBackdropPicker open={backgroundOpen} onOpenChange={setBackgroundOpen} state={background} />
    {albumMode && <StackAlbumDialog mode={albumMode} onClose={() => setAlbumMode(null)}
      selectedIds={selectedIds} galleryItems={items} importedItems={collection.importedItems}
      saving={collection.saving} error={collection.error}
      onSave={async album => { state.persist(); const ok = await collection.save(album); if (ok) state.setSelected(null); return ok; }} />}
    {videoOpen && <StackMemoryVideoDialog open onOpenChange={setVideoOpen} items={videoItems} />}
    <StackImportedPhotoDialog record={importedRecord} onClose={() => setImportedRecord(null)} />
  </section>;
}

export function GalleryStack(props: Props) {
  return <KittyErrorBoundary fallbackTitle="Không mở được Hộp kỷ niệm"><StackPage {...props} /></KittyErrorBoundary>;
}
