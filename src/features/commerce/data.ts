import "server-only";
import { db } from "@/db";
import { eq, and, desc, sql, inArray } from "drizzle-orm";
import {
  cart,
  cartItem,
  order,
  orderItem,
  payment,
  shipment,
  shipmentEvent,
} from "@/db/schema/commerce";
import { products } from "@/db/schema/products";
import { users } from "@/db/schema/auth";

// ── Cart ──────────────────────────────────────────────────────────────────

export async function getActiveCart(userId: string) {
  const rows = await db
    .select()
    .from(cart)
    .where(and(eq(cart.userId, userId), eq(cart.status, "active")))
    .limit(1);
  return rows[0] ?? null;
}

export async function getCartWithItems(userId: string) {
  const c = await getActiveCart(userId);
  if (!c) return null;

  const items = await db
    .select({
      item: cartItem,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
      },
    })
    .from(cartItem)
    .innerJoin(products, eq(cartItem.productId, products.id))
    .where(eq(cartItem.cartId, c.id));

  return {
    ...c,
    items: items.map(({ item, product }) => ({ ...item, product })),
  };
}

export async function getCartItemCount(userId: string): Promise<number> {
  const c = await getActiveCart(userId);
  if (!c) return 0;
  const rows = await db
    .select({ count: sql<number>`count(*)` })
    .from(cartItem)
    .where(eq(cartItem.cartId, c.id));
  return Number(rows[0]?.count ?? 0);
}

// ── Orders ────────────────────────────────────────────────────────────────

export async function listOrders(userId: string) {
  return db
    .select()
    .from(order)
    .where(eq(order.userId, userId))
    .orderBy(desc(order.createdAt));
}

export async function getOrderWithDetails(orderId: string) {
  const rows = await db
    .select()
    .from(order)
    .where(eq(order.id, orderId))
    .limit(1);

  const o = rows[0] ?? null;
  if (!o) return null;

  const items = await db
    .select()
    .from(orderItem)
    .where(eq(orderItem.orderId, orderId));

  const pay = await db
    .select()
    .from(payment)
    .where(eq(payment.orderId, orderId))
    .limit(1)
    .then((r: (typeof payment.$inferSelect)[]) => r[0] ?? null);

  const shipments = await db
    .select()
    .from(shipment)
    .where(eq(shipment.orderId, orderId));

  const shWithEvents = await Promise.all(
    shipments.map(async (s) => {
      const events = await db
        .select()
        .from(shipmentEvent)
        .where(eq(shipmentEvent.shipmentId, s.id))
        .orderBy(desc(shipmentEvent.createdAt));
      return { ...s, events };
    }),
  );

  return { ...o, items, payment: pay, shipments: shWithEvents };
}

export async function getOrderByNumber(orderNumber: string) {
  const rows = await db
    .select()
    .from(order)
    .where(eq(order.orderNumber, orderNumber))
    .limit(1);
  return rows[0] ?? null;
}

// ── Admin ─────────────────────────────────────────────────────────────────

export async function listAllOrders() {
  return db.select().from(order).orderBy(desc(order.createdAt));
}

export async function listAllOrdersWithDetails() {
  const rows = await db
    .select()
    .from(order)
    .orderBy(desc(order.createdAt));

  if (!rows.length) return [];

  const orderIds = rows.map((o) => o.id);

  const items = await db
    .select()
    .from(orderItem)
    .where(inArray(orderItem.orderId, orderIds));

  const payments = await db
    .select()
    .from(payment)
    .where(inArray(payment.orderId, orderIds));

  const payMap = new Map(payments.map((p) => [p.orderId, p]));
  const itemsMap = new Map<string, typeof items>();
  for (const i of items) {
    const arr = itemsMap.get(i.orderId) ?? [];
    arr.push(i);
    itemsMap.set(i.orderId, arr);
  }

  const userIds = rows
    .map((o) => o.userId)
    .filter((id, i, arr) => arr.indexOf(id) === i);

  const userRows = userIds.length
    ? await db
        .select({ id: users.id, name: users.name, email: users.email })
        .from(users)
        .where(inArray(users.id, userIds))
    : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));

  return rows.map((o) => ({
    ...o,
    items: itemsMap.get(o.id) ?? [],
    payment: payMap.get(o.id) ?? null,
    user: userMap.get(o.userId) ?? null,
  }));
}
