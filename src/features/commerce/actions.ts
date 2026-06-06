"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { eq, and } from "drizzle-orm";
import {
  cart,
  cartItem,
  order,
  orderItem,
  payment,
  shipment,
} from "@/db/schema/commerce";
import { products } from "@/db/schema/products";
import { auth } from "@/auth";
import type { ShippingAddress } from "./types";

// ── Cart ──────────────────────────────────────────────────────────────────

export async function addToCart(productId: string, quantity: number = 1) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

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
      and(eq(cartItem.cartId, c.id), eq(cartItem.productId, productId)),
    )
    .limit(1)
    .then((r: (typeof cartItem.$inferSelect)[]) => r[0] ?? null);

  if (existing) {
    await db
      .update(cartItem)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItem.id, existing.id));
  } else {
    await db.insert(cartItem).values({
      cartId: c.id,
      productId,
      quantity,
    });
  }

  revalidatePath("/cart");
  revalidatePath("/products");
}

export async function updateCartItemQuantity(itemId: string, quantity: number) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  if (quantity < 1) {
    return removeFromCart(itemId);
  }

  await db.update(cartItem).set({ quantity }).where(eq(cartItem.id, itemId));
  revalidatePath("/cart");
}

export async function removeFromCart(itemId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.delete(cartItem).where(eq(cartItem.id, itemId));
  revalidatePath("/cart");
}

export async function clearCart() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const rows = await db
    .select()
    .from(cart)
    .where(and(eq(cart.userId, session.user.id), eq(cart.status, "active")))
    .limit(1);

  const c = rows[0] ?? null;

  if (c) {
    await db.delete(cartItem).where(eq(cartItem.cartId, c.id));
    await db.delete(cart).where(eq(cart.id, c.id));
  }

  revalidatePath("/cart");
}

// ── Checkout ──────────────────────────────────────────────────────────────

export async function placeOrder(shippingAddress: ShippingAddress) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const userId = session.user.id;

  const rows = await db
    .select()
    .from(cart)
    .where(and(eq(cart.userId, userId), eq(cart.status, "active")))
    .limit(1);

  const c = rows[0] ?? null;
  if (!c) throw new Error("Cart is empty");

  const items = await db
    .select({
      item: cartItem,
      product: {
        id: products.id,
        name: products.name,
        price: products.price,
      },
    })
    .from(cartItem)
    .innerJoin(products, eq(cartItem.productId, products.id))
    .where(eq(cartItem.cartId, c.id));

  if (items.length === 0) throw new Error("Cart is empty");

  let subtotal = 0;
  for (const { item, product } of items) {
    subtotal += Number(product.price) * item.quantity;
  }
  const shippingCost = subtotal >= 100 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingCost + tax;

  const now = new Date();
  const orderNumber = `ORD-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const addr = shippingAddress as unknown as Record<string, unknown>;

  const [o] = await db
    .insert(order)
    .values({
      orderNumber,
      userId,
      status: "pending",
      subtotal: String(subtotal),
      shippingCost: String(shippingCost),
      tax: String(tax),
      total: String(total),
      shippingAddress: addr,
      billingAddress: addr,
    })
    .returning();

  for (const { item, product } of items) {
    const itemTotal = Number(product.price) * item.quantity;
    await db.insert(orderItem).values({
      orderId: o.id,
      productId: product.id,
      productName: product.name,
      productPrice: String(product.price),
      quantity: item.quantity,
      options: item.options ?? {},
      total: String(itemTotal),
    });
  }

  await db.insert(payment).values({
    orderId: o.id,
    method: "cod",
    status: "pending",
  });

  await db.insert(shipment).values({
    orderId: o.id,
    status: "pending",
    address: addr,
  });

  await db
    .update(cart)
    .set({ status: "converted" })
    .where(eq(cart.id, c.id));

  revalidatePath("/orders");
  revalidatePath("/cart");

  return { orderId: o.id, orderNumber };
}

// ── Order Management (admin) ──────────────────────────────────────────────

export async function updateOrderStatus(
  orderId: string,
  status: (typeof order.$inferSelect)["status"],
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.update(order).set({ status }).where(eq(order.id, orderId));
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath("/dashboard/orders");
}

export async function markPaymentCollected(orderId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db
    .update(payment)
    .set({ status: "collected", paidAt: new Date() })
    .where(eq(payment.orderId, orderId));

  await db
    .update(order)
    .set({ status: "confirmed" })
    .where(eq(order.id, orderId));

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath("/dashboard/orders");
}
