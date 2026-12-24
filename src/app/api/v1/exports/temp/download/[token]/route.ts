import { NextResponse } from "next/server";
import { QR_CACHE_CONTROL, resolveQrDownload } from "@/lib/exports/qr-download";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": QR_CACHE_CONTROL, "Referrer-Policy": "no-referrer" };

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  try {
    const result = await resolveQrDownload(token);
    if (!result.ok) {
      return new NextResponse(result.status === 410 ? "Liên kết ảnh đã hết hạn. Vui lòng tạo mã QR mới." : "Không tìm thấy ảnh.", {
        status: result.status, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    return NextResponse.redirect(result.url, { status: 302, headers });
  } catch {
    return new NextResponse("Không thể tải ảnh lúc này. Vui lòng thử lại.", {
      status: 503, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
