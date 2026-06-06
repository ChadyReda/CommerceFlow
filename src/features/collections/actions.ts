"use server";

import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { collection, productCollection } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

const createSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export async function createCollection(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:create");

  const parsed = createSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, description } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.collection.findFirst({
    where: eq(collection.slug, slug),
  });
  if (existing) {
    return { ok: false, error: `A collection "${name}" already exists.` };
  }

  const [created] = await db
    .insert(collection)
    .values({ name, slug, description: description ?? null })
    .returning({ id: collection.id });

  revalidatePath("/collections");
  return { ok: true, id: created.id };
}

export async function updateCollection(
  id: string,
  data: { name?: string; description?: string | null; isActive?: boolean },
): Promise<ActionResult> {
  await requirePermission("product:update");
  await db.update(collection).set(data).where(eq(collection.id, id));
  revalidatePath("/collections");
  return { ok: true };
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  await requirePermission("product:delete");

  const c = await db.query.collection.findFirst({
    where: eq(collection.id, id),
  });
  if (!c) return { ok: false, error: "Not found" };

  await db.delete(collection).where(eq(collection.id, id));
  revalidatePath("/collections");
  return { ok: true };
}

export async function assignProductToCollections(
  productId: string,
  collectionIds: string[],
): Promise<ActionResult> {
  await requirePermission("product:update");

  await db
    .delete(productCollection)
    .where(eq(productCollection.productId, productId));

  if (collectionIds.length > 0) {
    await db.insert(productCollection).values(
      collectionIds.map((cid) => ({
        productId,
        collectionId: cid,
      })),
    );
  }

  revalidatePath(`/products/${productId}`);
  return { ok: true };
}
