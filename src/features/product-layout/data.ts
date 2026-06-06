import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { productLayout, layoutBlock, products } from "@/db/schema";
import type { LayoutWithBlocks, LayoutBlockRow, BlockType } from "./types";

export async function listLayouts() {
  return db
    .select()
    .from(productLayout)
    .orderBy(asc(productLayout.name));
}

export async function getLayout(id: string): Promise<LayoutWithBlocks | null> {
  const layout = await db.query.productLayout.findFirst({
    where: eq(productLayout.id, id),
    with: {
      blocks: {
        orderBy: (blocks, { asc }) => [asc(blocks.ordinal)],
      },
    },
  });
  if (!layout) return null;

  return {
    id: layout.id,
    name: layout.name,
    slug: layout.slug,
    description: layout.description,
    isDefault: layout.isDefault,
    blocks: layout.blocks.map((b) => ({
      id: b.id,
      layoutId: b.layoutId,
      blockType: b.blockType as BlockType,
      config: b.config as LayoutBlockRow["config"],
      ordinal: b.ordinal,
    })),
  };
}

export async function getLayoutWithProduct(layoutId: string) {
  return getLayout(layoutId);
}

export async function getLayoutBySlug(slug: string) {
  const layout = await db.query.productLayout.findFirst({
    where: eq(productLayout.slug, slug),
    with: {
      blocks: {
        orderBy: (blocks, { asc }) => [asc(blocks.ordinal)],
      },
    },
  });
  if (!layout) return null;

  return {
    id: layout.id,
    name: layout.name,
    slug: layout.slug,
    description: layout.description,
    isDefault: layout.isDefault,
    blocks: layout.blocks.map((b) => ({
      id: b.id,
      layoutId: b.layoutId,
      blockType: b.blockType as BlockType,
      config: b.config as LayoutBlockRow["config"],
      ordinal: b.ordinal,
    })),
  };
}

export async function getDefaultLayout() {
  const layout = await db.query.productLayout.findFirst({
    where: eq(productLayout.isDefault, true),
    with: {
      blocks: {
        orderBy: (blocks, { asc }) => [asc(blocks.ordinal)],
      },
    },
  });
  if (!layout) return null;

  return {
    id: layout.id,
    name: layout.name,
    slug: layout.slug,
    description: layout.description,
    isDefault: layout.isDefault,
    blocks: layout.blocks.map((b) => ({
      id: b.id,
      layoutId: b.layoutId,
      blockType: b.blockType as BlockType,
      config: b.config as LayoutBlockRow["config"],
      ordinal: b.ordinal,
    })),
  };
}

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: eq(products.slug, slug),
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
}
