"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { roles, rolePermissions } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const createRoleSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().optional(),
  priority: z.coerce.number().int().min(0).max(99).default(0),
});

export async function createRole(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("role:create");

  const parsed = createRoleSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    priority: formData.get("priority") || 0,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, description, priority } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.roles.findFirst({
    where: eq(roles.slug, slug),
  });
  if (existing) return { ok: false, error: "A role with that name exists." };

  await db
    .insert(roles)
    .values({ name, slug, description, priority, isSystem: false });

  revalidatePath("/roles");
  return { ok: true };
}

export async function deleteRole(id: string): Promise<ActionResult> {
  await requirePermission("role:delete");

  const role = await db.query.roles.findFirst({ where: eq(roles.id, id) });
  if (!role) return { ok: false, error: "Not found" };
  if (role.isSystem) {
    return { ok: false, error: "Built-in roles cannot be deleted." };
  }

  await db.delete(roles).where(eq(roles.id, id));
  revalidatePath("/roles");
  return { ok: true };
}

/**
 * Set a single permission binding on a role. `effect` of "none" removes the
 * binding entirely (falls back to default-deny).
 */
export async function setRolePermission(
  roleId: string,
  permissionId: string,
  effect: "allow" | "deny" | "none",
): Promise<ActionResult> {
  await requirePermission("role:update");

  const role = await db.query.roles.findFirst({ where: eq(roles.id, roleId) });
  if (!role) return { ok: false, error: "Role not found" };
  if (role.slug === "owner") {
    return { ok: false, error: "The Owner role is managed by the system." };
  }

  if (effect === "none") {
    await db
      .delete(rolePermissions)
      .where(
        and(
          eq(rolePermissions.roleId, roleId),
          eq(rolePermissions.permissionId, permissionId),
        ),
      );
  } else {
    await db
      .insert(rolePermissions)
      .values({ roleId, permissionId, effect })
      .onConflictDoUpdate({
        target: [rolePermissions.roleId, rolePermissions.permissionId],
        set: { effect },
      });
  }

  revalidatePath(`/roles/${roleId}`);
  return { ok: true };
}
