"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createReview } from "@/features/commerce/reviews-actions";

export function ReviewForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!open) {
    return (
      <Button size="sm" className="gap-1.5" onClick={() => setOpen(true)}>
        <MessageSquare className="size-4" />
        Write a Review
      </Button>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a rating.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await createReview({ productId, rating, title, content });
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "Failed to submit review.");
      return;
    }
    setRating(0);
    setTitle("");
    setContent("");
    setOpen(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold">Write a Review</h3>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Rating</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
            >
              <Star
                className={`size-6 transition-colors ${
                  i <= (hover || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-muted-foreground/20 text-muted-foreground/30"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground" htmlFor="rtitle">
          Title (optional)
        </label>
        <input
          id="rtitle"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
          placeholder="Great product!"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground" htmlFor="rcontent">
          Review (optional)
        </label>
        <textarea
          id="rcontent"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
          placeholder="Share your experience with this product..."
        />
      </div>

      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Submitting..." : "Submit Review"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
