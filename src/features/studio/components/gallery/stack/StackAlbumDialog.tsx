"use client";

import { useEffect, useRef, useState } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { SkeletonImage } from "@/components/ui/SkeletonImage";
import { cn } from "@/lib/utils";
import type { GalleryViewItem } from "../../../hooks/useLocalGallery";
import { STACK_BOARD_LIMIT, cleanSelection, toggleBoardPhoto, type StackAlbum } from "../../../core/stack/stack-album";

interface Props {
  mode: "arrange" | "import";
  onClose: () => void;
  selectedIds: readonly string[];
  galleryItems: readonly GalleryViewItem[];
  importedItems: readonly GalleryViewItem[];
  saving: boolean;
  error: string | null;
  onSave: (album: StackAlbum) => Promise<boolean>;
}

export function StackAlbumDialog({ mode, onClose, selectedIds, galleryItems, importedItems, saving, error, onSave }: Props) {
  const [selected, setSelected] = useState(() => [...selectedIds]);
  const [staged, setStaged] = useState<GalleryViewItem[]>([]);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const stagedRef = useRef<GalleryViewItem[]>([]);
  const live = useRef(true);
  const pending = useRef(false);
  const privateItems = [...importedItems, ...staged];
  const all = [...galleryItems, ...privateItems];
  const checked = cleanSelection(selected, all.map(item => item.record.id));
  const busy = importing || saving;

  useEffect(() => {
    live.current = true;
    return () => { live.current = false; stagedRef.current.forEach(item => URL.revokeObjectURL(item.thumbnailUrl)); };
  }, []);

  async function importFiles(files: File[]) {
    if (!files.length || pending.current || saving) return;
    if (files.length > 30) { setImportError("Chọn tối đa 30 ảnh mỗi lần để thiết bị xử lý ổn định."); return; }
    pending.current = true; setImporting(true); setImportError(null); setMessage(null);
    const added: GalleryViewItem[] = [];
    let failures = 0;
    try {
      const { importStackPhoto } = await import("../../../core/stack/stack-import");
      for (const file of files) {
        try {
          const record = await importStackPhoto(file);
          if (!live.current) return;
          const item = { record, thumbnailUrl: URL.createObjectURL(record.thumbnailBlob) };
          stagedRef.current.push(item); added.push(item);
        } catch { failures++; }
      }
      if (!live.current) return;
      setStaged([...stagedRef.current]);
      setSelected(prev => added.reduce((ids, item) => toggleBoardPhoto(ids, item.record.id), [...prev]));
      if (added.length) setMessage(`Đã thêm ${added.length} ảnh vào danh sách riêng. Bỏ chọn ảnh cũ nếu muốn thay ảnh trên bảng.`);
      if (failures) setImportError(`${failures} ảnh không đọc được hoặc vượt quá 20 MB. Thử chọn JPG, PNG hoặc WebP.`);
    } catch { if (live.current) setImportError("Chưa thể chuẩn bị ảnh. Thử lại nhé."); }
    finally { pending.current = false; if (live.current) setImporting(false); }
  }

  function toggle(id: string) {
    setMessage(null);
    if (!checked.includes(id) && checked.length >= STACK_BOARD_LIMIT) {
      setMessage("Bảng đã đủ 12 ảnh. Bỏ chọn một ảnh để thay thế.");
      return;
    }
    setSelected(toggleBoardPhoto(checked, id));
  }

  async function save() {
    if (busy) return;
    if (await onSave({ selectedIds: checked, imports: privateItems.map(x => x.record) })) onClose();
  }

  function tiles(items: readonly GalleryViewItem[]) {
    return <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {items.map(({ record, thumbnailUrl }) => {
        const active = checked.includes(record.id);
        return <button type="button" key={record.id} aria-pressed={active} aria-label={record.frameName}
          disabled={busy} onClick={() => toggle(record.id)}
          className={cn("relative min-w-0 overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper)] p-1 text-left transition-colors", active ? "border-[var(--kb-strawberry)] ring-1 ring-[var(--kb-strawberry-soft)]" : "border-[var(--kb-ink-line)]")}>
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] bg-[var(--kb-paper-grid)]">
            <SkeletonImage src={thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
            {active && <span aria-hidden="true" className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-[var(--kb-strawberry)] text-[11px] font-black text-[var(--kb-strawberry-fg)]">{checked.indexOf(record.id) + 1}</span>}
          </div>
          <span className="block truncate px-0.5 py-1 text-[10px] font-bold text-[var(--kb-ink-soft)]">{record.frameName}</span>
        </button>;
      })}
    </div>;
  }

  return <KittyDialog open onOpenChange={open => { if (!open && !busy) onClose(); }} closeDisabled={busy}
    title={mode === "import" ? "Thêm ảnh riêng" : "Sắp xếp hộp kỷ niệm"}
    description="Chọn hoặc bỏ chọn ảnh trên bảng. Ảnh gốc trong thư viện không bị xóa."
    headerTheme="peach" className="w-[min(600px,calc(100vw-24px))] max-h-[90dvh]"
    footer={<><KittyButton variant="neutral" disabled={busy} onClick={onClose}>Hủy</KittyButton>
      <KittyButton loading={saving} disabled={importing} onClick={() => void save()}>Lưu hộp ({checked.length}/12)</KittyButton></>}>
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-[var(--kb-radius-control)] bg-[var(--kb-paper-grid)] px-3 py-2.5">
        <span className="text-sm font-extrabold">Đã chọn {checked.length}/12 ảnh</span>
        <button type="button" disabled={busy || checked.length === 0} className="min-h-11 px-2 text-xs font-bold text-[var(--kb-ink-soft)] disabled:opacity-50" onClick={() => setSelected([])}>Bỏ chọn hết</button>
      </div>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
        aria-label="Chọn ảnh riêng từ máy" className="sr-only" tabIndex={-1}
        onChange={e => { const files = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = ""; void importFiles(files); }} />
      <KittyButton variant="neutral" className="w-full" loading={importing} disabled={saving} onClick={() => input.current?.click()}>
        {importing ? "Đang chuẩn bị ảnh…" : "+ Chọn ảnh riêng từ máy"}
      </KittyButton>
      <p className="text-xs text-center font-bold text-[var(--kb-ink-soft)]">Ảnh riêng chỉ lưu trên thiết bị, không tải lên máy chủ.</p>
      {message && <p role="status" className="text-xs font-bold text-[var(--kb-ink)]">{message}</p>}
      {(importError || error) && <p role="alert" className="text-xs font-bold text-[var(--kb-danger-edge)]">{importError || error}</p>}
      {privateItems.length > 0 && <section className="space-y-2"><h3 className="text-sm font-extrabold">Ảnh riêng ({privateItems.length})</h3>{tiles(privateItems)}</section>}
      <section className="space-y-2"><h3 className="text-sm font-extrabold">Ảnh đã chụp ({galleryItems.length})</h3>
        {galleryItems.length ? tiles(galleryItems) : <p className="rounded-[var(--kb-radius-control)] bg-[var(--kb-paper-grid)] p-4 text-center text-xs font-bold text-[var(--kb-ink-soft)]">Chưa có ảnh đã chụp. Bạn có thể thêm ảnh riêng.</p>}
      </section>
    </div>
  </KittyDialog>;
}
