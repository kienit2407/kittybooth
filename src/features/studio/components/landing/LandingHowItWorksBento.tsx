"use client";

import Link from "next/link";
import { LandingStepDecorIcon } from "@/components/icons/LandingStepDecorIcon";
import { LandingStepPrintIcon } from "@/components/icons/LandingStepPrintIcon";
import { LandingStepShootIcon } from "@/components/icons/LandingStepShootIcon";

const STEPS = [
  {
    step: "01",
    title: "Chụp hoặc trộn ảnh (Mix Mode)",
    description:
      "Chụp tự động 3s/5s/10s với làm đẹp 60fps & đèn màn hình, hoặc tải ảnh sẵn từ máy ghép chung ngay trong cùng dải ảnh.",
    bgClass: "bg-[var(--kb-peach-soft)]",
    edgeVar: "var(--kb-peach-deep)",
    iconColor: "var(--kb-peach-deep)",
    Icon: LandingStepShootIcon,
  },
  {
    step: "02",
    title: "Chọn khung, filter & sticker",
    description:
      "Thử 14 màu filter Hàn Quốc, đổi màu pastel cho Frame Basic, thêm chữ tiếng Việt dễ thương, dán sticker kéo thả và đóng dấu ngày chụp.",
    bgClass: "bg-[var(--kb-butter-soft)]",
    edgeVar: "var(--kb-butter-deep)",
    iconColor: "var(--kb-butter-deep)",
    Icon: LandingStepDecorIcon,
  },
  {
    step: "03",
    title: "In ảnh HD, Story 9:16 & mã QR",
    description:
      "Ngắm dải ảnh trượt ra từ khe máy in ảo, lưu ngay ảnh HD sắc nét, xuất Story 9:16 đăng mạng xã hội hoặc quét mã QR 24h.",
    bgClass: "bg-[var(--kb-lavender-soft)]",
    edgeVar: "var(--kb-lavender-deep)",
    iconColor: "var(--kb-lavender-deep)",
    Icon: LandingStepPrintIcon,
  },
] as const;

const HIGHLIGHTS = [
  {
    title: "Mix Mode linh hoạt",
    detail: "Kết hợp ảnh chụp trực tiếp và ảnh tải lên trong từng ô khung.",
    bgClass: "bg-[var(--kb-strawberry-soft)]/70",
  },
  {
    title: "14 Filter Hàn Quốc",
    detail: "Pastel Peach, Milk Tea, Fuji Film, Kodak Gold... chỉnh mượt 0–100%.",
    bgClass: "bg-[var(--kb-butter-soft)]/80",
  },
  {
    title: "8 Font tiếng Việt & Sticker",
    detail: "Hiển thị tròn dấu tiếng Việt, căn lề thông minh và xóa kéo thả.",
    bgClass: "bg-[var(--kb-sky-soft)]/80",
  },
  {
    title: "Lưu riêng tư trên máy",
    detail: "Tự động lưu vào Ảnh đã chụp (IndexedDB), không cần tạo tài khoản.",
    bgClass: "bg-[var(--kb-mint-soft)]/80",
  },
] as const;

export function LandingHowItWorksBento() {
  return (
    <>
      <section className="mt-12">
        <div className="mb-4">
          <h2 className="text-xl font-black text-[var(--kb-ink-deep)] sm:text-2xl">
            3 bước tạo bộ ảnh photobooth chuẩn Hàn
          </h2>
          <p className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)] sm:text-sm">
            Mở trình duyệt là chụp ngay — không cài app, không dính logo bản quyền rườm rà
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map(({ step, title, description, bgClass, edgeVar, iconColor, Icon }) => (
            <article
              key={step}
              style={{ ["--kb-bento-edge" as string]: edgeVar }}
              className={`kb-bento-card group border-2 border-[var(--kb-ink-line)] ${bgClass} p-5`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]">
                  <Icon
                    className="h-6 w-6"
                    style={{ ["--ni-main" as string]: iconColor }}
                  />
                </div>
                <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-ink-deep)]">
                  Bước {step}
                </span>
              </div>

              <h3 className="mt-3.5 text-base font-black text-[var(--kb-ink-deep)]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed font-bold text-[var(--kb-ink-soft)]">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className={`rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] ${item.bgClass} p-4`}
          >
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              {item.title}
            </p>
            <p className="mt-1 text-xs leading-snug font-bold text-[var(--kb-ink-soft)]">
              {item.detail}
            </p>
          </div>
        ))}
      </section>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--kb-ink-line)] pt-6 text-xs font-bold text-[var(--kb-ink-soft)]">
        <p className="font-extrabold text-[var(--kb-ink-deep)]">
          KittyBooth — Photobooth pastel miễn phí trên trình duyệt
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/studio" className="hover:text-[var(--kb-strawberry-deep)]">
            Buồng chụp
          </Link>
          <Link href="/gallery" className="hover:text-[var(--kb-strawberry-deep)]">
            Ảnh đã chụp
          </Link>
          <Link href="/admin" className="hover:text-[var(--kb-strawberry-deep)]">
            Quản trị
          </Link>
        </div>
      </footer>
    </>
  );
}
