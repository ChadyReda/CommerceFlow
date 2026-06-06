"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { productCategory, products } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

const createSchema = z.object({
  name: z.string().min(1).max(100),
  parentId: z.string().optional(),
  description: z.string().max(500).optional(),
});

export async function createCategory(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:create");

  const parsed = createSchema.safeParse({
    name: formData.get("name"),
    parentId: formData.get("parentId") || undefined,
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, parentId, description } = parsed.data;

  // Name must be unique within the same parent.
  const existing = await db.query.productCategory.findFirst({
    where: and(
      eq(productCategory.name, name),
      parentId
        ? eq(productCategory.parentId, parentId)
        : isNull(productCategory.parentId),
    ),
    columns: { id: true },
  });
  if (existing) {
    return { ok: false, error: `A category "${name}" already exists under this parent.` };
  }

  // Build a scoped slug so different parents can use the same name.
  let slug = slugify(name);
  if (parentId) {
    const parent = await db.query.productCategory.findFirst({
      where: eq(productCategory.id, parentId),
      columns: { slug: true },
    });
    if (parent) {
      slug = `${parent.slug}-${slug}`;
    }
  }

  const maxOrdinal = parentId
    ? await db
        .select({ max: productCategory.ordinal })
        .from(productCategory)
        .where(eq(productCategory.parentId, parentId))
        .orderBy((t) => t.max)
        .limit(1)
        .then((r) => (r[0]?.max ?? -1) + 1)
    : 0;

  const [created] = await db
    .insert(productCategory)
    .values({
      name,
      slug,
      description: description ?? null,
      parentId: parentId ?? null,
      ordinal: maxOrdinal,
    })
    .returning({ id: productCategory.id });

  revalidatePath("/categories");
  return { ok: true, id: created.id };
}

export async function updateCategory(
  id: string,
  data: {
    name?: string;
    description?: string | null;
    isActive?: boolean;
  },
): Promise<ActionResult> {
  await requirePermission("product:update");
  await db
    .update(productCategory)
    .set(data)
    .where(eq(productCategory.id, id));
  revalidatePath("/categories");
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requirePermission("product:delete");

  const cat = await db.query.productCategory.findFirst({
    where: eq(productCategory.id, id),
    with: { children: true },
  });
  if (!cat) return { ok: false, error: "Not found" };

  await db
    .update(products)
    .set({ categoryId: null })
    .where(eq(products.categoryId, id));

  await db.delete(productCategory).where(eq(productCategory.id, id));
  revalidatePath("/categories");
  return { ok: true };
}
