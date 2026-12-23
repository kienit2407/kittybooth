import { NextResponse } from "next/server";
import buildInfo from "@/generated/build-info.json";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(buildInfo, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
