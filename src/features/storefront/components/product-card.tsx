import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { StoreProduct } from "../data";

interface ProductCardProps {
  product: StoreProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const price = Number(product.price);
  const compare = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = compare && compare > price
    ? Math.round(((compare - price) / compare) * 100)
    : null;

  return (
    <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link href={`/shop/products/${product.slug}`} className="block">
        <div className="flex aspect-square items-center justify-center bg-muted">
          <div className="text-4xl text-muted-foreground/30">
            {product.name.charAt(0)}
          </div>
        </div>
      </Link>
      <CardContent className="flex-1 p-4">
        {product.categoryName ? (
          <p className="mb-1 text-xs text-muted-foreground">
            {product.categoryName}
          </p>
        ) : null}
        <Link
          href={`/shop/products/${product.slug}`}
          className="font-medium hover:underline"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold">
            ${price.toFixed(2)}
          </span>
          {compare ? (
            <span className="text-sm text-muted-foreground line-through">
              ${compare.toFixed(2)}
            </span>
          ) : null}
          {discount ? (
            <Badge variant="destructive" className="text-xs">
              -{discount}%
            </Badge>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
