import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { collection, productCollection } from "@/db/schema";
import type { CollectionRow } from "./types";

export async function listCollections() {
  const rows = await db
    .select({
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      description: collection.description,
      isActive: collection.isActive,
      productCount: sql<number>`count(${productCollection.productId})::int`,
    })
    .from(collection)
    .leftJoin(
      productCollection,
      eq(productCollection.collectionId, collection.id),
    )
    .groupBy(collection.id)
    .orderBy(asc(collection.name));

  return rows;
}

export async function getCollection(id: string) {
  return db.query.collection.findFirst({
    where: eq(collection.id, id),
    with: {
      productCollections: {
        with: {
          product: true,
        },
      },
    },
  });
}

export async function getCollectionOptions() {
  return db
    .select({ id: collection.id, name: collection.name })
    .from(collection)
    .where(eq(collection.isActive, true))
    .orderBy(asc(collection.name));
}

export async function getProductCollectionIds(productId: string) {
  const rows = await db
    .select({ collectionId: productCollection.collectionId })
    .from(productCollection)
    .where(eq(productCollection.productId, productId));
  return rows.map((r) => r.collectionId);
}
