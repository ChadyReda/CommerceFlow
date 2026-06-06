"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import type { PriceCardConfig } from "../../types";
import { Button } from "@/components/ui/button";
import { addToCartAction } from "@/features/storefront/add-to-cart-action";
import { useRouter } from "next/navigation";
import { useProductOptions } from "../product-options-context";

export function PriceCardBlock({
  name,
  price,
  compareAtPrice,
  productId,
  hasRequiredOptions,
  config,
}: {
  name: string;
  price: string;
  compareAtPrice: string | null;
  productId: string;
  hasRequiredOptions?: boolean;
  config: PriceCardConfig;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { validateOptions, selectedOptions } = useProductOptions();
  const showCompare = config.showCompareAt !== false;
  const showBadge = config.showBadge ?? false;
  const badgeText = config.badgeText ?? "Sale";
  const showQuantity = config.showQuantity ?? true;
  const showAddToCart = config.showAddToCart ?? true;

  const numericPrice = parseFloat(price);
  const numericCompare = compareAtPrice ? parseFloat(compareAtPrice) : null;
  const hasDiscount =
    numericCompare && numericCompare > numericPrice
      ? Math.round(((numericCompare - numericPrice) / numericCompare) * 100)
      : 0;

  async function handleAddToCart() {
    if (hasRequiredOptions) {
      if (!validateOptions()) {
        setMessage((prev) => (prev ? null : "This product has required options. Please select them below."));
        return;
      }
    }
    setPending(true);
    setMessage(null);
    const fd = new FormData();
    fd.set("productId", productId);
    fd.set("quantity", String(quantity));
    if (Object.keys(selectedOptions).length > 0) {
      fd.set("options", JSON.stringify(selectedOptions));
    }
    try {
      await addToCartAction(fd);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-4xl font-bold tracking-tight">${price}</span>
            {showCompare && compareAtPrice ? (
              <span className="text-lg text-muted-foreground line-through">
                ${compareAtPrice}
              </span>
            ) : null}
          </div>
        </div>
        {showBadge && badgeText && hasDiscount > 0 ? (
          <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
            {hasDiscount}% off
          </span>
        ) : showBadge && badgeText ? (
          <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {badgeText}
          </span>
        ) : null}
      </div>

      {hasDiscount > 0 && showCompare && compareAtPrice && numericCompare ? (
        <div className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-800">
          You save ${(numericCompare - numericPrice).toFixed(2)} ({hasDiscount}% off)
        </div>
      ) : null}

      {showQuantity ? (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Quantity</span>
          <div className="flex items-center rounded-lg border">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Minus className="size-4" />
            </button>
            <span className="flex w-12 items-center justify-center text-sm font-medium tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      {message ? (
        <p className="text-xs text-destructive text-center">{message}</p>
      ) : null}

      {showAddToCart ? (
        <Button
          className="w-full gap-2"
          size="lg"
          onClick={handleAddToCart}
          disabled={pending}
        >
          <ShoppingCart className="size-5" />
          {pending ? "Adding..." : `Add to Cart — $${(numericPrice * quantity).toFixed(2)}`}
        </Button>
      ) : null}
    </div>
  );
}
