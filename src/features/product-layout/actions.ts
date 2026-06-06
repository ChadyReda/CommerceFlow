"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { productLayout, layoutBlock, products } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";
import type { BlockType } from "./types";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

// ── Layouts ──────────────────────────────────────────────────────────────

const createLayoutSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export async function createLayout(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:create");

  const parsed = createLayoutSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, description } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.productLayout.findFirst({
    where: eq(productLayout.slug, slug),
  });
  if (existing) {
    return { ok: false, error: `A layout "${name}" already exists.` };
  }

  const [created] = await db
    .insert(productLayout)
    .values({ name, slug, description: description ?? null })
    .returning({ id: productLayout.id });

  revalidatePath("/product-layouts");
  return { ok: true, id: created.id };
}

export async function deleteLayout(id: string): Promise<ActionResult> {
  await requirePermission("product:delete");

  const layout = await db.query.productLayout.findFirst({
    where: eq(productLayout.id, id),
  });
  if (!layout) return { ok: false, error: "Not found" };

  await db
    .update(products)
    .set({ layoutId: null })
    .where(eq(products.layoutId, id));
  await db.delete(productLayout).where(eq(productLayout.id, id));

  revalidatePath("/product-layouts");
  return { ok: true };
}

export async function setDefaultLayout(id: string): Promise<ActionResult> {
  await requirePermission("product:update");

  await db
    .update(productLayout)
    .set({ isDefault: false })
    .where(eq(productLayout.isDefault, true));
  await db
    .update(productLayout)
    .set({ isDefault: true })
    .where(eq(productLayout.id, id));

  revalidatePath("/product-layouts");
  return { ok: true };
}

// ── Blocks ────────────────────────────────────────────────────────────────

export async function addBlock(
  layoutId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:update");

  const blockType = formData.get("blockType") as string;
  if (!blockType) return { ok: false, error: "Block type is required." };

  const maxOrdinal = await db
    .select({ max: layoutBlock.ordinal })
    .from(layoutBlock)
    .where(eq(layoutBlock.layoutId, layoutId))
    .orderBy((t) => t.max)
    .limit(1)
    .then((rows) => rows[0]?.max ?? -1);

  const [created] = await db
    .insert(layoutBlock)
    .values({
      layoutId,
      blockType,
      config: {},
      ordinal: maxOrdinal + 1,
    })
    .returning({ id: layoutBlock.id });

  revalidatePath(`/product-layouts/${layoutId}`);
  return { ok: true, id: created.id };
}

export async function removeBlock(blockId: string): Promise<ActionResult> {
  await requirePermission("product:update");

  const block = await db.query.layoutBlock.findFirst({
    where: eq(layoutBlock.id, blockId),
  });
  if (!block) return { ok: false, error: "Block not found" };

  await db.delete(layoutBlock).where(eq(layoutBlock.id, blockId));
  revalidatePath(`/product-layouts/${block.layoutId}`);
  return { ok: true };
}

export async function reorderBlock(
  blockId: string,
  newOrdinal: number,
): Promise<ActionResult> {
  await requirePermission("product:update");

  const block = await db.query.layoutBlock.findFirst({
    where: eq(layoutBlock.id, blockId),
  });
  if (!block) return { ok: false, error: "Block not found" };

  await db
    .update(layoutBlock)
    .set({ ordinal: newOrdinal })
    .where(eq(layoutBlock.id, blockId));

  revalidatePath(`/product-layouts/${block.layoutId}`);
  return { ok: true };
}

export async function setBlockOrdinals(
  layoutId: string,
  orderedBlockIds: string[],
): Promise<ActionResult> {
  await requirePermission("product:update");

  await db.transaction(async (tx) => {
    for (let i = 0; i < orderedBlockIds.length; i++) {
      await tx
        .update(layoutBlock)
        .set({ ordinal: i })
        .where(eq(layoutBlock.id, orderedBlockIds[i]));
    }
  });

  revalidatePath(`/product-layouts/${layoutId}`);
  return { ok: true };
}

export async function updateBlockConfig(
  blockId: string,
  config: Record<string, unknown>,
): Promise<ActionResult> {
  await requirePermission("product:update");

  const block = await db.query.layoutBlock.findFirst({
    where: eq(layoutBlock.id, blockId),
  });
  if (!block) return { ok: false, error: "Block not found" };

  await db
    .update(layoutBlock)
    .set({ config })
    .where(eq(layoutBlock.id, blockId));

  revalidatePath(`/product-layouts/${block.layoutId}`);
  return { ok: true };
}

// ── Product type fields (for options block) ─────────────────────────────

export interface FieldOption {
  typeName: string;
  typeId: string;
  fieldSlug: string;
  fieldName: string;
  fieldType: string;
}

export async function getAllProductTypeFields(): Promise<FieldOption[]> {
  const { productType, productTypeField } = await import("@/db/schema");
  const { asc } = await import("drizzle-orm");
  const types = await db
    .select({
      id: productType.id,
      name: productType.name,
    })
    .from(productType)
    .orderBy(asc(productType.name));

  const result: FieldOption[] = [];
  for (const t of types) {
    const fields = await db
      .select()
      .from(productTypeField)
      .where(eq(productTypeField.productTypeId, t.id))
      .orderBy(asc(productTypeField.ordinal));
    for (const f of fields) {
      result.push({
        typeName: t.name,
        typeId: t.id,
        fieldSlug: f.slug,
        fieldName: f.name,
        fieldType: f.fieldType,
      });
    }
  }
  return result;
}

// ── Assign layout to product ─────────────────────────────────────────────

export async function assignLayout(
  productId: string,
  layoutId: string | null,
): Promise<ActionResult> {
  await requirePermission("product:update");

  await db
    .update(products)
    .set({ layoutId })
    .where(eq(products.id, productId));

  revalidatePath(`/products/${productId}`);
  return { ok: true };
}
