import { notFound } from "next/navigation";
import { getStoreProduct } from "@/features/storefront/data";
import { ProductDetailPage } from "@/features/storefront/components/product-detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ShopProductDetailRoute({ params }: Props) {
  const { slug } = await params;
  const product = await getStoreProduct(slug);

  if (!product) notFound();

  return <ProductDetailPage product={product} />;
}
