import "server-only";
import { db } from "@/db";
import { eq, asc, desc } from "drizzle-orm";
import { cmsPage, cmsBlock } from "@/db/schema/cms";

export async function listPages() {
  return db.select().from(cmsPage).orderBy(desc(cmsPage.createdAt));
}

export async function getPublishedPage(slug: string) {
  const rows = await db
    .select()
    .from(cmsPage)
    .where(eq(cmsPage.slug, slug))
    .limit(1);

  const page = rows[0] ?? null;
  if (!page || page.status !== "published") return null;

  const blocks = await db
    .select()
    .from(cmsBlock)
    .where(eq(cmsBlock.pageId, page.id))
    .orderBy(asc(cmsBlock.ordinal));

  return { ...page, blocks };
}

export async function getPageWithBlocks(pageId: string) {
  const rows = await db
    .select()
    .from(cmsPage)
    .where(eq(cmsPage.id, pageId))
    .limit(1);

  const page = rows[0] ?? null;
  if (!page) return null;

  const blocks = await db
    .select()
    .from(cmsBlock)
    .where(eq(cmsBlock.pageId, pageId))
    .orderBy(asc(cmsBlock.ordinal));

  return { ...page, blocks };
}
