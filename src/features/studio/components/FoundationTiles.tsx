import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { FrameCatalogNavIcon } from "@/components/icons/FrameCatalogNavIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";

export function FoundationTiles() {
  return (
    <section className="mt-5 grid gap-4 sm:grid-cols-3">
      <div className="group flex items-center gap-3.5 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-peach-soft)] p-4 transition-transform duration-[var(--kb-dur-ui)] hover:-translate-y-0.5">
        <FrameCatalogNavIcon
          className="h-7 w-7"
          style={{
            ["--ni-main" as string]: "var(--kb-peach-deep)",
            ["--ni-cut" as string]: "var(--kb-peach-soft)",
          }}
        />
        <div>
          <p className="text-sm font-black text-[var(--kb-ink-deep)]">
            Kho khung ảnh 249+ mẫu
          </p>
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
            Chuẩn bị đồng bộ lên R2 &amp; Neon ở Phase 2
          </p>
        </div>
      </div>

      <div className="group flex items-center gap-3.5 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-mint-soft)] p-4 transition-transform duration-[var(--kb-dur-ui)] hover:-translate-y-0.5">
        <GalleryAlbumNavIcon
          className="h-7 w-7"
          style={{
            ["--ni-main" as string]: "var(--kb-mint)",
            ["--ni-cut" as string]: "var(--kb-mint-soft)",
          }}
        />
        <div>
          <p className="text-sm font-black text-[var(--kb-ink-deep)]">
            Hệ icon 2 tầng độc bản
          </p>
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
            Rê chuột vào thẻ để xem tai mèo lắc nhẹ
          </p>
        </div>
      </div>

      <div className="group flex items-center gap-3.5 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-lavender-soft)] p-4 transition-transform duration-[var(--kb-dur-ui)] hover:-translate-y-0.5">
        <AdminShieldNavIcon
          className="h-7 w-7"
          style={{
            ["--ni-main" as string]: "var(--kb-lavender)",
            ["--ni-cut" as string]: "var(--kb-lavender-soft)",
          }}
        />
        <div>
          <p className="text-sm font-black text-[var(--kb-ink-deep)]">
            Admin Google OAuth
          </p>
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
            Whitelist email + HTTP-only cookie bảo vệ hệ thống
          </p>
        </div>
      </div>
    </section>
  );
}
