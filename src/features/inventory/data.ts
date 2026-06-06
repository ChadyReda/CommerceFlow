import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  inventoryItem,
  inventoryTransaction,
  products,
  users,
} from "@/db/schema";
import type {
  InventoryItemWithProduct,
  TransactionWithUser,
} from "./types";

export async function listInventoryItems(): Promise<
  InventoryItemWithProduct[]
> {
  return db
    .select({
      id: inventoryItem.id,
      productId: inventoryItem.productId,
      quantity: inventoryItem.quantity,
      lowStockThreshold: inventoryItem.lowStockThreshold,
      productName: products.name,
      productSlug: products.slug,
      productPrice: products.price,
      productStatus: products.status,
    })
    .from(inventoryItem)
    .innerJoin(products, eq(inventoryItem.productId, products.id))
    .orderBy(asc(products.name));
}

export async function getInventoryItem(
  productId: string,
): Promise<InventoryItemWithProduct | null> {
  const rows = await db
    .select({
      id: inventoryItem.id,
      productId: inventoryItem.productId,
      quantity: inventoryItem.quantity,
      lowStockThreshold: inventoryItem.lowStockThreshold,
      productName: products.name,
      productSlug: products.slug,
      productPrice: products.price,
      productStatus: products.status,
    })
    .from(inventoryItem)
    .innerJoin(products, eq(inventoryItem.productId, products.id))
    .where(eq(inventoryItem.productId, productId))
    .limit(1);

  return rows[0] ?? null;
}

export async function getInventoryTransactions(
  itemId: string,
): Promise<TransactionWithUser[]> {
  return db
    .select({
      id: inventoryTransaction.id,
      itemId: inventoryTransaction.itemId,
      type: inventoryTransaction.type,
      quantity: inventoryTransaction.quantity,
      note: inventoryTransaction.note,
      createdAt: inventoryTransaction.createdAt,
      createdByName: users.name,
    })
    .from(inventoryTransaction)
    .leftJoin(users, eq(inventoryTransaction.createdBy, users.id))
    .where(eq(inventoryTransaction.itemId, itemId))
    .orderBy(desc(inventoryTransaction.createdAt))
    .limit(100);
}

export async function getLowStockCount(): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(inventoryItem)
    .where(
      sql`${inventoryItem.quantity} <= ${inventoryItem.lowStockThreshold}`,
    );
  return rows[0]?.count ?? 0;
}
