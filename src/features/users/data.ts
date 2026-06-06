import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  users,
  userRoles,
  userGroups,
  userPermissions,
  roles,
  groups,
} from "@/db/schema";

export async function listUsers() {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      status: users.status,
      createdAt: users.createdAt,
      roleSlugs: sql<
        string[]
      >`coalesce(array_agg(distinct ${roles.slug}) filter (where ${roles.slug} is not null), '{}')`,
    })
    .from(users)
    .leftJoin(userRoles, eq(userRoles.userId, users.id))
    .leftJoin(roles, eq(roles.id, userRoles.roleId))
    .groupBy(users.id)
    .orderBy(asc(users.email));
  return rows;
}

export async function getUser(id: string) {
  return db.query.users.findFirst({ where: eq(users.id, id) });
}

export async function getUserRoleIds(userId: string) {
  const rows = await db
    .select({ roleId: userRoles.roleId })
    .from(userRoles)
    .where(eq(userRoles.userId, userId));
  return new Set(rows.map((r) => r.roleId));
}

export async function getUserGroupIds(userId: string) {
  const rows = await db
    .select({ groupId: userGroups.groupId })
    .from(userGroups)
    .where(eq(userGroups.userId, userId));
  return new Set(rows.map((r) => r.groupId));
}

export async function getUserPermissionMap(userId: string) {
  const rows = await db
    .select({
      permissionId: userPermissions.permissionId,
      effect: userPermissions.effect,
    })
    .from(userPermissions)
    .where(eq(userPermissions.userId, userId));
  return new Map(rows.map((r) => [r.permissionId, r.effect]));
}

export async function getUserGroupsDetailed(userId: string) {
  return db
    .select({ id: groups.id, name: groups.name, slug: groups.slug })
    .from(userGroups)
    .innerJoin(groups, eq(groups.id, userGroups.groupId))
    .where(eq(userGroups.userId, userId));
}
