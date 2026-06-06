"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { eq, and, sql } from "drizzle-orm";
import { cart, cartItem } from "@/db/schema/commerce";
import { auth } from "@/auth";

export async function addToCartAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const productId = formData.get("productId") as string;
  if (!productId) throw new Error("Missing productId");

  const quantityParam = formData.get("quantity");
  const qty = quantityParam ? parseInt(quantityParam as string, 10) || 1 : 1;

  let options: Record<string, string> = {};
  const raw = formData.get("options");
  if (raw && typeof raw === "string") {
    try { options = JSON.parse(raw); } catch { /* ignore */ }
  }

  const userId = session.user.id;

  let rows = await db
    .select()
    .from(cart)
    .where(and(eq(cart.userId, userId), eq(cart.status, "active")))
    .limit(1);

  let c = rows[0] ?? null;

  if (!c) {
    const inserted = await db
      .insert(cart)
      .values({ userId, status: "active" })
      .returning();
    c = inserted[0];
  }

  const existing = await db
    .select()
    .from(cartItem)
    .where(
      and(
        eq(cartItem.cartId, c.id),
        eq(cartItem.productId, productId),
        sql`${cartItem.options}::jsonb = ${JSON.stringify(options)}::jsonb`,
      ),
    )
    .limit(1)
    .then((r) => r[0] ?? null);

  if (existing) {
    await db
      .update(cartItem)
      .set({ quantity: existing.quantity + qty })
      .where(eq(cartItem.id, existing.id));
  } else {
    await db.insert(cartItem).values({
      cartId: c.id,
      productId,
      quantity: qty,
      options,
    });
  }

  revalidatePath("/cart");
  revalidatePath("/shop/products");
}
