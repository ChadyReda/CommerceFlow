"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { permissions } from "@/db/schema";
import { requirePermission } from "./lib/guard";

const createPermissionSchema = z.object({
  resource: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  action: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  category: z.string().optional(),
  description: z.string().optional(),
});

export interface ActionResult {
  ok: boolean;
  error?: string;
}

/** Mint a new dynamic permission at runtime. */
export async function createPermission(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("permission:create");

  const parsed = createPermissionSchema.safeParse({
    resource: formData.get("resource"),
    action: formData.get("action"),
    category: formData.get("category") || undefined,
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { resource, action, category, description } = parsed.data;
  const slug = `${resource}:${action}`;

  const existing = await db.query.permissions.findFirst({
    where: eq(permissions.slug, slug),
  });
  if (existing) return { ok: false, error: `"${slug}" already exists.` };

  await db.insert(permissions).values({
    slug,
    resource,
    action,
    category: category ?? "Custom",
    description,
    isSystem: false,
  });

  revalidatePath("/permissions");
  return { ok: true };
}

/** Delete a non-system permission. */
export async function deletePermission(id: string): Promise<ActionResult> {
  await requirePermission("permission:create");

  const perm = await db.query.permissions.findFirst({
    where: eq(permissions.id, id),
  });
  if (!perm) return { ok: false, error: "Not found" };
  if (perm.isSystem) {
    return { ok: false, error: "System permissions cannot be deleted." };
  }

  await db.delete(permissions).where(eq(permissions.id, id));
  revalidatePath("/permissions");
  return { ok: true };
}
