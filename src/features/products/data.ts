import "server-only";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, productType, productCollection } from "@/db/schema";

export type ProductRow = typeof products.$inferSelect;

export type ProductListItem = {
  id: string;
  name: string;
  slug: string;
  price: string;
  description: string | null;
  compareAtPrice: string | null;
  status: "active" | "draft" | "archived";
  typeId: string | null;
  categoryId: string | null;
  layoutId: string | null;
  customFields: unknown;
  typeName: string | null;
  createdAt: Date;
};

export async function listProducts(): Promise<ProductListItem[]> {
  return db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      price: products.price,
      description: products.description,
      compareAtPrice: products.compareAtPrice,
      status: products.status,
      typeId: products.typeId,
      categoryId: products.categoryId,
      layoutId: products.layoutId,
      customFields: sql<Record<string, unknown>>`${products.customFields}`,
      typeName: productType.name,
      createdAt: products.createdAt,
    })
    .from(products)
    .leftJoin(productType, eq(products.typeId, productType.id))
    .orderBy(desc(products.createdAt));
}

export async function getProductsCollectionIds(productIds: string[]): Promise<Map<string, string[]>> {
  const rows = await db
    .select()
    .from(productCollection)
    .where(inArray(productCollection.productId, productIds));

  const map = new Map<string, string[]>();
  for (const row of rows) {
    const existing = map.get(row.productId) ?? [];
    existing.push(row.collectionId);
    map.set(row.productId, existing);
  }
  return map;
}

export async function getProduct(id: string) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      productType: {
        with: {
          fields: {
            orderBy: (fields, { asc }) => [asc(fields.ordinal)],
          },
        },
      },
    },
  });
}
