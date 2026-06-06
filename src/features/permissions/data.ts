import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { permissions } from "@/db/schema";

export type PermissionRow = typeof permissions.$inferSelect;

/** All permissions in the catalog, ordered for display. */
export async function listPermissions(): Promise<PermissionRow[]> {
  return db
    .select()
    .from(permissions)
    .orderBy(asc(permissions.category), asc(permissions.slug));
}

/** Permissions grouped by their category for the management UI. */
export async function listPermissionsByCategory() {
  const rows = await listPermissions();
  const groups = new Map<string, PermissionRow[]>();
  for (const row of rows) {
    const key = row.category ?? "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }
  return [...groups.entries()].map(([category, items]) => ({
    category,
    items,
  }));
}
