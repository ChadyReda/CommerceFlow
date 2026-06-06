import { Star } from "lucide-react";
import { getProductReviews, getProductRating } from "@/features/commerce/reviews-data";
import type { ReviewsConfig } from "../../types";
import { ReviewForm } from "./review-form";

export async function ReviewsBlock({
  productId,
  config,
}: {
  productId: string;
  config: ReviewsConfig;
}) {
  const [reviews, rating] = await Promise.all([
    getProductReviews(productId),
    getProductRating(productId),
  ]);

  const allowNew = config.allowNew !== false;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Customer Reviews</h2>
          {rating.count > 0 ? (
            <div className="mt-1 flex items-center gap-3">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`size-4 ${
                      i <= Math.round(rating.average)
                        ? "fill-yellow-400 text-yellow-400"
                        : "fill-muted-foreground/20 text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {rating.average.toFixed(1)} out of 5 ({rating.count} {rating.count === 1 ? "review" : "reviews"})
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="divide-y rounded-xl border bg-card">
          {reviews.map((review) => (
            <div key={review.id} className="px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                  {review.user.name?.charAt(0)?.toUpperCase() ?? "?"}
                </div>
                <div>
                  <p className="text-sm font-medium">{review.user.name ?? "Anonymous"}</p>
                  <p className="text-xs text-muted-foreground">
                    {review.createdAt.toLocaleDateString()}
                  </p>
                </div>
                <div className="ml-auto flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`size-3.5 ${
                        i <= review.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-muted-foreground/20 text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {review.title ? (
                <p className="mt-2 text-sm font-semibold">{review.title}</p>
              ) : null}
              {review.content ? (
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {review.content}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-10">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className="size-5 fill-muted-foreground/20 text-muted-foreground/30"
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            No reviews yet. Be the first to share your thoughts.
          </p>
        </div>
      )}

      {allowNew ? (
        <ReviewForm productId={productId} />
      ) : null}
    </div>
  );
}
