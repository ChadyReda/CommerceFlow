"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  groups,
  groupRoles,
  groupPermissions,
  userGroups,
} from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const createGroupSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().optional(),
});

export async function createGroup(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("group:create");

  const parsed = createGroupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const slug = slugify(parsed.data.name);
  const existing = await db.query.groups.findFirst({
    where: eq(groups.slug, slug),
  });
  if (existing) return { ok: false, error: "A group with that name exists." };

  await db.insert(groups).values({
    name: parsed.data.name,
    slug,
    description: parsed.data.description,
  });
  revalidatePath("/groups");
  return { ok: true };
}

export async function deleteGroup(id: string): Promise<ActionResult> {
  await requirePermission("group:delete");
  const group = await db.query.groups.findFirst({ where: eq(groups.id, id) });
  if (!group) return { ok: false, error: "Not found" };
  if (group.isSystem) {
    return { ok: false, error: "System groups cannot be deleted." };
  }
  await db.delete(groups).where(eq(groups.id, id));
  revalidatePath("/groups");
  return { ok: true };
}

export async function toggleGroupRole(
  groupId: string,
  roleId: string,
  enabled: boolean,
): Promise<ActionResult> {
  await requirePermission("group:update");
  if (enabled) {
    await db
      .insert(groupRoles)
      .values({ groupId, roleId })
      .onConflictDoNothing();
  } else {
    await db
      .delete(groupRoles)
      .where(
        and(eq(groupRoles.groupId, groupId), eq(groupRoles.roleId, roleId)),
      );
  }
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

export async function setGroupPermission(
  groupId: string,
  permissionId: string,
  effect: "allow" | "deny" | "none",
): Promise<ActionResult> {
  await requirePermission("group:update");
  if (effect === "none") {
    await db
      .delete(groupPermissions)
      .where(
        and(
          eq(groupPermissions.groupId, groupId),
          eq(groupPermissions.permissionId, permissionId),
        ),
      );
  } else {
    await db
      .insert(groupPermissions)
      .values({ groupId, permissionId, effect })
      .onConflictDoUpdate({
        target: [groupPermissions.groupId, groupPermissions.permissionId],
        set: { effect },
      });
  }
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

export async function addGroupMember(
  groupId: string,
  userId: string,
): Promise<ActionResult> {
  await requirePermission("group:update");
  await db
    .insert(userGroups)
    .values({ groupId, userId })
    .onConflictDoNothing();
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

export async function removeGroupMember(
  groupId: string,
  userId: string,
): Promise<ActionResult> {
  await requirePermission("group:update");
  await db
    .delete(userGroups)
    .where(
      and(eq(userGroups.groupId, groupId), eq(userGroups.userId, userId)),
    );
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}
