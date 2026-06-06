"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  users,
  roles,
  userRoles,
  userGroups,
  userPermissions,
} from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { loadUserAclState } from "@/features/permissions/lib/load";
import { hashPassword } from "@/features/auth/lib/password";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const createUserSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export async function createUser(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("user:create");

  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  if (existing) return { ok: false, error: "That email is already in use." };

  await db.insert(users).values({
    name: parsed.data.name,
    email,
    passwordHash: await hashPassword(parsed.data.password),
    status: "active",
  });

  revalidatePath("/users");
  return { ok: true };
}

export async function setUserStatus(
  userId: string,
  status: "active" | "suspended",
): Promise<ActionResult> {
  const actor = await requirePermission("user:update");
  if (actor.id === userId) {
    return { ok: false, error: "You can't change your own status." };
  }
  await db.update(users).set({ status }).where(eq(users.id, userId));
  revalidatePath("/users");
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  const actor = await requirePermission("user:delete");
  if (actor.id === userId) {
    return { ok: false, error: "You can't delete your own account." };
  }
  await db.delete(users).where(eq(users.id, userId));
  revalidatePath("/users");
  return { ok: true };
}

/**
 * Assign/unassign a role to a user, enforcing privilege hierarchy: an actor
 * may only grant roles below their own highest priority, and only the Owner
 * can grant the Owner role.
 */
export async function toggleUserRole(
  userId: string,
  roleId: string,
  enabled: boolean,
): Promise<ActionResult> {
  const actor = await requirePermission("user:update");

  const role = await db.query.roles.findFirst({ where: eq(roles.id, roleId) });
  if (!role) return { ok: false, error: "Role not found" };

  const actorState = await loadUserAclState(actor.id);
  const isOwner = actorState.roleSlugs.includes("owner");
  const actorMaxPriority = await maxPriority(actorState.roleSlugs);

  if (role.slug === "owner" && !isOwner) {
    return { ok: false, error: "Only the Owner can grant the Owner role." };
  }
  if (!isOwner && role.priority >= actorMaxPriority) {
    return {
      ok: false,
      error: "You can't assign a role at or above your own level.",
    };
  }

  if (enabled) {
    await db
      .insert(userRoles)
      .values({ userId, roleId, assignedBy: actor.id })
      .onConflictDoNothing();
  } else {
    await db
      .delete(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)));
  }

  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function toggleUserGroup(
  userId: string,
  groupId: string,
  enabled: boolean,
): Promise<ActionResult> {
  await requirePermission("user:update");
  if (enabled) {
    await db
      .insert(userGroups)
      .values({ userId, groupId })
      .onConflictDoNothing();
  } else {
    await db
      .delete(userGroups)
      .where(
        and(eq(userGroups.userId, userId), eq(userGroups.groupId, groupId)),
      );
  }
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function setUserPermission(
  userId: string,
  permissionId: string,
  effect: "allow" | "deny" | "none",
): Promise<ActionResult> {
  await requirePermission("user:update");
  if (effect === "none") {
    await db
      .delete(userPermissions)
      .where(
        and(
          eq(userPermissions.userId, userId),
          eq(userPermissions.permissionId, permissionId),
        ),
      );
  } else {
    await db
      .insert(userPermissions)
      .values({ userId, permissionId, effect })
      .onConflictDoUpdate({
        target: [userPermissions.userId, userPermissions.permissionId],
        set: { effect },
      });
  }
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

/** Highest role priority held by the actor, used for hierarchy checks. */
async function maxPriority(roleSlugs: string[]): Promise<number> {
  if (roleSlugs.length === 0) return 0;
  const held = new Set(roleSlugs);
  const all = await db
    .select({ slug: roles.slug, priority: roles.priority })
    .from(roles);
  return all
    .filter((r) => held.has(r.slug))
    .reduce((m, r) => Math.max(m, r.priority), 0);
}
