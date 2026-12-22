"use client";

import { useState } from "react";
import { HealthPulseIcon } from "@/components/icons/HealthPulseIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { MascotExpression } from "@/components/ui/KittyMascot";
import { kittyToast } from "@/components/ui/KittyToast";

const EXPRESSIONS: { id: MascotExpression; label: string }[] = [
  { id: "happy", label: "Vui vẻ" },
  { id: "camera", label: "Chụp ảnh" },
  { id: "peek", label: "Ló đầu" },
  { id: "sleepy", label: "Buồn ngủ" },
  { id: "oops", label: "Bối rối" },
  { id: "offline", label: "Mất mạng" },
];

type HealthState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; dbMs: number; r2Ms: number }
  | { status: "error"; message: string };

interface FoundationStatusCardProps {
  expression: MascotExpression;
  onSelectExpression: (expression: MascotExpression) => void;
}

export function FoundationStatusCard({
  expression,
  onSelectExpression,
}: FoundationStatusCardProps) {
  const [health, setHealth] = useState<HealthState>({ status: "idle" });

  async function checkHealth() {
    setHealth({ status: "loading" });
    try {
      const res = await fetch("/api/v1/health", { cache: "no-store" });
      const data = (await res.json()) as {
        checks?: {
          database?: { ok: boolean; latencyMs?: number };
          storage?: { ok: boolean; latencyMs?: number };
        };
      };

      if (res.ok && data.checks?.database?.ok && data.checks?.storage?.ok) {
        const dbMs = data.checks.database.latencyMs ?? 0;
        const r2Ms = data.checks.storage.latencyMs ?? 0;
        setHealth({ status: "ok", dbMs, r2Ms });
        kittyToast.success({
          id: "health-check",
          title: "Hệ thống sẵn sàng",
          description: `Neon DB (${dbMs}ms) và Cloudflare R2 (${r2Ms}ms) đang hoạt động ổn định.`,
        });
      } else {
        setHealth({
          status: "error",
          message: "Một dịch vụ hạ tầng chưa phản hồi bình thường.",
        });
        kittyToast.error({
          id: "health-check",
          title: "Hạ tầng gặp sự cố",
          description: "Kiểm tra lại kết nối Neon DB hoặc Cloudflare R2.",
        });
      }
    } catch {
      setHealth({
        status: "error",
        message: "Không thể gọi endpoint /api/v1/health.",
      });
    }
  }

  return (
    <div className="flex flex-col justify-between rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio)] p-6 shadow-[var(--kb-shadow-soft)] md:col-span-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-black text-[var(--kb-ink-deep)]">
            Biểu cảm KittyMascot
          </h2>
          <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-mint-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--kb-mint-deep)]">
            100% SVG
          </span>
        </div>
        <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
          Bề mặt Studio kem sáng dịu giữ trung thực màu ảnh &amp; filter.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {EXPRESSIONS.map((item) => {
            const active = expression === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectExpression(item.id)}
                className={`min-h-10 cursor-pointer rounded-[var(--kb-radius-control)] border px-2.5 text-xs font-extrabold transition-all ${
                  active
                    ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--kb-ink-line)] pt-4">
        <KittyButton
          variant="butter"
          size="sm"
          loading={health.status === "loading"}
          leftIcon={<HealthPulseIcon className="h-4 w-4" />}
          onClick={checkHealth}
        >
          Kiểm tra Neon + R2
        </KittyButton>

        <KittyButton
          variant="neutral"
          size="sm"
          onClick={() =>
            kittyToast.warning({
              id: "toast-warning-demo",
              title: "Thông báo KittyToast",
              description: "Dùng Sonner unstyled + skin 3D KittyBooth.",
            })
          }
        >
          Thử Toast
        </KittyButton>
      </div>

      {health.status === "ok" && (
        <p className="kb-tabular mt-3 rounded-[var(--kb-radius-control)] bg-[var(--kb-success-soft)] px-3 py-2 text-xs font-extrabold text-[var(--kb-success)]">
          Neon DB: OK ({health.dbMs}ms) • Cloudflare R2: OK ({health.r2Ms}ms)
        </p>
      )}
      {health.status === "error" && (
        <p className="mt-3 rounded-[var(--kb-radius-control)] bg-[var(--kb-danger-soft)] px-3 py-2 text-xs font-extrabold text-[var(--kb-danger)]">
          {health.message}
        </p>
      )}
    </div>
  );
}
