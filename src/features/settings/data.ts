import "server-only";
import { db } from "@/db";
import { siteSettings } from "@/db/schema/settings";

export async function getSettings() {
  const rows = await db
    .select()
    .from(siteSettings)
    .limit(1);

  if (rows.length === 0) return null;
  return rows[0];
}
