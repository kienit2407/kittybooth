import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/db";
import { checkR2Health } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const [database, storage] = await Promise.all([
    checkDatabaseHealth(),
    checkR2Health(),
  ]);

  const healthy = database.ok && storage.ok;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "kittybooth-api-v1",
      timestamp: new Date().toISOString(),
      checks: {
        database,
        storage,
      },
    },
    { status: healthy ? 200 : 503 },
  );
}
