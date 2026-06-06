"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { inventoryItem, inventoryTransaction, products } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const adjustSchema = z.object({
  productId: z.string().min(1),
  type: z.enum(["adjustment", "restock", "sale", "return", "transfer"]),
  quantity: z.coerce.number().int(),
  note: z.string().max(500).optional(),
});

export async function adjustStock(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requirePermission("product:update");

  const parsed = adjustSchema.safeParse({
    productId: formData.get("productId"),
    type: formData.get("type"),
    quantity: formData.get("quantity"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { productId, type, quantity, note } = parsed.data;

  if (quantity === 0) {
    return { ok: false, error: "Quantity must be non-zero." };
  }

  const product = await db.query.products.findFirst({
    where: eq(products.id, productId),
  });
  if (!product) return { ok: false, error: "Product not found." };

  const delta =
    type === "sale" || type === "transfer" ? -Math.abs(quantity) : quantity;

  const existing = await db.query.inventoryItem.findFirst({
    where: eq(inventoryItem.productId, productId),
  });

  if (existing) {
    const newQty = existing.quantity + delta;
    if (newQty < 0) {
      return {
        ok: false,
        error: `Insufficient stock. Available: ${existing.quantity}, trying to remove: ${Math.abs(delta)}.`,
      };
    }

    await db
      .update(inventoryItem)
      .set({ quantity: newQty })
      .where(eq(inventoryItem.id, existing.id));

    await db.insert(inventoryTransaction).values({
      itemId: existing.id,
      type,
      quantity: delta,
      note: note ?? null,
      createdBy: user.id,
    });
  } else {
    if (delta < 0) {
      return { ok: false, error: "Cannot reduce stock of un-tracked item." };
    }

    const [created] = await db
      .insert(inventoryItem)
      .values({ productId, quantity: delta })
      .returning({ id: inventoryItem.id });

    await db.insert(inventoryTransaction).values({
      itemId: created.id,
      type,
      quantity: delta,
      note: note ?? null,
      createdBy: user.id,
    });
  }

  revalidatePath("/inventory");
  return { ok: true };
}

export async function setLowStockThreshold(
  itemId: string,
  threshold: number,
): Promise<ActionResult> {
  await requirePermission("product:update");
  await db
    .update(inventoryItem)
    .set({ lowStockThreshold: Math.max(0, threshold) })
    .where(eq(inventoryItem.id, itemId));
  revalidatePath("/inventory");
  return { ok: true };
}
