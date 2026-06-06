import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { productCategory, products } from "@/db/schema";
import type { CategoryNode } from "./types";

export async function listCategories(): Promise<CategoryNode[]> {
  const rows = await db
    .select({
      id: productCategory.id,
      name: productCategory.name,
      slug: productCategory.slug,
      description: productCategory.description,
      isActive: productCategory.isActive,
      ordinal: productCategory.ordinal,
      parentId: productCategory.parentId,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(productCategory)
    .leftJoin(
      products,
      eq(products.categoryId, productCategory.id),
    )
    .groupBy(productCategory.id)
    .orderBy(asc(productCategory.ordinal));

  return buildTree(rows);
}

function buildTree(
  items: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    isActive: boolean;
    ordinal: number;
    parentId: string | null;
    productCount: number;
  }[],
): CategoryNode[] {
  const map = new Map<string, CategoryNode>();
  const roots: CategoryNode[] = [];

  for (const item of items) {
    map.set(item.id, { ...item, children: [] });
  }

  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export async function getCategory(id: string) {
  return db.query.productCategory.findFirst({
    where: eq(productCategory.id, id),
  });
}

export async function getCategoryOptions() {
  const rows = await db
    .select({
      id: productCategory.id,
      name: productCategory.name,
      slug: productCategory.slug,
      parentId: productCategory.parentId,
    })
    .from(productCategory)
    .orderBy(asc(productCategory.ordinal));

  const map = new Map<string, (typeof rows)[number]>();
  for (const r of rows) map.set(r.id, r);

  function buildPath(row: (typeof rows)[number]): string {
    const parts: string[] = [row.name];
    let pid = row.parentId;
    while (pid) {
      const p = map.get(pid);
      if (!p) break;
      parts.unshift(p.name);
      pid = p.parentId;
    }
    return parts.join(" > ");
  }

  return rows.map((r) => ({ ...r, path: buildPath(r) }));
}
