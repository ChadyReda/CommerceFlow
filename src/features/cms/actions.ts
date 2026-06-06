"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { eq, asc } from "drizzle-orm";
import { cmsPage, cmsBlock, newsletterSubscriber } from "@/db/schema/cms";
import { auth } from "@/auth";
import type { CmsBlockType } from "./types";
import { CMS_BLOCK_TYPE_MAP } from "./types";

// ── Pages ─────────────────────────────────────────────────────────────────

export async function createPage(data: { title: string; slug: string }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const [page] = await db
    .insert(cmsPage)
    .values({
      title: data.title,
      slug: data.slug,
      createdBy: session.user.id,
      status: "draft",
    })
    .returning();

  revalidatePath("/cms");
  return page;
}

export async function updatePage(
  pageId: string,
  data: {
    title?: string;
    slug?: string;
    description?: string;
    metaTitle?: string;
    metaDescription?: string;
    status?: "draft" | "published";
  },
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.update(cmsPage).set(data).where(eq(cmsPage.id, pageId));
  revalidatePath(`/cms/${pageId}`);
  revalidatePath("/cms");
}

export async function deletePage(pageId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.delete(cmsPage).where(eq(cmsPage.id, pageId));
  revalidatePath("/cms");
}

// ── Blocks ────────────────────────────────────────────────────────────────

export async function addBlock(pageId: string, blockType: CmsBlockType) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const blocks = await db
    .select({ ordinal: cmsBlock.ordinal })
    .from(cmsBlock)
    .where(eq(cmsBlock.pageId, pageId))
    .orderBy(asc(cmsBlock.ordinal));

  const maxOrdinal = blocks.length > 0 ? blocks[blocks.length - 1].ordinal : -1;
  const meta = CMS_BLOCK_TYPE_MAP[blockType];

  await db.insert(cmsBlock).values({
    pageId,
    blockType,
    config: meta?.defaultConfig ?? {},
    ordinal: maxOrdinal + 1,
  });

  revalidatePath(`/cms/${pageId}`);
}

export async function removeBlock(blockId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const block = await db
    .select()
    .from(cmsBlock)
    .where(eq(cmsBlock.id, blockId))
    .limit(1)
    .then((r) => r[0] ?? null);

  if (!block) return;

  await db.delete(cmsBlock).where(eq(cmsBlock.id, blockId));
  revalidatePath(`/cms/${block.pageId}`);
}

export async function seedDefaultPages() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const defaults = [
    { title: "Home", slug: "home" },
    { title: "About", slug: "about" },
    { title: "Contact", slug: "contact" },
    { title: "Terms of Service", slug: "terms" },
    { title: "Privacy Policy", slug: "privacy" },
  ];

  for (const p of defaults) {
    const existing = await db
      .select()
      .from(cmsPage)
      .where(eq(cmsPage.slug, p.slug))
      .limit(1)
      .then((r) => r[0] ?? null);

    if (!existing) {
      await db.insert(cmsPage).values({
        title: p.title,
        slug: p.slug,
        status: "published",
        createdBy: session.user.id,
      });
    }
  }

  revalidatePath("/cms");
}

export async function reorderBlock(blockId: string, newOrdinal: number) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.update(cmsBlock).set({ ordinal: newOrdinal }).where(eq(cmsBlock.id, blockId));
  revalidatePath("/cms");
}

export async function updateBlockConfig(
  blockId: string,
  config: Record<string, unknown>,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.update(cmsBlock).set({ config }).where(eq(cmsBlock.id, blockId));
  revalidatePath("/cms");
}

export async function subscribeToNewsletter(
  _prevState: { success: boolean; message: string } | null,
  formData: FormData,
): Promise<{ success: boolean; message: string }> {
  const email = (formData.get("email") as string) ?? "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  const existing = await db
    .select()
    .from(newsletterSubscriber)
    .where(eq(newsletterSubscriber.email, email))
    .limit(1)
    .then((r) => r[0] ?? null);

  if (existing) {
    return { success: false, message: "This email is already subscribed." };
  }

  await db.insert(newsletterSubscriber).values({ email });

  return { success: true, message: "Thanks for subscribing!" };
}
