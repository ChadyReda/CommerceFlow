import "server-only";
import { db } from "@/db";
import { eq, desc, sql } from "drizzle-orm";
import { productReview } from "@/db/schema/commerce";
import { users } from "@/db/schema/auth";

export interface ReviewWithUser {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  createdAt: Date;
  user: {
    name: string | null;
    image: string | null;
  };
}

export async function getProductReviews(productId: string): Promise<ReviewWithUser[]> {
  const rows = await db
    .select({
      id: productReview.id,
      rating: productReview.rating,
      title: productReview.title,
      content: productReview.content,
      createdAt: productReview.createdAt,
      userName: users.name,
      userImage: users.image,
    })
    .from(productReview)
    .innerJoin(users, eq(productReview.userId, users.id))
    .where(eq(productReview.productId, productId))
    .orderBy(desc(productReview.createdAt));

  return rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    content: r.content,
    createdAt: r.createdAt,
    user: { name: r.userName, image: r.userImage },
  }));
}

export async function getProductRating(productId: string): Promise<{ average: number; count: number }> {
  const rows = await db
    .select({
      average: sql<number>`avg(${productReview.rating})`,
      count: sql<number>`count(*)`,
    })
    .from(productReview)
    .where(eq(productReview.productId, productId));

  return {
    average: Number(rows[0]?.average ?? 0),
    count: Number(rows[0]?.count ?? 0),
  };
}
