import "server-only";
import { asc, eq, sql, notInArray } from "drizzle-orm";
import { db } from "@/db";
import {
  groups,
  groupRoles,
  groupPermissions,
  userGroups,
  users,
} from "@/db/schema";

export async function listGroups() {
  return db
    .select({
      id: groups.id,
      name: groups.name,
      slug: groups.slug,
      description: groups.description,
      isSystem: groups.isSystem,
      memberCount: sql<number>`count(distinct ${userGroups.userId})::int`,
      roleCount: sql<number>`count(distinct ${groupRoles.roleId})::int`,
    })
    .from(groups)
    .leftJoin(userGroups, eq(userGroups.groupId, groups.id))
    .leftJoin(groupRoles, eq(groupRoles.groupId, groups.id))
    .groupBy(groups.id)
    .orderBy(asc(groups.name));
}

export async function getGroup(id: string) {
  return db.query.groups.findFirst({ where: eq(groups.id, id) });
}

export async function getGroupRoleIds(groupId: string) {
  const rows = await db
    .select({ roleId: groupRoles.roleId })
    .from(groupRoles)
    .where(eq(groupRoles.groupId, groupId));
  return new Set(rows.map((r) => r.roleId));
}

export async function getGroupPermissionMap(groupId: string) {
  const rows = await db
    .select({
      permissionId: groupPermissions.permissionId,
      effect: groupPermissions.effect,
    })
    .from(groupPermissions)
    .where(eq(groupPermissions.groupId, groupId));
  return new Map(rows.map((r) => [r.permissionId, r.effect]));
}

export async function getGroupMembers(groupId: string) {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(userGroups)
    .innerJoin(users, eq(users.id, userGroups.userId))
    .where(eq(userGroups.groupId, groupId))
    .orderBy(asc(users.email));
}

/** Users not currently in the group, for the "add member" picker. */
export async function getNonMembers(groupId: string) {
  const memberRows = await db
    .select({ userId: userGroups.userId })
    .from(userGroups)
    .where(eq(userGroups.groupId, groupId));
  const memberIds = memberRows.map((r) => r.userId);

  return db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(memberIds.length ? notInArray(users.id, memberIds) : undefined)
    .orderBy(asc(users.email))
    .limit(50);
}
