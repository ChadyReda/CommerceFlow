import "server-only";
import { db } from "@/db";
import { eq, and, sql, ne, not, desc, gte, lte, count, sum } from "drizzle-orm";
import { users } from "@/db/schema/auth";
import { products } from "@/db/schema/products";
import { order, payment } from "@/db/schema/commerce";
import { inventoryItem } from "@/db/schema/inventory";

export interface DashboardMetrics {
  revenue: { total: string; thisMonth: string; avgOrderValue: string };
  orders: { total: number; thisMonth: number; pending: number; byStatus: { status: string; count: number }[] };
  customers: { total: number; thisMonth: number };
  products: { total: number; active: number; draft: number; archived: number };
  inventory: { tracked: number; lowStock: number; outOfStock: number };
  recentOrders: { id: string; orderNumber: string; total: string; status: string; createdAt: Date; customerName: string | null }[];
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [revenueResult, thisMonthRevenueResult, orderStats, thisMonthOrders, pendingCount, customerCount, thisMonthCustomers, productStats, inventoryStats] = await Promise.all([
    // Total revenue (non-cancelled orders)
    db
      .select({ total: sql<string>`COALESCE(SUM(${order.total}), '0')` })
      .from(order)
      .where(ne(order.status, "cancelled"))
      .then((r) => r[0]),

    // Revenue this month
    db
      .select({ total: sql<string>`COALESCE(SUM(${order.total}), '0')` })
      .from(order)
      .where(and(ne(order.status, "cancelled"), gte(order.createdAt, firstOfMonth)))
      .then((r) => r[0]),

    // Total order count
    db.select({ count: sql<number>`count(*)` }).from(order).then((r) => r[0]),

    // Orders this month
    db.select({ count: sql<number>`count(*)` }).from(order).where(gte(order.createdAt, firstOfMonth)).then((r) => r[0]),

    // Pending orders
    db.select({ count: sql<number>`count(*)` }).from(order).where(eq(order.status, "pending")).then((r) => r[0]),

    // Total customers
    db.select({ count: sql<number>`count(*)` }).from(users).then((r) => r[0]),

    // Customers this month
    db.select({ count: sql<number>`count(*)` }).from(users).where(gte(users.createdAt, firstOfMonth)).then((r) => r[0]),

    // Product stats
    db
      .select({
        total: sql<number>`count(*)`,
        active: sql<number>`count(*) filter (where ${products.status} = 'active')`,
        draft: sql<number>`count(*) filter (where ${products.status} = 'draft')`,
        archived: sql<number>`count(*) filter (where ${products.status} = 'archived')`,
      })
      .from(products)
      .then((r) => r[0]),

    // Inventory stats
    db
      .select({
        tracked: sql<number>`count(*)`,
        lowStock: sql<number>`count(*) filter (where ${inventoryItem.quantity} <= ${inventoryItem.lowStockThreshold} and ${inventoryItem.quantity} > 0)`,
        outOfStock: sql<number>`count(*) filter (where ${inventoryItem.quantity} <= 0)`,
      })
      .from(inventoryItem)
      .then((r) => r[0]),
  ]);

  // Orders by status
  const byStatus = await db
    .select({
      status: order.status,
      count: sql<number>`count(*)`,
    })
    .from(order)
    .groupBy(order.status)
    .orderBy(order.status);

  // Recent orders
  const recentOrders = await db
    .select({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      customerName: users.name,
    })
    .from(order)
    .leftJoin(users, eq(order.userId, users.id))
    .orderBy(desc(order.createdAt))
    .limit(10);

  const totalRevenue = Number(revenueResult?.total ?? 0);
  const totalOrders = Number(orderStats?.count ?? 0);

  return {
    revenue: {
      total: totalRevenue.toFixed(2),
      thisMonth: Number(thisMonthRevenueResult?.total ?? 0).toFixed(2),
      avgOrderValue: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00",
    },
    orders: {
      total: totalOrders,
      thisMonth: Number(thisMonthOrders?.count ?? 0),
      pending: Number(pendingCount?.count ?? 0),
      byStatus: byStatus.map((r) => ({ status: r.status, count: Number(r.count) })),
    },
    customers: {
      total: Number(customerCount?.count ?? 0),
      thisMonth: Number(thisMonthCustomers?.count ?? 0),
    },
    products: {
      total: Number(productStats?.total ?? 0),
      active: Number(productStats?.active ?? 0),
      draft: Number(productStats?.draft ?? 0),
      archived: Number(productStats?.archived ?? 0),
    },
    inventory: {
      tracked: Number(inventoryStats?.tracked ?? 0),
      lowStock: Number(inventoryStats?.lowStock ?? 0),
      outOfStock: Number(inventoryStats?.outOfStock ?? 0),
    },
    recentOrders,
  };
}
