import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { roles, rolePermissions } from "@/db/schema";

export type RoleRow = typeof roles.$inferSelect;

/** All roles with how many permissions each grants/denies. */
export async function listRoles() {
  return db
    .select({
      id: roles.id,
      name: roles.name,
      slug: roles.slug,
      description: roles.description,
      isSystem: roles.isSystem,
      priority: roles.priority,
      permissionCount: sql<number>`count(${rolePermissions.permissionId})::int`,
    })
    .from(roles)
    .leftJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
    .groupBy(roles.id)
    .orderBy(desc(roles.priority), asc(roles.name));
}

export async function getRole(id: string) {
  return db.query.roles.findFirst({ where: eq(roles.id, id) });
}

/** Map of permissionId -> effect for a given role (for the editor). */
export async function getRolePermissionMap(roleId: string) {
  const rows = await db
    .select({
      permissionId: rolePermissions.permissionId,
      effect: rolePermissions.effect,
    })
    .from(rolePermissions)
    .where(eq(rolePermissions.roleId, roleId));
  return new Map(rows.map((r) => [r.permissionId, r.effect]));
}
