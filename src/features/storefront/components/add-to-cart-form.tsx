"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { addToCartAction } from "../add-to-cart-action";
import { useProductOptions } from "@/features/product-layout/components/product-options-context";

export function AddToCartForm({
  productId,
  hasRequiredOptions,
}: {
  productId: string;
  hasRequiredOptions?: boolean;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const { validateOptions, selectedOptions } = useProductOptions();

  async function handleSubmit(fd: FormData) {
    fd.set("productId", productId);
    if (hasRequiredOptions) {
      if (!validateOptions()) {
        setMessage((prev) => (prev ? null : "This product has required options. Please select them below."));
        return;
      }
    }
    if (Object.keys(selectedOptions).length > 0) {
      fd.set("options", JSON.stringify(selectedOptions));
    }
    setMessage(null);
    await addToCartAction(fd);
  }

  return (
    <form action={handleSubmit} className="w-full">
      {message ? <p className="mb-1 text-xs text-destructive">{message}</p> : null}
      <Button size="sm" className="w-full gap-1.5">
        <ShoppingCart className="size-3.5" />
        Add to Cart
      </Button>
    </form>
  );
}
