import "server-only";
import { cache } from "react";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  permissions,
  userPermissions,
  userGroups,
  groupPermissions,
  userRoles,
  groupRoles,
  rolePermissions,
  roles,
} from "@/db/schema";
import type { PermissionBinding, UserAclState } from "../types";

/**
 * Load and assemble a user's complete ACL state from the database.
 *
 * Wrapped in React `cache()` so repeated permission checks within a single
 * server request (layout + page + multiple actions) hit the DB only once.
 */
export const loadUserAclState = cache(
  async (userId: string): Promise<UserAclState> => {
    // 1. The user's groups and roles (roles come directly and via groups).
    const [groupRows, directRoleRows] = await Promise.all([
      db
        .select({ groupId: userGroups.groupId })
        .from(userGroups)
        .where(eq(userGroups.userId, userId)),
      db
        .select({ roleId: userRoles.roleId })
        .from(userRoles)
        .where(eq(userRoles.userId, userId)),
    ]);

    const groupIds = groupRows.map((g) => g.groupId);

    const groupRoleRows = groupIds.length
      ? await db
          .select({ roleId: groupRoles.roleId })
          .from(groupRoles)
          .where(inArray(groupRoles.groupId, groupIds))
      : [];

    const roleIds = unique([
      ...directRoleRows.map((r) => r.roleId),
      ...groupRoleRows.map((r) => r.roleId),
    ]);

    // 2. Permission bindings at each precedence level (joined to slugs).
    const [userBindings, groupBindings, roleBindings, roleSlugRows] =
      await Promise.all([
        db
          .select({ slug: permissions.slug, effect: userPermissions.effect })
          .from(userPermissions)
          .innerJoin(
            permissions,
            eq(permissions.id, userPermissions.permissionId),
          )
          .where(eq(userPermissions.userId, userId)),

        groupIds.length
          ? db
              .select({
                slug: permissions.slug,
                effect: groupPermissions.effect,
              })
              .from(groupPermissions)
              .innerJoin(
                permissions,
                eq(permissions.id, groupPermissions.permissionId),
              )
              .where(inArray(groupPermissions.groupId, groupIds))
          : empty(),

        roleIds.length
          ? db
              .select({
                slug: permissions.slug,
                effect: rolePermissions.effect,
              })
              .from(rolePermissions)
              .innerJoin(
                permissions,
                eq(permissions.id, rolePermissions.permissionId),
              )
              .where(inArray(rolePermissions.roleId, roleIds))
          : empty(),

        roleIds.length
          ? db
              .select({ slug: roles.slug })
              .from(roles)
              .where(inArray(roles.id, roleIds))
          : Promise.resolve([] as { slug: string }[]),
      ]);

    return {
      userId,
      user: userBindings as PermissionBinding[],
      group: groupBindings as PermissionBinding[],
      role: roleBindings as PermissionBinding[],
      roleSlugs: roleSlugRows.map((r) => r.slug),
    };
  },
);

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function empty(): Promise<PermissionBinding[]> {
  return Promise.resolve([]);
}
