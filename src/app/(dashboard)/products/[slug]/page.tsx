import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getProductBySlug, getLayout, getDefaultLayout } from "@/features/product-layout/data";
import { BlockRenderer } from "@/features/product-layout/components/block-renderer";
import type { FieldMeta } from "@/features/form-designer/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const layout = product.layoutId
    ? await getLayout(product.layoutId)
    : await getDefaultLayout();

  const blocks = layout?.blocks ?? [];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/products">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <Badge
              variant={
                product.status === "active"
                  ? "default"
                  : product.status === "draft"
                    ? "outline"
                    : "secondary"
              }
            >
              {product.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2 mt-1">
            {product.productType ? (
              <Badge variant="outline" className="text-xs">
                {product.productType.name}
              </Badge>
            ) : null}
            {product.category ? (
              <Badge variant="secondary" className="text-xs">
                {product.category.name}
              </Badge>
            ) : null}
            {product.collections?.length > 0 ? (
              product.collections.map((pc) => (
                <Badge
                  key={pc.collectionId}
                  variant="outline"
                  className="text-xs text-muted-foreground"
                >
                  {pc.collection.name}
                </Badge>
              ))
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {blocks.map((block) => (
          <div
            key={block.id}
            className={
              block.blockType === "gallery" || block.blockType === "priceCard"
                ? ""
                : "lg:col-span-3"
            }
          >
            <BlockRenderer
              block={block}
              product={{
                id: product.id,
                name: product.name,
                description: product.description,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                customFields: product.customFields as Record<string, unknown>,
                images: [],
              }}
              typeFields={
                (product.productType?.fields ?? []).map(
                  (f): FieldMeta => ({
                    id: f.id,
                    name: f.name,
                    slug: f.slug,
                    fieldType: f.fieldType as FieldMeta["fieldType"],
                    required: f.required,
                    options: f.options,
                    placeholder: f.placeholder,
                    helpText: null,
                  }),
                )
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
