"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { productReview } from "@/db/schema/commerce";
import { auth } from "@/auth";

const createReviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  content: z.string().max(2000).optional(),
});

export async function createReview(data: {
  productId: string;
  rating: number;
  title?: string;
  content?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "You must be logged in to leave a review." };
  }

  const parsed = createReviewSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await db.insert(productReview).values({
    productId: parsed.data.productId,
    userId: session.user.id,
    rating: parsed.data.rating,
    title: parsed.data.title ?? null,
    content: parsed.data.content ?? null,
  });

  revalidatePath(`/shop/products/${parsed.data.productId}`);
  return { ok: true };
}
