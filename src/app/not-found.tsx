import Link from "next/link";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[var(--kb-paper)] px-6 py-12 text-center">
      <div className="w-full max-w-md rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-8 shadow-[var(--kb-shadow-bento)]">
        <div className="mx-auto flex justify-center">
          <KittyMascot
            expression="oops"
            size={124}
            label="Mèo KittyBooth bối rối vì không tìm thấy trang"
          />
        </div>

        <p className="kb-tabular mt-4 inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry-soft)] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[var(--kb-strawberry-deep)] uppercase">
          Lỗi 404
        </p>

        <h1 className="mt-3 text-2xl font-black text-[var(--kb-ink-deep)]">
          Ủa, buồng chụp này đi lạc rồi!
        </h1>

        <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft)]">
          Đường dẫn bạn mở không tồn tại hoặc đã được di chuyển. Quay lại trang
          chủ để bắt đầu chụp ảnh siêu xinh nhé.
        </p>

        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-control)] bg-[var(--kb-strawberry)] px-5 text-[15px] font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-[transform,box-shadow] duration-[var(--kb-dur-fast)] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)]"
          >
            <ReturnHomeIcon />
            <span>Về trang chủ KittyBooth</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
