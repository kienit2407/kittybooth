"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyButton } from "@/components/ui/KittyButton";
import { SkeletonImage } from "@/components/ui/SkeletonImage";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { GalleryViewItem } from "../../../hooks/useLocalGallery";
import { useStackMemoryVideo } from "../../../hooks/useStackMemoryVideo";
import { MEMORY_VIDEO_LIMIT, memoryVideoDuration, toggleMemoryPhoto } from "../../../core/stack/memory-video-timeline";

const localThumbnail = (url: string) => url.startsWith("blob:") || url.startsWith("data:image/") ? url : undefined;

interface Props { open: boolean; onOpenChange: (open: boolean) => void; items: readonly GalleryViewItem[]; }

export function StackMemoryVideoDialog({ open, onOpenChange, items }: Props) {
  const [ids, setIds] = useState<string[]>([]);
  const recap = useStackMemoryVideo();
  const { reset } = recap;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const byId = useMemo(() => new Map(items.map(item => [item.record.id, item])), [items]);
  const selected = ids.map(id => byId.get(id)).filter((item): item is GalleryViewItem => Boolean(item));
  const count = selected.length;
  const duration = Math.round(memoryVideoDuration(count) / 1000);
  const busy = recap.phase !== "idle";
  const selectedOrder = new Map(selected.map((item, i) => [item.record.id, i + 1]));
  const first = selected[0];
  const blobs = () => selected.map(item => item.record.imageBlob);

  useEffect(() => {
    if (!open) { reset(); setIds([]); }
  }, [open, reset]);

  function change(next: string[]) {
    if (busy) return;
    reset(); setIds(next);
  }
  function close(next: boolean) {
    if (!next) reset();
    onOpenChange(next);
  }
  function begin(mode: "preview" | "exporting") {
    // Choosing from the scrollable gallery may leave the player above the
    // fold on a phone. Bring the active preview into view on intentional play.
    previewRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    void recap.start(blobs(), mode);
  }
  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) video.pause();
    else { if (video.ended) video.currentTime = 0; void video.play().catch(() => {}); }
  }

  const footer = items.length ? <div className="flex w-full flex-col gap-2">
    {recap.error && <div role="alert" className="rounded-[var(--kb-radius-control)] bg-[var(--kb-danger-soft)] p-2 text-xs font-bold text-[var(--kb-danger-edge)]">{recap.error} Ảnh đã chọn vẫn được giữ lại.</div>}
    {busy ? <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-bold text-[var(--kb-ink-deep)]">{recap.phase === "loading" ? "Đang chuẩn bị ảnh…" : recap.phase === "preview" ? "Đang xem trước…" : "Đang ghép video… giữ tab này mở nhé!"} <span className="kb-tabular">{recap.progress}%</span></p>
        <div role="progressbar" aria-label="Tiến độ video" aria-valuenow={recap.progress} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-[var(--kb-paper-grid)]">
          <div className="h-full rounded-full bg-[var(--kb-strawberry)]" style={{ width: recap.progress + "%" }} />
        </div>
      </div>
      <KittyButton variant="neutral" size="sm" onClick={recap.cancel}>{recap.phase === "preview" ? "Dừng xem" : "Hủy"}</KittyButton>
    </div> : <div className="flex gap-2">
      {recap.clip ? <>
        <KittyButton className="min-h-11 flex-1" variant="neutral" size="sm" onClick={togglePlayback}>{playing ? "Tạm dừng" : "Phát lại"}</KittyButton>
        <KittyButton className="min-h-11 flex-[1.4]" size="sm" onClick={recap.download}>Tải video {recap.clip.extension.toUpperCase()}</KittyButton>
      </> : <>
        <KittyButton variant="neutral" size="sm" className="min-h-11 flex-1" disabled={!count} onClick={() => begin("preview")}>Xem trước</KittyButton>
        <KittyButton size="sm" className="min-h-11 flex-[1.4]" disabled={!count || !recap.supported} onClick={() => begin("exporting")}>Tạo video</KittyButton>
      </>}
    </div>}
    {!busy && !recap.supported && <p className="text-xs font-bold text-[var(--kb-warning-edge)]">Trình duyệt này chỉ xem trước được. Hãy dùng Chrome hoặc Safari mới để xuất video.</p>}
  </div> : undefined;

  return <KittyDialog open={open} onOpenChange={close} title="Tạo video kỷ niệm"
    description="Một cuốn nhật ký nhỏ từ những tấm ảnh của bạn."
    headerTheme="peach" className="w-[min(860px,calc(100vw-24px))]" footer={footer}>
    {!items.length ? <div className="flex flex-col items-center gap-2 py-8 text-center">
      <KittyMascot expression="camera" size={100} />
      <p className="font-black text-[var(--kb-ink-deep)]">Chưa có ảnh để làm video</p>
      <p className="max-w-xs text-xs text-[var(--kb-ink-soft)]">Chụp hoặc thêm ảnh trong Hộp kỷ niệm, rồi quay lại đây nhé.</p>
      <KittyButton variant="butter" size="sm" className="mt-2" onClick={() => close(false)}>Quay lại</KittyButton>
    </div> : <div className="grid min-w-0 gap-4 md:grid-cols-[250px_minmax(0,1fr)]">
      <section ref={previewRef} aria-label="Xem trước video" className="flex min-w-0 flex-col items-center gap-2 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <div className="relative aspect-[9/16] w-[min(38vw,170px)] overflow-hidden rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-peach-soft)] shadow-[var(--kb-shadow-soft)] md:w-full">
          <canvas ref={recap.canvasRef} width={720} height={1280} aria-label="Bản xem trước video kỷ niệm"
            className="absolute inset-0 size-full object-contain" />
          {!recap.hasPreview && !recap.clip && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--kb-peach-soft)] px-3 text-center">
            {first ? <div className="-rotate-3 rounded-lg bg-[var(--kb-surface-card)] p-1.5 pb-3 shadow-[var(--kb-shadow-soft)]">
              {/* Local gallery object URL, never an external image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={localThumbnail(first.thumbnailUrl)} alt="" className="max-h-28 max-w-full rounded object-contain md:max-h-36" />
            </div> : <KittyMascot expression="happy" size={72} />}
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">Những ngày thật đẹp</p>
            <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">Chọn ảnh để bắt đầu</p>
          </div>}
          {recap.clip && <video ref={videoRef} src={recap.clip.objectUrl} playsInline muted preload="metadata"
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
            className="absolute inset-0 size-full object-contain" aria-label="Video kỷ niệm đã tạo" />}
        </div>
        <span className="rounded-full bg-[var(--kb-butter-soft)] px-3 py-1 text-xs font-extrabold text-[var(--kb-ink-deep)]">{count ? `Khoảng ${duration} giây` : "Video dọc 9:16"}{recap.clip ? ` · ${(recap.clip.blob.size / 1048576).toFixed(1)} MB` : ""}</span>
        <p className="text-center text-[11px] text-[var(--kb-ink-soft)]">Ảnh nguyên tỷ lệ · Không âm thanh · Chỉ trên máy bạn</p>
      </section>
      <section aria-label="Chọn ảnh kỷ niệm" className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-[var(--kb-ink-deep)]">Chọn ảnh <span aria-live="polite" className="kb-tabular text-[var(--kb-strawberry-deep)]">{count}/{MEMORY_VIDEO_LIMIT}</span></h3>
          <div className="flex gap-1">
            <KittyButton variant="ghost" size="sm" disabled={busy} className="min-h-11 px-2 text-xs" onClick={() => change(items.slice(0, MEMORY_VIDEO_LIMIT).map(item => item.record.id))}>Chọn gần nhất</KittyButton>
            <KittyButton variant="ghost" size="sm" disabled={busy || !count} className="min-h-11 px-2 text-xs" onClick={() => change([])}>Bỏ chọn</KittyButton>
          </div>
        </div>
        <p className="mb-3 text-xs font-semibold text-[var(--kb-ink-soft)]">Bấm theo thứ tự muốn phát. Bỏ chọn rồi chọn lại để đưa ảnh về cuối.</p>
        {count === MEMORY_VIDEO_LIMIT && <p role="status" className="mb-2 rounded-lg bg-[var(--kb-butter-soft)] px-2 py-1 text-xs font-bold">Đủ 30 ảnh. Bỏ chọn một ảnh nếu muốn thêm ảnh khác.</p>}
        <div className="kb-scroll-contain grid max-h-[43dvh] grid-cols-3 gap-2 overflow-y-auto p-1 md:max-h-[460px] md:grid-cols-4">
          {items.map((item, index) => {
            const order = selectedOrder.get(item.record.id);
            return <button key={item.record.id} type="button" aria-pressed={Boolean(order)}
              aria-label={`Ảnh ${index + 1}: ${item.record.frameName || "Kỷ niệm"}${order ? `, thứ tự ${order}` : ""}`}
              disabled={busy || (!order && count === MEMORY_VIDEO_LIMIT)}
              onClick={() => change(toggleMemoryPhoto(selected.map(x => x.record.id), item.record.id))}
              className="relative flex aspect-[4/5] min-h-16 min-w-0 items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-1.5 shadow-[0_2px_0_var(--kb-ink-line)] transition-colors aria-pressed:border-[var(--kb-strawberry)] aria-pressed:bg-[var(--kb-strawberry-soft)] disabled:opacity-55">
              {localThumbnail(item.thumbnailUrl) && <SkeletonImage src={localThumbnail(item.thumbnailUrl)!} alt="" loading="lazy" className="size-full object-contain" />}
              {order && <span aria-hidden className="kb-tabular absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-[var(--kb-strawberry)] text-[11px] font-black text-[var(--kb-strawberry-fg)] shadow"> {order} </span>}
            </button>;
          })}
        </div>
      </section>
    </div>}
  </KittyDialog>;
}
