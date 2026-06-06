import "server-only";
import { asc, desc, eq, and, sql, or, like } from "drizzle-orm";
import { db } from "@/db";
import { products, productType, productCategory, productCollection, collection, productTypeField } from "@/db/schema";
import type { LayoutBlockRow, BlockType } from "@/features/product-layout/types";

export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string | null;
  description: string | null;
  customFields: Record<string, unknown>;
  categoryId: string | null;
  categoryName: string | null;
  typeName: string | null;
  hasRequiredOptions: boolean;
}

export interface StoreProductDetail extends StoreProduct {
  typeFields: {
    id: string;
    name: string;
    slug: string;
    fieldType: string;
    required: boolean;
    options: unknown;
    placeholder: string | null;
  }[];
  layout: {
    id: string;
    name: string;
    blocks: LayoutBlockRow[];
  } | null;
  collections: { id: string; name: string; slug: string }[];
}

export interface StoreCategory {
  id: string;
  name: string;
  path: string;
  slug: string;
  parentId: string | null;
  productCount: number;
}

export interface StoreCollection {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export async function listStoreProducts(opts?: {
  categorySlug?: string;
  collectionSlug?: string;
  search?: string;
  sort?: "newest" | "price-asc" | "price-desc";
}): Promise<StoreProduct[]> {
  const conditions = [eq(products.status, "active")];

  if (opts?.categorySlug) {
    conditions.push(eq(productCategory.slug, opts.categorySlug));
  }

  if (opts?.collectionSlug) {
    const coll = await db
      .select({ id: collection.id })
      .from(collection)
      .where(eq(collection.slug, opts.collectionSlug))
      .limit(1)
      .then((r) => r[0] ?? null);

    if (coll) {
      const productIds = await db
        .select({ productId: productCollection.productId })
        .from(productCollection)
        .where(eq(productCollection.collectionId, coll.id));

      if (productIds.length > 0) {
        conditions.push(
          sql`${products.id} IN (${sql.join(productIds.map((p) => sql`${p.productId}`), sql`, `)})`,
        );
      } else {
        return [];
      }
    }
  }

  if (opts?.search) {
    conditions.push(
      or(
        like(products.name, `%${opts.search}%`),
        like(products.description, `%${opts.search}%`),
      )!,
    );
  }

  let orderBy = desc(products.createdAt);
  if (opts?.sort === "price-asc") orderBy = asc(products.price);
  if (opts?.sort === "price-desc") orderBy = desc(products.price);

  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      price: products.price,
      compareAtPrice: products.compareAtPrice,
      description: products.description,
      customFields: products.customFields,
      categoryId: products.categoryId,
      categoryName: productCategory.name,
      typeName: productType.name,
      hasRequiredOptions: sql<boolean>`EXISTS (SELECT 1 FROM ${productTypeField} ptf WHERE ptf.product_type_id = ${products.typeId} AND ptf.required = true)`,
    })
    .from(products)
    .leftJoin(productCategory, eq(products.categoryId, productCategory.id))
    .leftJoin(productType, eq(products.typeId, productType.id))
    .where(and(...conditions))
    .orderBy(orderBy);

  return rows.map((r) => ({
    ...r,
    customFields: r.customFields as Record<string, unknown>,
  })) as StoreProduct[];
}

export async function getStoreProduct(slug: string): Promise<StoreProductDetail | null> {
  const row = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.status, "active")),
    with: {
      productType: {
        with: {
          fields: {
            orderBy: (fields, { asc }) => [asc(fields.ordinal)],
          },
        },
      },
      layout: {
        with: {
          blocks: {
            orderBy: (blocks, { asc }) => [asc(blocks.ordinal)],
          },
        },
      },
      category: true,
      collections: {
        with: {
          collection: true,
        },
      },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price: row.price,
    compareAtPrice: row.compareAtPrice,
    description: row.description,
    customFields: row.customFields as Record<string, unknown>,
    categoryId: row.categoryId,
    categoryName: row.category?.name ?? null,
    typeName: row.productType?.name ?? null,
    hasRequiredOptions: (row.productType?.fields ?? []).some((f: any) => f.required),
    typeFields: (row.productType?.fields ?? []) as StoreProductDetail["typeFields"],
    layout: row.layout
      ? {
          id: row.layout.id,
          name: row.layout.name,
          blocks: row.layout.blocks.map((b) => ({
            id: b.id,
            layoutId: b.layoutId,
            blockType: b.blockType as BlockType,
            config: b.config as LayoutBlockRow["config"],
            ordinal: b.ordinal,
          })),
        }
      : null,
    collections: row.collections.map((pc) => ({
      id: pc.collection.id,
      name: pc.collection.name,
      slug: pc.collection.slug,
    })),
  };
}

export async function listStoreCategories(): Promise<StoreCategory[]> {
  const rows = await db
    .select({
      id: productCategory.id,
      name: productCategory.name,
      slug: productCategory.slug,
      parentId: productCategory.parentId,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(productCategory)
    .leftJoin(products, eq(products.categoryId, productCategory.id))
    .where(eq(productCategory.isActive, true))
    .groupBy(productCategory.id)
    .orderBy(asc(productCategory.name));

  // Build full-path names for disambiguation.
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

export async function listStoreCollections(): Promise<StoreCollection[]> {
  return db
    .select({
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      productCount: sql<number>`count(${productCollection.productId})::int`,
    })
    .from(collection)
    .leftJoin(productCollection, eq(productCollection.collectionId, collection.id))
    .where(eq(collection.isActive, true))
    .groupBy(collection.id)
    .orderBy(asc(collection.name));
}
