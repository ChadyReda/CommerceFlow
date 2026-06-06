import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BlockRenderer } from "@/features/product-layout/components/block-renderer";
import { AddToCartForm } from "./add-to-cart-form";
import type { StoreProductDetail } from "../data";
import type { LayoutBlockRow } from "@/features/product-layout/types";
import type { FieldMeta } from "@/features/form-designer/types";
import { hasRequiredOptionFields } from "@/features/product-layout/utils";
import { ProductOptionsProvider } from "@/features/product-layout/components/product-options-context";

interface ProductDetailPageProps {
  product: StoreProductDetail;
}

export function ProductDetailPage({ product }: ProductDetailPageProps) {
  const blocks = (product.layout?.blocks ?? []) as LayoutBlockRow[];
  const price = Number(product.price);
  const compare = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = compare && compare > price
    ? Math.round(((compare - price) / compare) * 100)
    : null;

  const hasRequiredOptions = hasRequiredOptionFields(blocks);

  const requiredFields: { slug: string; label: string }[] = [];
  for (const block of blocks) {
    if (block.blockType === "productOptions") {
      const config = block.config as any;
      if (config.fields) {
        for (const field of config.fields) {
          if (field.required) {
            requiredFields.push({ slug: field.slug, label: field.label || field.slug });
          }
        }
      }
    }
  }

  return (
    <ProductOptionsProvider hasRequiredOptions={hasRequiredOptions} requiredFields={requiredFields}>
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/shop/products">
            <ArrowLeft className="mr-1 size-3" />
            Back to Products
          </Link>
        </Button>
      </div>

      <div className="mb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              {product.categoryName ? (
                <Badge variant="secondary">{product.categoryName}</Badge>
              ) : null}
              {product.typeName ? (
                <Badge variant="outline">{product.typeName}</Badge>
              ) : null}
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              {product.name}
            </h1>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">
                ${price.toFixed(2)}
              </span>
              {compare ? (
                <span className="text-lg text-muted-foreground line-through">
                  ${compare.toFixed(2)}
                </span>
              ) : null}
              {discount ? (
                <Badge variant="destructive">-{discount}%</Badge>
              ) : null}
            </div>
          </div>
        </div>

        {product.collections.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {product.collections.map((c) => (
              <Badge key={c.id} variant="outline" className="text-xs">
                {c.name}
              </Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-4 w-fit">
          <AddToCartForm productId={product.id} hasRequiredOptions={hasRequiredOptions} />
        </div>
      </div>

      <Separator className="mb-8" />

      {blocks.length > 0 ? (
        <div className="space-y-12">
          {blocks.map((block) => (
            <div key={block.id}>
              <BlockRenderer
                block={block as LayoutBlockRow}
                product={{
                  id: product.id,
                  name: product.name,
                  description: product.description,
                  price: product.price,
                  compareAtPrice: product.compareAtPrice,
                  customFields: product.customFields,
                }}
                typeFields={product.typeFields as FieldMeta[]}
                hasRequiredOptions={hasRequiredOptions}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-muted-foreground">
          <p>No layout assigned to this product.</p>
        </div>
      )}
    </div>
    </ProductOptionsProvider>
  );
}
