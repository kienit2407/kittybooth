import { NextResponse, type NextRequest } from "next/server";
import { completeDirectTempExport, directRequestSchema, prepareDirectTempExport } from "@/lib/exports/direct-temp-export";
import { checkTempExportRateLimit, extractClientIp } from "@/lib/exports/temp-export-guard";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const data = directRequestSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return NextResponse.json({ error: "Yêu cầu không hợp lệ. Chỉ hỗ trợ PNG tối đa 12MB." }, { status: 400 });
  const ip = extractClientIp(request.headers);
  const rate = data.data.action === "prepare"
    ? checkTempExportRateLimit(ip)
    : checkTempExportRateLimit("finalize:" + ip, Date.now(), { maxRequests: 30 });
  if (!rate.allowed) return NextResponse.json({ error: "Bạn tạo mã QR hơi nhanh. Vui lòng thử lại sau." }, {
    status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) },
  });
  try {
    if (data.data.action === "prepare") {
      return NextResponse.json(await prepareDirectTempExport(data.data.size), { headers: { "Cache-Control": "no-store" } });
    }
    const res = await completeDirectTempExport(data.data.ticket, request.nextUrl.origin);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
    return NextResponse.json({ url: res.url, expiresInHours: res.expiresInHours }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[POST /api/v1/exports/temp/direct]", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "Không thể xác nhận ảnh tải lên. Vui lòng thử lại." }, { status: 502 });
  }
}
