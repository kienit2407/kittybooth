import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getDatabaseUrl } from "@/lib/env";
import * as schema from "./schema";

let cachedDb: NeonHttpDatabase<typeof schema> | null = null;

export function getDb(): NeonHttpDatabase<typeof schema> {
  if (!cachedDb) {
    const client = neon(getDatabaseUrl());
    cachedDb = drizzle(client, { schema });
  }
  return cachedDb;
}

export async function checkDatabaseHealth(): Promise<
  { ok: true; latencyMs: number } | { ok: false; message: string }
> {
  const startedAt = Date.now();
  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return { ok: true, latencyMs: Date.now() - startedAt };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể kết nối Neon PostgreSQL.";
    return { ok: false, message };
  }
}
