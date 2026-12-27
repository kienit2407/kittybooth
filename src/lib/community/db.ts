import { neon } from "@neondatabase/serverless";
import { getDatabaseUrl } from "@/lib/env";

export async function communityQuery<T extends Record<string, unknown>>(query: string, params: unknown[] = []): Promise<T[]> {
  return await neon(getDatabaseUrl())(query, params) as T[];
}
